import promotionService from '../services/promotionService';
import backupService from '../services/backupService';
import syncService from '../services/syncService';
import localforage from 'localforage';
import axios from 'axios';
import { students as sampleStudents } from './mocks/sampleData';

jest.mock('localforage');
jest.mock('axios');

describe('End-to-End Service Test', () => {

  beforeEach(() => {
    jest.clearAllMocks();
    localforage.getItem.mockImplementation(async (key) => 
      key === 'students' ? JSON.stringify(sampleStudents) : JSON.stringify([])
    );
    localforage.setItem.mockResolvedValue();

    axios.get.mockResolvedValue({ data: { data: [] }});
    axios.post.mockResolvedValue({ data: { success: true }});
  });

  it('should perform backup → promote → sync → restore correctly', async () => {
    // Backup
    const backupData = await backupService.backup();
    expect(backupData.students).toEqual(sampleStudents);

    // Promotion preview
    const preview = await promotionService.getPromotionPreview('c1', 6);
    expect(preview.every(s => s.newGrade === 6)).toBe(true);

    // Commit promotion
    await promotionService.commitPromotion('c1', 6);
    const savedStudents = JSON.parse(localforage.setItem.mock.calls[0][1]);
    expect(savedStudents.every(s => s.grade === 6)).toBe(true);

    // Sync
    const syncResult = await syncService.syncCollections(['student']);
    expect(syncResult.pushed).toContain('student');
    expect(syncResult.pulled).toContain('student');

    // Restore backup
    await backupService.restore(backupData);
    expect(localforage.setItem).toHaveBeenCalledWith('students', JSON.stringify(sampleStudents));
  });
});
