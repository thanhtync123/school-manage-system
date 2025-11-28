// __tests__/unit/studentService.test.js
import studentService from '../../services/studentService';
import localforage from '../mocks/localforageMock';
import { students } from '../mocks/sampleData';

jest.mock('localforage', () => require('../mocks/localforageMock').default);

describe('Student Service', () => {
  beforeEach(async () => {
    localforage._reset();
    await localforage.setItem('students', JSON.stringify(students));
  });

  it('should list all students', async () => {
    const result = await studentService.listStudents();
    expect(result.length).toBe(students.length);
  });

  it('should get student by ID', async () => {
    const s = await studentService.getStudent('HS001');
    expect(s.fullName).toBe('Nguyen Van A');
  });

  it('should add a new student', async () => {
    const newStudent = {
      id: 'HS003',
      fullName: 'Le Van D',
      gender: 'Nam',
      dateOfBirth: '2011-01-01',
      schoolId: 'SCH001',
      classId: 'C001',
      grade: 5,
      version: 1,
      updatedAt: '2025-11-15T10:00:00Z'
    };
    await studentService.addStudent(newStudent);
    const list = await studentService.listStudents();
    expect(list).toEqual(expect.arrayContaining([newStudent]));
  });

  it('should update student data', async () => {
    await studentService.updateStudent('HS001', { grade: 6 });
    const s = await studentService.getStudent('HS001');
    expect(s.grade).toBe(6);
  });

  it('should delete a student', async () => {
    await studentService.deleteStudent('HS002');
    const list = await studentService.listStudents();
    expect(list.find(s => s.id === 'HS002')).toBeUndefined();
  });
});
