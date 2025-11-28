// e2eService.edge.test.js
import promotionService from '../services/promotionService';
import backupService from '../services/backupService';
import syncService from '../services/syncService';
import localforage from 'localforage';
import axios from 'axios';

jest.mock('localforage');
jest.mock('axios');

describe('End-to-End Edge Case Tests', () => {
  let students, backupData;

  beforeEach(() => {
    jest.clearAllMocks();

    // Dữ liệu ban đầu: một học sinh trùng version, một học sinh outdated
    students = [
      { id: 's1', fullName: 'Nguyen Van A', classId: 'c1', grade: 5, version: 2, updatedAt: '2025-11-15T10:00:00Z' },
      { id: 's2', fullName: 'Tran Thi B', classId: 'c1', grade: 5, version: 1, updatedAt: '2025-11-14T10:00:00Z' } // outdated
    ];

    localforage.getItem.mockImplementation(async (key) => {
      if (key === 'students') return JSON.stringify(students);
      return JSON.stringify([]);
    });
    localforage.setItem.mockResolvedValue();

    // Server trả về dữ liệu mới hơn cho s2
    axios.get.mockImplementation(async (url, { params }) => {
      if (url.endsWith('/pullCollection')) {
        return { data: { data: [{ id: 's2', fullName: 'Tran Thi B', classId: 'c1', grade: 5, version: 2, updatedAt: '2025-11-15T12:00:00Z' }] } };
      }
      if (url.endsWith('/pullFullCollection')) {
        return { data: { data: students } };
      }
      return { data: { data: [] } };
    });

    axios.post.mockResolvedValue({ data: { success: true }});
  });

  it('should handle version conflicts correctly during sync', async () => {
    // --- Backup ---
    backupData = await backupService.backup();
    expect(backupData.students).toHaveLength(2);

    // --- Promotion ---
    const preview = await promotionService.getPromotionPreview('c1', 6);
    expect(preview.every(s => s.newGrade === 6)).toBe(true);

    await promotionService.commitPromotion('c1', 6);
    expect(localforage.setItem).toHaveBeenCalledWith('students', expect.any(String));

    // --- Sync with conflict ---
    const syncResult = await syncService.syncCollections(['student']);
    expect(syncResult.pulled).toContain('student');
    // s2 conflict: server version mới hơn => should resolve to server
    const finalStudentsRaw = JSON.parse(localforage.setItem.mock.calls[localforage.setItem.mock.calls.length - 1][1]);
    const s2Final = finalStudentsRaw.find(s => s.id === 's2');
    expect(s2Final.version).toBe(2); // phải bằng server version
    expect(s2Final.grade).toBe(5);   // promotion bị server override

    // --- Restore ---
    await backupService.restore(backupData);
    const restoredStudentsRaw = JSON.parse(localforage.setItem.mock.calls[localforage.setItem.mock.calls.length - 1][1]);
    expect(restoredStudentsRaw).toEqual(students); // restore về đúng dữ liệu backup
  });

  it('should handle backup with invalid data gracefully', async () => {
    localforage.getItem.mockResolvedValue(undefined); // không có dữ liệu
    const backup = await backupService.backup();
    expect(backup).toEqual({}); // backup trống, không lỗi
  });

  it('should handle restore after promotion correctly', async () => {
    // promotion trước khi restore
    await promotionService.commitPromotion('c1', 6);
    // restore backup
    await backupService.restore(backupData);
    const restored = JSON.parse(localforage.setItem.mock.calls[localforage.setItem.mock.calls.length - 1][1]);
    expect(restored.every(s => s.grade === 5)).toBe(true); // phải revert lại đúng grade cũ
  });
});
