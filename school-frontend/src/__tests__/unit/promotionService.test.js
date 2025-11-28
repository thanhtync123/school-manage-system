import promotionService from '../services/promotionService';
import localforage from 'localforage';
import { students } from './mocks/sampleData';

jest.mock('localforage');

describe('promotionService', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should compute correct promotion mapping', async () => {
    localforage.getItem.mockResolvedValue(JSON.stringify(students));
    const result = await promotionService.getPromotionPreview('c1', 6);

    expect(result).toHaveLength(students.length);
    expect(result[0]).toMatchObject({ id: students[0].id, newGrade: 6 });
  });

  it('should commit promotion and update students', async () => {
    localforage.getItem.mockResolvedValue(JSON.stringify(students));
    localforage.setItem.mockResolvedValue();

    await promotionService.commitPromotion('c1', 6);
    const saved = JSON.parse(localforage.setItem.mock.calls[0][1]);
    expect(saved.every(s => s.grade === 6)).toBe(true);
  });

  it('should throw error if classId invalid', async () => {
    await expect(promotionService.getPromotionPreview('invalid', 6)).rejects.toThrow();
  });
});
