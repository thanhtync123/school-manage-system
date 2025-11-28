// __tests__/unit/autoSyncService.test.js
import syncService from '../../services/syncService';
import backupService from '../../services/backupService';
import localforage from '../mocks/localforageMock';
import axios from '../mocks/axiosMock';
import { students } from '../mocks/sampleData';

jest.mock('localforage', () => require('../mocks/localforageMock').default);
jest.mock('axios', () => require('../mocks/axiosMock').default);

describe('Auto-Sync Service', () => {
  beforeEach(async () => {
    localforage._reset();
    await localforage.setItem('students', JSON.stringify(students));
  });

  it('should push and pull collections successfully', async () => {
    const result = await syncService.syncCollections(['student']);
    expect(result.pushed).toContain('student');
    expect(result.pulled).toContain('student');
  });

  it('should perform auto-sync periodically', async () => {
    let syncCount = 0;
    const interval = 100; // 0.1s cho test
    const autoSync = setInterval(async () => {
      await syncService.syncCollections(['student']);
      syncCount++;
      if (syncCount >= 3) clearInterval(autoSync);
    }, interval);

    await new Promise(res => setTimeout(res, interval * 4));
    expect(syncCount).toBe(3);
  });

  it('should backup before sync', async () => {
    const backupSpy = jest.spyOn(backupService, 'backup');
    await syncService.syncCollections(['student'], { backupBeforeSync: true });
    expect(backupSpy).toHaveBeenCalled();
  });
});
