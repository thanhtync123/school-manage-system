// __tests__/unit/schoolService.test.js
import schoolService from '../../services/schoolService';
import localforage from '../mocks/localforageMock';
import { schools } from '../mocks/sampleData';

jest.mock('localforage', () => require('../mocks/localforageMock').default);

describe('School Service', () => {
  beforeEach(async () => {
    localforage._reset();
    await localforage.setItem('schools', JSON.stringify(schools));
  });

  it('should list all schools', async () => {
    const result = await schoolService.listSchools();
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty('id');
    expect(result[0]).toHaveProperty('name');
  });

  it('should get school by ID', async () => {
    const school = await schoolService.getSchool('SCH001');
    expect(school.name).toBe('Trường Tiểu học A');
  });

  it('should validate school data format', async () => {
    const allSchools = await schoolService.listSchools();
    allSchools.forEach(s => {
      expect(s).toHaveProperty('id');
      expect(s).toHaveProperty('name');
      expect(s).toHaveProperty('level');
      expect(['Tiểu học','THCS','THPT']).toContain(s.level);
    });
  });
});
