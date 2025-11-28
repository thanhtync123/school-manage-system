import localforage from "localforage";
import { toast } from "react-toastify";

// ✅ Xuất toàn bộ dữ liệu thành JSON
export async function exportAllData() {
  const keys = await localforage.keys();
  const all = {};
  for (const k of keys) {
    const raw = await localforage.getItem(k);
    all[k] = raw;
  }

  const blob = new Blob([JSON.stringify(all, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `edu_backup_${new Date().toISOString()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  toast.success("💾 Đã xuất toàn bộ dữ liệu!");
}

// ✅ Nhập lại dữ liệu từ file JSON
export async function importDataFromJSON(file) {
  try {
    const text = await file.text();
    const obj = JSON.parse(text);
    await Promise.all(
      Object.keys(obj).map(async (k) => {
        await localforage.setItem(k, obj[k]);
      })
    );
    toast.success("✅ Phục hồi dữ liệu thành công!");
  } catch (err) {
    console.error(err);
    toast.error("❌ File không hợp lệ!");
  }
}
