// syncService.js — Phiên bản nâng cấp, chuẩn hóa dữ liệu Bộ GDĐT
import localforage from "localforage";
import crypto from "crypto-js";
import axios from "axios";
import normalizeService from "./normalizeService";

const META_KEY = "sync_meta_v3";
const API_BASE = "https://api.yourserver.com/sync";

const syncService = {
  // Lấy meta local (deviceId, collection info, lastSync)
  async getMeta() {
    return (
      (await localforage.getItem(META_KEY)) || {
        deviceId: this._getDeviceId(),
        collections: {},
        lastSync: null,
      }
    );
  },

  async saveMeta(meta) {
    await localforage.setItem(META_KEY, meta);
  },

  // Tạo/nhận deviceId duy nhất
  _getDeviceId() {
    let id = localStorage.getItem("deviceId");
    if (!id) {
      id = crypto.SHA256(Date.now() + Math.random()).toString();
      localStorage.setItem("deviceId", id);
    }
    return id;
  },

  // Hash dữ liệu
  hash(data) {
    return crypto.SHA256(JSON.stringify(data)).toString();
  },

  // Local collection
  async getLocalCollection(name) {
    const raw = await localforage.getItem(name);
    return raw ? JSON.parse(raw) : [];
  },

  async saveLocalCollection(name, data) {
    await localforage.setItem(name, JSON.stringify(data));
  },

  // Tính delta create/update/delete
  computeDelta(local, server, lastVersion) {
    const delta = { create: [], update: [], delete: [] };
    const mapLocal = new Map(local.map((r) => [r.id, r]));
    const mapServer = new Map(server.map((r) => [r.id, r]));

    for (const [id, localRec] of mapLocal.entries()) {
      const serverRec = mapServer.get(id);
      if (!serverRec) delta.create.push(localRec);
      else if (localRec.version > serverRec.version) delta.update.push(localRec);
    }

    for (const [id, serverRec] of mapServer.entries()) {
      if (!mapLocal.has(id) && serverRec.version > lastVersion) delta.delete.push(id);
    }

    return delta;
  },

  // Resolve conflict giữa local/server
  resolveConflict(localRec, serverRec) {
    if (localRec.version > serverRec.version) return localRec;
    if (serverRec.version > localRec.version) return serverRec;
    return new Date(localRec.updatedAt) > new Date(serverRec.updatedAt)
      ? localRec
      : serverRec;
  },

  // -----------------------------
  // SYNC với chuẩn hóa dữ liệu
  // -----------------------------
  async syncCollections(collections = []) {
    const meta = await this.getMeta();
    const deviceId = meta.deviceId;
    const result = { pushed: [], pulled: [], conflicts: [] };

    for (const col of collections) {
      let localData = await this.getLocalCollection(col);

      // Chuẩn hóa dữ liệu theo mẫu Bộ GDĐT
      if (["student", "school", "class"].includes(col)) {
        localData = normalizeService.normalizeCollection(col, localData);
      }

      const colMeta = meta.collections[col] || { lastVersion: 0, hash: null };

      // Lấy delta từ server
      const serverRes = await axios.get(`${API_BASE}/pullCollection`, {
        params: { collection: col, sinceVersion: colMeta.lastVersion, deviceId },
      });
      const serverData = serverRes.data.data || [];

      const delta = this.computeDelta(localData, serverData, colMeta.lastVersion);

      if (delta.create.length || delta.update.length || delta.delete.length) {
        await axios.post(`${API_BASE}/pushCollection`, { deviceId, collection: col, delta, data: localData });
        result.pushed.push(col);
      }

      // Đồng bộ toàn bộ dữ liệu server
      const finalRes = await axios.get(`${API_BASE}/pullFullCollection`, {
        params: { collection: col },
      });
      const finalServerData = finalRes.data.data;

      // Merge local/server + resolve conflict
      const merged = [];
      const mapLocal = new Map(localData.map((r) => [r.id, r]));
      const mapServerFinal = new Map(finalServerData.map((r) => [r.id, r]));

      for (const [id, serverRec] of mapServerFinal.entries()) {
        const localRec = mapLocal.get(id);
        if (!localRec) merged.push(serverRec);
        else merged.push(this.resolveConflict(localRec, serverRec));
      }

      await this.saveLocalCollection(col, merged);

      meta.collections[col] = {
        lastVersion: Math.max(...merged.map((x) => x.version), 0),
        hash: this.hash(merged),
      };
      result.pulled.push(col);
    }

    meta.lastSync = new Date().toISOString();
    await this.saveMeta(meta);
    return result;
  },
};

export default syncService;
