// e2eService.advancedPipeline.test.js
import fs from 'fs';
import path from 'path';
import promotionService from '../services/promotionService';
import backupService from '../services/backupService';
import syncService from '../services/syncService';
import localforage from 'localforage';
import axios from 'axios';

jest.mock('localforage');
jest.mock('axios');

describe('Advanced E2E Service Pipeline with Logs & Retry', () => {
  let students;
  const logFile = path.join(__dirname, 'pipeline_log.json');

  beforeEach(() => {
    jest.clearAllMocks();

    // Dữ liệu ban đầu học sinh
    students = [
      { id: 's1', fullName: 'Nguyen Van A', classId: 'c1', grade: 5, version: 1, updatedAt: '2025-11-15T10:00:00Z' },
      { id: 's2', fullName: 'Tran Thi B', classId: 'c1', grade: 5, version: 1, updatedAt: '2025-11-15T10:00:00Z' }
    ];

    localforage.getItem.mockImplementation(async (key) => {
      if (key === 'students') return JSON.stringify(students);
      return JSON.stringify([]);
    });
    localforage.setItem.mockResolvedValue();

    // Mock axios với retry: lần đầu fail, lần sau succeed
    let callCount = 0;
    axios.get.mockImplementation(async () => {
      callCount++;
      if (callCount === 1) throw new Error('Network Error');
      return { data: { data: [] } };
    });
    axios.post.mockResolvedValue({ data: { success: true } });

    // Xóa file log cũ nếu tồn tại
    if (fs.existsSync(logFile)) fs.unlinkSync(logFile);
  });

  const delay = (ms) => new Promise(res => setTimeout(res, ms));
  const appendLog = (msg) => {
    const timestamp = new Date().toISOString();
    fs.appendFileSync(logFile, JSON.stringify({ timestamp, msg }) + '\\n');
  };

  it('should run full advanced pipeline with retries and log', async () => {
    appendLog('🚀 Starting Advanced E2E pipeline');

    // --- Backup ---
    appendLog('📦 Step 1: Backup');
    const backupData = await backupService.backup();
    appendLog(`✅ Backup completed: ${backupData.students.length} students`);

    await delay(300);

    // --- Promotion ---
    appendLog('📈 Step 2: Promotion to next grade');
    const preview = await promotionService.getPromotionPreview('c1', 6);
    expect(preview.every(s => s.newGrade === 6)).toBe(true);
    await promotionService.commitPromotion('c1', 6);
    appendLog('✅ Promotion committed');

    await delay(300);

    // --- Sync with retry ---
    appendLog('🔄 Step 3: Sync with retry');
    let syncResult;
    try {
      syncResult = await syncService.syncCollections(['student']);
    } catch (err) {
      appendLog(`⚠️ Sync failed first attempt: ${err.message}, retrying...`);
      // Retry
      syncResult = await syncService.syncCollections(['student']);
    }
    appendLog(`✅ Sync completed: pushed ${syncResult.pushed}, pulled ${syncResult.pulled}`);

    await delay(300);

    // --- Auto-backup simulation ---
    appendLog('💾 Step 4: Auto-backup simulation');
    const autoBackup = await backupService.backup();
    appendLog(`✅ Auto-backup completed: ${Object.keys(autoBackup).length} collections`);

    await delay(300);

    // --- Restore ---
    appendLog('♻️ Step 5: Restore backup');
    await backupService.restore(backupData);
    const restoredData = JSON.parse(localforage.setItem.mock.calls[localforage.setItem.mock.calls.length-1][1]);
    expect(restoredData.every(s => s.grade === 5)).toBe(true);
    appendLog('✅ Restore completed');

    appendLog('🎉 Advanced E2E pipeline finished successfully');

    // --- Check log file exists ---
    expect(fs.existsSync(logFile)).toBe(true);
  });
});
