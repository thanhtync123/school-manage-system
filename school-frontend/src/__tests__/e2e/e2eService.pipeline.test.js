// e2eService.pipeline.test.js
import promotionService from '../services/promotionService';
import backupService from '../services/backupService';
import syncService from '../services/syncService';
import localforage from 'localforage';
import axios from 'axios';

jest.mock('localforage');
jest.mock('axios');

describe('Automated E2E Service Pipeline', () => {
  let students;

  beforeEach(() => {
    jest.clearAllMocks();

    // Dữ liệu học sinh ban đầu
    students = [
      { id: 's1', fullName: 'Nguyen Van A', classId: 'c1', grade: 5, version: 1, updatedAt: '2025-11-15T10:00:00Z' },
      { id: 's2', fullName: 'Tran Thi B', classId: 'c1', grade: 5, version: 1, updatedAt: '2025-11-15T10:00:00Z' }
    ];

    localforage.getItem.mockImplementation(async (key) => {
      if (key === 'students') return JSON.stringify(students);
      return JSON.stringify([]);
    });

    localforage.setItem.mockResolvedValue();

    axios.get.mockResolvedValue({ data: { data: [] } });
    axios.post.mockResolvedValue({ data: { success: true } });
  });

  const delay = (ms) => new Promise(res => setTimeout(res, ms));

  it('should run full pipeline: backup → promotion → sync → restore with logs', async () => {
    console.log('🚀 Starting E2E pipeline test...');

    // --- Step 1: Backup ---
    console.log('📦 Step 1: Backup...');
    const backupData = await backupService.backup();
    expect(backupData.students.length).toBe(2);
    console.log('✅ Backup complete.');

    await delay(500); // mô phỏng chờ 0.5s

    // --- Step 2: Promotion ---
    console.log('📈 Step 2: Promotion to next grade...');
    const preview = await promotionService.getPromotionPreview('c1', 6);
    expect(preview.every(s => s.newGrade === 6)).toBe(true);
    await promotionService.commitPromotion('c1', 6);
    console.log('✅ Promotion committed.');

    await delay(500);

    // --- Step 3: Sync ---
    console.log('🔄 Step 3: Sync with server...');
    const syncResult = await syncService.syncCollections(['student']);
    console.log('Pushed collections:', syncResult.pushed);
    console.log('Pulled collections:', syncResult.pulled);
    expect(syncResult.pushed).toContain('student');
    expect(syncResult.pulled).toContain('student');
    console.log('✅ Sync complete.');

    await delay(500);

    // --- Step 4: Restore ---
    console.log('♻️ Step 4: Restore backup...');
    await backupService.restore(backupData);
    const restoredData = JSON.parse(localforage.setItem.mock.calls[localforage.setItem.mock.calls.length-1][1]);
    expect(restoredData.every(s => s.grade === 5)).toBe(true); // grade revert về đúng backup
    console.log('✅ Restore complete.');

    console.log('🎉 E2E pipeline test finished successfully!');
  });
});
