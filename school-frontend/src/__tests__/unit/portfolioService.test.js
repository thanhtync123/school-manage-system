// __tests__/unit/portfolioService.test.js
import portfolioService from '../../services/portfolioService';
import localforage from '../mocks/localforageMock';
import { portfolios, students } from '../mocks/sampleData';

jest.mock('localforage', () => require('../mocks/localforageMock').default);

describe('Portfolio Service', () => {
  beforeEach(async () => {
    localforage._reset();
    await localforage.setItem('students', JSON.stringify(students));
    await localforage.setItem('portfolios', JSON.stringify(portfolios));
  });

  it('should get portfolio by student ID', async () => {
    const result = await portfolioService.getPortfolio('HS001');
    expect(result.studentId).toBe('HS001');
    expect(result.items.length).toBeGreaterThan(0);
  });

  it('should add a new portfolio item', async () => {
    const newItem = { type: 'project', name: 'Dự án mới', date: '2025-11-15' };
    await portfolioService.addPortfolioItem('HS002', newItem);
    const updated = await portfolioService.getPortfolio('HS002');
    expect(updated.items).toEqual(expect.arrayContaining([newItem]));
  });

  it('should remove a portfolio item', async () => {
    const removeItem = { type: 'certificate', name: 'Chứng chỉ tiếng Anh A1', date: '2025-06-15' };
    await portfolioService.removePortfolioItem('HS001', removeItem);
    const updated = await portfolioService.getPortfolio('HS001');
    expect(updated.items).not.toEqual(expect.arrayContaining([removeItem]));
  });
});
