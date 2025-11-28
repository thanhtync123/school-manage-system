// src/services/backupService.js
/**
 * Backup / Restore service (ESM-ready)
 *
 * Usage:
 *   import createBackupService, { memoryAdapter } from './services/backupService.js'
 *   const svc = createBackupService({ dbAdapter, storageAdapter: memoryAdapter });
 *
 * NOTE: sha256Hex is async and works both in browser (SubtleCrypto) and Node (crypto).
 */

/* minimal helpers */
function nowISO() { return new Date().toISOString(); }

async function sha256Hex(str) {
  if (typeof str !== 'string') str = JSON.stringify(str || '');
  // browser / webcrypto
  try {
    const cryptoWeb = globalThis?.crypto;
    if (cryptoWeb && cryptoWeb.subtle && typeof cryptoWeb.subtle.digest === 'function') {
      const enc = new TextEncoder();
      const buf = await cryptoWeb.subtle.digest('SHA-256', enc.encode(str));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
  } catch (e) {
    // fallthrough to node
  }

  // node fallback (dynamic import so file is ESM-compatible)
  try {
    // dynamic import works in ESM; crypto in Node provides createHash
    // note: import() returns a namespace; use .createHash from it
    // for older Node versions, this still works
    const crypto = await import('crypto');
    return crypto.createHash('sha256').update(str).digest('hex');
  } catch (e) {
    // last resort
    return '';
  }
}

const BACKUP_TYPES = { FULL: 'FULL', INCREMENTAL: 'INCREMENTAL' };

/**
 * createBackupService
 * @param {Object} param
 * @param {Object} param.dbAdapter  - required, must implement find/exportCollection/insert/update/findOne/transaction optionally
 * @param {Object} param.storageAdapter - required, must implement save/get/list/delete
 * @param {Object} param.options - optional
 */
export default function createBackupService({ dbAdapter, storageAdapter, options = {} } = {}) {
  if (!dbAdapter) throw new Error('dbAdapter is required');
  if (!storageAdapter) throw new Error('storageAdapter is required');

  const namespace = options.namespace || 'edu-system';

  async function snapshot({ scope = 'full', collections = null, user = 'system' } = {}) {
    const defaultCollections = ['schools','students','users','portfolios','awards','grades','classes'];
    const cols = Array.isArray(collections) && collections.length ? collections : defaultCollections;
    const data = { meta: {}, payload: {} };

    data.meta = {
      createdAt: nowISO(),
      type: scope === 'incremental' ? BACKUP_TYPES.INCREMENTAL : BACKUP_TYPES.FULL,
      createdBy: user,
      version: options.version || '1.0',
      namespace,
      collections: cols
    };

    for (const c of cols) {
      if (typeof dbAdapter.exportCollection === 'function') {
        data.payload[c] = await dbAdapter.exportCollection(c);
      } else {
        // beware of very large collections; for tests this is fine
        try {
          data.payload[c] = await dbAdapter.find(c, {}, { limit: 1000000 }) || [];
        } catch (err) {
          // fallback to empty array on error
          data.payload[c] = [];
        }
      }
    }

    const json = JSON.stringify(data);
    data.meta.hash = await sha256Hex(json);
    return data;
  }

  async function persistSnapshot(snapshotObj, { prefix = 'backup' } = {}) {
    const timestamp = snapshotObj.meta.createdAt.replace(/[:.]/g,'-');
    const key = `${namespace}/${prefix}/${snapshotObj.meta.type.toLowerCase()}/${timestamp}.json`;
    const payloadString = JSON.stringify(snapshotObj);
    const metadata = {
      createdAt: snapshotObj.meta.createdAt,
      type: snapshotObj.meta.type,
      createdBy: snapshotObj.meta.createdBy,
      version: snapshotObj.meta.version,
      hash: snapshotObj.meta.hash
    };
    await storageAdapter.save(key, payloadString, metadata);
    return { key, metadata };
  }

  async function createBackup({ scope = 'full', collections = null, user = 'system' } = {}) {
    const snap = await snapshot({ scope, collections, user });
    const saved = await persistSnapshot(snap, { prefix: 'backups' });
    return { snapshot: snap.meta, storage: saved };
  }

  async function listBackups({ prefix = 'backups' } = {}) {
    const pfx = `${namespace}/${prefix}/`;
    const list = await storageAdapter.list(pfx);
    if (!Array.isArray(list)) return [];
    return list.sort((a,b) => (a.metadata.createdAt < b.metadata.createdAt ? 1 : -1));
  }

  async function fetchSnapshot(key) {
    const raw = await storageAdapter.get(key);
    if (!raw) throw new Error('Backup not found');
    // storageAdapter.get should return string payload or object with data string
    const payloadString = typeof raw === 'string' ? raw : (raw.data ?? raw);
    const parsed = (typeof payloadString === 'string') ? JSON.parse(payloadString) : payloadString;
    const hash = parsed?.meta?.hash || '';
    const computed = await sha256Hex(JSON.stringify(parsed));
    if (hash && computed && hash !== computed) throw new Error('Backup integrity check failed (hash mismatch)');
    return parsed;
  }

  async function restore({ key, dryRun = false, overwrite = false } = {}) {
    const snap = await fetchSnapshot(key);
    const cols = Object.keys(snap.payload || {});
    if (dryRun) return { ok: true, message: 'Dry run successful', snapshotMeta: snap.meta };

    const execRestore = async (adapter) => {
      for (const c of cols) {
        const docs = snap.payload[c] || [];
        for (const doc of docs) {
          const idQuery = doc.id ? { id: doc.id } : (doc.schoolCode ? { schoolCode: doc.schoolCode } : null);
          if (!idQuery) {
            await adapter.insert(c, doc);
            continue;
          }
          const existing = await adapter.findOne(c, idQuery);
          if (existing) {
            if (overwrite) {
              await adapter.update(c, idQuery, { $set: doc });
            } else {
              // skip
              continue;
            }
          } else {
            await adapter.insert(c, doc);
          }
        }
      }
      return { ok: true };
    };

    if (typeof dbAdapter.transaction === 'function') {
      return dbAdapter.transaction(execRestore);
    } else {
      return execRestore(dbAdapter);
    }
  }

  function exportToCSV(collectionName, rows) {
    if (!Array.isArray(rows)) rows = [];
    const keys = Array.from(new Set(rows.flatMap(r => Object.keys(r || {}))));
    const safe = (v) => {
      if (v === null || v === undefined) return '';
      // escape double quotes by doubling
      return String(v).replace(/"/g,'""');
    };
    const lines = [keys.join(',')];
    for (const r of rows) {
      const row = keys.map(k => `"${safe(r[k])}"`).join(',');
      lines.push(row);
    }
    return lines.join('\n');
  }

  function exportToXML(rootName = 'data', itemName = 'item', rows = []) {
    const esc = (s) => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const items = rows.map(r => {
      const fields = Object.keys(r||{}).map(k => `<${k}>${esc(r[k])}</${k}>`).join('');
      return `<${itemName}>${fields}</${itemName}>`;
    }).join('');
    return `<${rootName}>${items}</${rootName}>`;
  }

  function downloadBlob(filename, content) {
    if (typeof window === 'undefined') return false;
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    return true;
  }

  async function createLocalBackupFile({ scope = 'full', collections = null, user = 'system' } = {}) {
    const snap = await snapshot({ scope, collections, user });
    const filename = `${namespace}-backup-${snap.meta.createdAt.replace(/[:.]/g,'-')}.json`;
    downloadBlob(filename, JSON.stringify(snap, null, 2));
    return { filename, snapshotMeta: snap.meta };
  }

  return {
    createBackup,
    listBackups,
    fetchSnapshot,
    restore,
    createLocalBackupFile,
    exportToCSV,
    exportToXML,
    downloadBlob,
    // advanced helpers
    snapshot,
    persistSnapshot
  };
}

/* ---------------------------
   Simple memoryAdapter (useful in unit tests)
   --------------------------- */
export const memoryAdapter = (() => {
  const store = {}; // key -> { data, metadata }
  return {
    save: async (key, data, metadata) => {
      store[key] = { data, metadata };
      return { key, metadata };
    },
    get: async (key) => {
      const entry = store[key];
      return entry ? entry.data : null;
    },
    list: async (prefix = '') => {
      return Object.entries(store)
        .filter(([k]) => k.startsWith(prefix))
        .map(([k, v]) => ({ key: k, metadata: v.metadata }));
    },
    delete: async (key) => {
      delete store[key];
      return true;
    },
    // helper for tests
    _dumpAll: () => JSON.parse(JSON.stringify(store))
  };
})();
