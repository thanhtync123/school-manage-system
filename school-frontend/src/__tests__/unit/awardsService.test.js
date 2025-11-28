// __tests__/unit/awardsService.test.js
import awardsService from '../../services/awardsService';
import localforage from '../mocks/localforageMock';
import { awards, students } from '../mocks/sampleData';

jest.mock('localforage', () => require('../mocks/localforageMock').default);

describe('Awards Service', () => {
  beforeEach(async () => {
    localforage._reset();
    await localforage.setItem('students', JSON.stringify(students));
    await localforage.setItem('awards', JSON.stringify(awards));
  });

  it('should list all awards', async () => {
    const result = await awardsService.listAwards();
    expect(result.length).toBe(awards.length);
  });

  it('should get awards by student ID', async () => {
    const result = await awardsService.getAwardsByStudent('HS001');
    expect(result.every(a => a.studentId === 'HS001')).toBe(true);
  });

  it('should add a new award', async () => {
    const newAward = { id: 'AW002', studentId: 'HS002', title: 'Học sinh xuất sắc', year: 2025, issuer: 'Trường A', version: 1, updatedAt: '2025-11-15T10:00:00Z' };
    await awardsService.addAward(newAward);
    const list = await awardsService.listAwards();
    expect(list).toEqual(expect.arrayContaining([newAward]));
  });

  it('should delete an award', async () => {
    await awardsService.deleteAward('AW001');
    const list = await awardsService.listAwards();
    expect(list.find(a => a.id === 'AW001')).toBeUndefined();
  });
});
