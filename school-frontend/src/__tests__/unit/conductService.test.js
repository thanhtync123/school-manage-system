// __tests__/unit/conductService.test.js
import conductService from '../../services/conductService';
import localforage from '../mocks/localforageMock';
import { students } from '../mocks/sampleData';

jest.mock('localforage', () => require('../mocks/localforageMock').default);

describe('Conduct Service', () => {
  beforeEach(async () => {
    localforage._reset();
    const conducts = [
      { id: 'CND001', studentId: 'HS001', rank: 'Tốt', comment: 'Học tốt', version: 1, updatedAt: '2025-11-15T10:00:00Z' }
    ];
    await localforage.setItem('students', JSON.stringify(students));
    await localforage.setItem('conducts', JSON.stringify(conducts));
  });

  it('should list all conducts', async () => {
    const result = await conductService.listConducts();
    expect(result.length).toBeGreaterThan(0);
  });

  it('should get conducts by student ID', async () => {
    const result = await conductService.getConductsByStudent('HS001');
    expect(result.every(c => c.studentId === 'HS001')).toBe(true);
  });

  it('should add a new conduct', async () => {
    const newConduct = { id: 'CND002', studentId: 'HS002', rank: 'Khá', comment: 'Cần cố gắng', version: 1, updatedAt: '2025-11-15T10:00:00Z' };
    await conductService.addConduct(newConduct);
    const list = await conductService.listConducts();
    expect(list).toEqual(expect.arrayContaining([newConduct]));
  });

  it('should update conduct', async () => {
    await conductService.updateConduct('CND001', { rank: 'Xuất sắc' });
    const c = (await conductService.listConducts()).find(c => c.id === 'CND001');
    expect(c.rank).toBe('Xuất sắc');
  });

  it('should delete conduct', async () => {
    await conductService.deleteConduct('CND001');
    const list = await conductService.listConducts();
    expect(list.find(c => c.id === 'CND001')).toBeUndefined();
  });
});
