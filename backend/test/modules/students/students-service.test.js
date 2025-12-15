/**
 * Student Service Tests
 * 
 * Tests for business logic layer of student management
 */

const {
  getAllStudents,
  addNewStudent,
  updateStudent,
  getStudentDetail,
  setStudentStatus,
  deleteStudent,
} = require('../../../src/modules/students/students-service');
const { ApiError } = require('../../../src/utils');

// Mock the repository layer
jest.mock('../../../src/modules/students/students-repository');

const studentRepository = require('../../../src/modules/students/students-repository');

describe('Student Service', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getAllStudents', () => {
    it('should return all students when students exist', async () => {
      const mockStudents = [
        { id: 1, name: 'Student 1', email: 'student1@test.com' },
        { id: 2, name: 'Student 2', email: 'student2@test.com' },
      ];

      studentRepository.findAllStudents.mockResolvedValue(mockStudents);

      const result = await getAllStudents({});

      expect(result).toEqual({ students: mockStudents });
      expect(studentRepository.findAllStudents).toHaveBeenCalledWith({});
    });

    it('should throw 404 error when no students found', async () => {
      studentRepository.findAllStudents.mockResolvedValue([]);

      await expect(getAllStudents({})).rejects.toThrow(ApiError);
      await expect(getAllStudents({})).rejects.toThrow('Students not found');
    });

    it('should pass filter parameters to repository', async () => {
      const filters = {
        name: 'John',
        className: 'Grade 10',
        section: 'A',
        roll: 1,
      };

      studentRepository.findAllStudents.mockResolvedValue([
        { id: 1, name: 'John', className: 'Grade 10' },
      ]);

      await getAllStudents(filters);

      expect(studentRepository.findAllStudents).toHaveBeenCalledWith(filters);
    });
  });

  describe('addNewStudent', () => {
    it('should add student successfully', async () => {
      const studentData = {
        name: 'New Student',
        email: 'new@test.com',
        class: 'Grade 10',
        section: 'A',
        roll: 101,
      };

      studentRepository.addOrUpdateStudent.mockResolvedValue(1);

      const result = await addNewStudent(studentData);

      expect(result).toEqual({
        message: 'Student added, but failed to send verification email.',
      });
      expect(studentRepository.addOrUpdateStudent).toHaveBeenCalledWith(
        expect.objectContaining({
          name: studentData.name,
          email: studentData.email,
        })
      );
    });

    it('should throw 500 error when database insert fails', async () => {
      const studentData = {
        name: 'New Student',
        email: 'new@test.com',
      };

      studentRepository.addOrUpdateStudent.mockResolvedValue(0);

      await expect(addNewStudent(studentData)).rejects.toThrow(ApiError);
      await expect(addNewStudent(studentData)).rejects.toThrow(
        'Unable to add student'
      );
    });
  });

  describe('updateStudent', () => {
    it('should update student successfully', async () => {
      const updateData = {
        id: 1,
        name: 'Updated Name',
        email: 'updated@test.com',
      };

      studentRepository.findStudentById.mockResolvedValue({ id: 1 });
      studentRepository.addOrUpdateStudent.mockResolvedValue(1);

      const result = await updateStudent(updateData);

      expect(result).toEqual({ message: 'Student updated successfully' });
      expect(studentRepository.findStudentById).toHaveBeenCalledWith(1);
    });

    it('should throw 404 error when student not found', async () => {
      studentRepository.findStudentById.mockResolvedValue(null);

      await expect(updateStudent({ id: 999 })).rejects.toThrow(ApiError);
      await expect(updateStudent({ id: 999 })).rejects.toThrow(
        'Student not found'
      );
    });

    it('should throw 500 error when update fails', async () => {
      const updateData = { id: 1, name: 'Test' };

      studentRepository.findStudentById.mockResolvedValue({ id: 1 });
      studentRepository.addOrUpdateStudent.mockResolvedValue(0);

      await expect(updateStudent(updateData)).rejects.toThrow(ApiError);
      await expect(updateStudent(updateData)).rejects.toThrow(
        'Unable to update student'
      );
    });
  });

  describe('getStudentDetail', () => {
    it('should return student detail when student exists', async () => {
      const mockStudent = {
        id: 1,
        name: 'Test Student',
        email: 'test@test.com',
        className: 'Grade 10',
      };

      studentRepository.findStudentDetail.mockResolvedValue(mockStudent);

      const result = await getStudentDetail(1);

      expect(result).toEqual({ student: mockStudent });
      expect(studentRepository.findStudentDetail).toHaveBeenCalledWith(1);
    });

    it('should throw 404 error when student not found', async () => {
      studentRepository.findStudentDetail.mockResolvedValue(null);

      await expect(getStudentDetail(999)).rejects.toThrow(ApiError);
      await expect(getStudentDetail(999)).rejects.toThrow('Student not found');
    });
  });

  describe('setStudentStatus', () => {
    it('should activate student successfully', async () => {
      const statusData = {
        id: 1,
        status: true,
        reviewerId: 1,
      };

      studentRepository.findStudentById.mockResolvedValue({ id: 1 });
      studentRepository.findStudentToSetStatus.mockResolvedValue(1);

      const result = await setStudentStatus(statusData);

      expect(result).toEqual({ message: 'Student status changed successfully' });
      expect(studentRepository.findStudentToSetStatus).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 1,
          isActive: true,
          reviewerId: 1,
        })
      );
    });

    it('should deactivate student successfully', async () => {
      const statusData = {
        id: 1,
        status: false,
        reviewerId: 1,
      };

      studentRepository.findStudentById.mockResolvedValue({ id: 1 });
      studentRepository.findStudentToSetStatus.mockResolvedValue(1);

      const result = await setStudentStatus(statusData);

      expect(result).toEqual({ message: 'Student status changed successfully' });
      expect(studentRepository.findStudentToSetStatus).toHaveBeenCalledWith(
        expect.objectContaining({
          isActive: false,
        })
      );
    });

    it('should throw 404 error when student not found', async () => {
      studentRepository.findStudentById.mockResolvedValue(null);

      await expect(
        setStudentStatus({ id: 999, status: true, reviewerId: 1 })
      ).rejects.toThrow(ApiError);
    });

    it('should throw 500 error when status update fails', async () => {
      studentRepository.findStudentById.mockResolvedValue({ id: 1 });
      studentRepository.findStudentToSetStatus.mockResolvedValue(0);

      await expect(
        setStudentStatus({ id: 1, status: true, reviewerId: 1 })
      ).rejects.toThrow('Unable to change status');
    });
  });

  describe('deleteStudent', () => {
    it('should delete student successfully', async () => {
      studentRepository.findStudentById.mockResolvedValue({ id: 1 });
      studentRepository.deleteStudentById.mockResolvedValue(1);

      const result = await deleteStudent(1);

      expect(result).toEqual({ message: 'Student deleted successfully' });
      expect(studentRepository.findStudentById).toHaveBeenCalledWith(1);
      expect(studentRepository.deleteStudentById).toHaveBeenCalledWith(1);
    });

    it('should throw 404 error when student not found', async () => {
      studentRepository.findStudentById.mockResolvedValue(null);

      await expect(deleteStudent(999)).rejects.toThrow(ApiError);
      await expect(deleteStudent(999)).rejects.toThrow('Student not found');
    });

    it('should throw 500 error when delete fails', async () => {
      studentRepository.findStudentById.mockResolvedValue({ id: 1 });
      studentRepository.deleteStudentById.mockResolvedValue(0);

      await expect(deleteStudent(1)).rejects.toThrow(ApiError);
      await expect(deleteStudent(1)).rejects.toThrow('Unable to delete student');
    });
  });
});
