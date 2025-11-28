import backupService from '../services/backupService';
import localforage from 'localforage';
import { students, teachers } from './mocks/sampleData';

jest.mock('localforage');

describe('backupService', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should export backup correctly', async () => {
    localforage.keys.mockResolvedValue(['students', 'teachers']);
    localforage.getItem.mockImplementation((key) =>
      Promise.resolve(JSON.stringify(key === 'students' ? students : teachers))
    );

    const backup = await backupService.backup();
    expect(backup.students).toEqual(students);
    expect(backup.teachers).toEqual(teachers);
  });

  it('should restore backup correctly', async () => {
    localforage.setItem.mockResolvedValue();

    const backupData = { students, teachers };
    await backupService.restore(backupData);

    expect(localforage.setItem).toHaveBeenCalledTimes(2);
    expect(localforage.setItem).toHaveBeenCalledWith('students', JSON.stringify(students));
    expect(localforage.setItem).toHaveBeenCalledWith('teachers', JSON.stringify(teachers));
  });

  it('should throw error when backup data is invalid', async () => {
    await expect(backupService.restore(null)).rejects.toThrow();
  });
});
