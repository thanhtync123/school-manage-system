import syncService from '../services/syncService';
import localforage from 'localforage';
import axios from 'axios';
import { students } from './mocks/sampleData';

jest.mock('localforage');
jest.mock('axios');

describe('syncService', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should get local collection correctly', async () => {
    localforage.getItem.mockResolvedValue(JSON.stringify(students));
    const data = await syncService.getLocalCollection('student');
    expect(data).toEqual(students);
  });

  it('should compute delta correctly', () => {
    const local = [{ id: '1', version: 2 }];
    const server = [{ id: '1', version: 1 }];
    const delta = syncService.computeDelta(local, server, 0);
    expect(delta.update).toHaveLength(1);
    expect(delta.create).toHaveLength(0);
  });

  it('should resolve conflict preferring higher version', () => {
    const local = { id: '1', version: 2 };
    const server = { id: '1', version: 1 };
    const resolved = syncService.resolveConflict(local, server);
    expect(resolved).toBe(local);
  });

  it('should auto-sync push and pull correctly', async () => {
    localforage.getItem.mockResolvedValue(JSON.stringify(students));
    axios.get.mockResolvedValue({ data: { data: [] }});
    axios.post.mockResolvedValue({ data: { success: true }});

    const result = await syncService.syncCollections(['student']);
    expect(result.pushed).toContain('student');
    expect(result.pulled).toContain('student');
  });
});
