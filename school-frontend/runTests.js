// runTests.js (ESM version)
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { execSync } from "child_process";

// --- Setup __dirname cho ESM ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- Path file log ---
const LOG_PATH = path.join(__dirname, "src", "__tests__", "logs", "pipeline_log.json");

// --- Đảm bảo thư mục logs tồn tại ---
const logDir = path.dirname(LOG_PATH);
if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });

// --- Tạo file log nếu chưa có ---
if (!fs.existsSync(LOG_PATH)) fs.writeFileSync(LOG_PATH, "[]", "utf-8");

// --- Hàm ghi log ---
function appendLog(entry) {
  try {
    const logs = JSON.parse(fs.readFileSync(LOG_PATH, "utf-8"));
    logs.push(entry);
    fs.writeFileSync(LOG_PATH, JSON.stringify(logs, null, 2), "utf-8");
  } catch (err) {
    console.error("❌ Failed to append log:", err);
  }
}

// --- Chạy Jest ---
try {
  console.log("🚀 Running Jest test pipeline...");
  execSync("npx jest --runInBand --detectOpenHandles", { stdio: "inherit" });
  console.log("✓ Jest tests completed");

  // Ghi log thành công
  appendLog({ timestamp: new Date().toISOString(), status: "success" });
} catch (err) {
  console.error("❌ Jest tests failed");

  // Ghi log thất bại
  appendLog({ timestamp: new Date().toISOString(), status: "failure", error: err.message });
}

// --- Log hoàn tất ---
console.log("📄 Logs saved at:", LOG_PATH);
