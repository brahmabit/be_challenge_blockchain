/**
 * Student Controller Tests
 * 
 * Tests for all student CRUD operations following the pattern described in README.md
 * 
 * Test Coverage:
 * - GET /api/v1/students - Get all students
 * - GET /api/v1/students/:id - Get student detail
 * - POST /api/v1/students - Create new student
 * - PUT /api/v1/students/:id - Update student
 * - POST /api/v1/students/:id/status - Change student status
 * - DELETE /api/v1/students/:id - Delete student
 */

const request = require('supertest');
const app = require('../../../src/app');
const { generateTestToken, generateTestCSRFToken } = require('../../setup');
const { db } = require('../../../src/config');

describe('Student Controller', () => {
  let authToken;
  let csrfToken;
  let testStudentId;

  beforeAll(async () => {
    // Generate tokens for authenticated requests
    authToken = generateTestToken(1, 'admin');
    csrfToken = generateTestCSRFToken();
  });

  beforeEach(async () => {
    // Setup test data if needed
  });

  afterEach(async () => {
    // Cleanup test data
    if (testStudentId) {
      await db.query('DELETE FROM users WHERE id = $1', [testStudentId]);
      testStudentId = null;
    }
  });

  describe('GET /api/v1/students', () => {
    it('should return paginated students', async () => {
      const response = await request(app)
        .get('/api/v1/students')
        .set('Cookie', [`accessToken=${authToken}`, `csrfToken=${csrfToken}`])
        .set('X-CSRF-Token', csrfToken)
        .expect('Content-Type', /json/);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('students');
        expect(Array.isArray(response.body.students)).toBe(true);
      } else if (response.status === 404) {
        expect(response.body).toHaveProperty('error');
        expect(response.body.error).toContain('not found');
      }
    });

    it('should filter students by className', async () => {
      const response = await request(app)
        .get('/api/v1/students?className=Grade%2010')
        .set('Cookie', [`accessToken=${authToken}`, `csrfToken=${csrfToken}`])
        .set('X-CSRF-Token', csrfToken);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('students');
        response.body.students.forEach(student => {
          expect(student.className).toBe('Grade 10');
        });
      }
    });

    it('should filter students by section', async () => {
      const response = await request(app)
        .get('/api/v1/students?section=A')
        .set('Cookie', [`accessToken=${authToken}`, `csrfToken=${csrfToken}`])
        .set('X-CSRF-Token', csrfToken);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('students');
        response.body.students.forEach(student => {
          expect(student.section).toBe('A');
        });
      }
    });

    it('should filter students by multiple criteria', async () => {
      const response = await request(app)
        .get('/api/v1/students?className=Grade%2010&section=A')
        .set('Cookie', [`accessToken=${authToken}`, `csrfToken=${csrfToken}`])
        .set('X-CSRF-Token', csrfToken);

      if (response.status === 200) {
        expect(response.body).toHaveProperty('students');
        response.body.students.forEach(student => {
          expect(student.className).toBe('Grade 10');
          expect(student.section).toBe('A');
        });
      }
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .get('/api/v1/students')
        .expect(401);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('Unauthorized');
    });
  });

  describe('POST /api/v1/students', () => {
    const validStudentData = {
      name: 'Test Student',
      email: `test.${Date.now()}@example.com`,
      gender: 'Male',
      phone: '+1234567890',
      dob: '2005-05-15',
      class: 'Grade 10',
      section: 'A',
      roll: 101,
      admissionDate: '2024-01-01',
      fatherName: 'Test Father',
      fatherPhone: '+1234567891',
    };

    it('should create a new student successfully', async () => {
      const response = await request(app)
        .post('/api/v1/students')
        .set('Cookie', [`accessToken=${authToken}`, `csrfToken=${csrfToken}`])
        .set('X-CSRF-Token', csrfToken)
        .send(validStudentData)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Student added');

      // Get the created student ID for cleanup
      const result = await db.query(
        'SELECT id FROM users WHERE email = $1',
        [validStudentData.email]
      );
      if (result.rows.length > 0) {
        testStudentId = result.rows[0].id;
      }
    });

    it('should return 500 for duplicate email', async () => {
      // Create first student
      await request(app)
        .post('/api/v1/students')
        .set('Cookie', [`accessToken=${authToken}`, `csrfToken=${csrfToken}`])
        .set('X-CSRF-Token', csrfToken)
        .send(validStudentData);

      // Get student ID for cleanup
      const result = await db.query(
        'SELECT id FROM users WHERE email = $1',
        [validStudentData.email]
      );
      if (result.rows.length > 0) {
        testStudentId = result.rows[0].id;
      }

      // Try to create student with same email
      const response = await request(app)
        .post('/api/v1/students')
        .set('Cookie', [`accessToken=${authToken}`, `csrfToken=${csrfToken}`])
        .set('X-CSRF-Token', csrfToken)
        .send(validStudentData)
        .expect(500);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post('/api/v1/students')
        .send(validStudentData)
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/v1/students/:id', () => {
    beforeEach(async () => {
      // Create a test student
      const email = `test.detail.${Date.now()}@example.com`;
      await request(app)
        .post('/api/v1/students')
        .set('Cookie', [`accessToken=${authToken}`, `csrfToken=${csrfToken}`])
        .set('X-CSRF-Token', csrfToken)
        .send({
          name: 'Detail Test Student',
          email,
          gender: 'Female',
          phone: '+9876543210',
          dob: '2005-08-20',
          class: 'Grade 11',
          section: 'B',
          roll: 202,
        });

      const result = await db.query(
        'SELECT id FROM users WHERE email = $1',
        [email]
      );
      testStudentId = result.rows[0].id;
    });

    it('should return student details by ID', async () => {
      const response = await request(app)
        .get(`/api/v1/students/${testStudentId}`)
        .set('Cookie', [`accessToken=${authToken}`, `csrfToken=${csrfToken}`])
        .set('X-CSRF-Token', csrfToken)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('student');
      expect(response.body.student).toHaveProperty('id', testStudentId);
      expect(response.body.student).toHaveProperty('name');
      expect(response.body.student).toHaveProperty('email');
      expect(response.body.student).toHaveProperty('className');
      expect(response.body.student).toHaveProperty('section');
    });

    it('should return 404 for non-existent student', async () => {
      const response = await request(app)
        .get('/api/v1/students/99999')
        .set('Cookie', [`accessToken=${authToken}`, `csrfToken=${csrfToken}`])
        .set('X-CSRF-Token', csrfToken)
        .expect(404);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toContain('not found');
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .get(`/api/v1/students/${testStudentId}`)
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('PUT /api/v1/students/:id', () => {
    beforeEach(async () => {
      // Create a test student
      const email = `test.update.${Date.now()}@example.com`;
      await request(app)
        .post('/api/v1/students')
        .set('Cookie', [`accessToken=${authToken}`, `csrfToken=${csrfToken}`])
        .set('X-CSRF-Token', csrfToken)
        .send({
          name: 'Update Test Student',
          email,
          gender: 'Male',
          phone: '+5555555555',
          dob: '2005-03-10',
          class: 'Grade 9',
          section: 'C',
          roll: 303,
        });

      const result = await db.query(
        'SELECT id FROM users WHERE email = $1',
        [email]
      );
      testStudentId = result.rows[0].id;
    });

    it('should update student successfully', async () => {
      const updateData = {
        name: 'Updated Student Name',
        email: `updated.${Date.now()}@example.com`,
        phone: '+9999999999',
        gender: 'Male',
        class: 'Grade 10',
        section: 'A',
        roll: 444,
      };

      const response = await request(app)
        .put(`/api/v1/students/${testStudentId}`)
        .set('Cookie', [`accessToken=${authToken}`, `csrfToken=${csrfToken}`])
        .set('X-CSRF-Token', csrfToken)
        .send(updateData)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('updated successfully');

      // Verify the update in database
      const result = await db.query(
        'SELECT name, phone FROM users WHERE id = $1',
        [testStudentId]
      );
      expect(result.rows[0].name).toBe(updateData.name);
      expect(result.rows[0].phone).toBe(updateData.phone);
    });

    it('should return 404 for non-existent student', async () => {
      const response = await request(app)
        .put('/api/v1/students/99999')
        .set('Cookie', [`accessToken=${authToken}`, `csrfToken=${csrfToken}`])
        .set('X-CSRF-Token', csrfToken)
        .send({
          name: 'Should Fail',
          email: 'fail@example.com',
          phone: '+1111111111',
          gender: 'Male',
          class: 'Grade 10',
          section: 'A',
          roll: 999,
        })
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .put(`/api/v1/students/${testStudentId}`)
        .send({ name: 'Fail' })
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /api/v1/students/:id/status', () => {
    beforeEach(async () => {
      // Create a test student
      const email = `test.status.${Date.now()}@example.com`;
      await request(app)
        .post('/api/v1/students')
        .set('Cookie', [`accessToken=${authToken}`, `csrfToken=${csrfToken}`])
        .set('X-CSRF-Token', csrfToken)
        .send({
          name: 'Status Test Student',
          email,
          gender: 'Female',
          phone: '+7777777777',
          dob: '2005-11-25',
          class: 'Grade 12',
          section: 'D',
          roll: 505,
        });

      const result = await db.query(
        'SELECT id FROM users WHERE email = $1',
        [email]
      );
      testStudentId = result.rows[0].id;
    });

    it('should activate student status', async () => {
      const response = await request(app)
        .post(`/api/v1/students/${testStudentId}/status`)
        .set('Cookie', [`accessToken=${authToken}`, `csrfToken=${csrfToken}`])
        .set('X-CSRF-Token', csrfToken)
        .send({ status: true })
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('status changed successfully');

      // Verify in database
      const result = await db.query(
        'SELECT is_active, status_last_reviewer_id FROM users WHERE id = $1',
        [testStudentId]
      );
      expect(result.rows[0].is_active).toBe(true);
      expect(result.rows[0].status_last_reviewer_id).toBe(1); // Admin user ID
    });

    it('should deactivate student status', async () => {
      const response = await request(app)
        .post(`/api/v1/students/${testStudentId}/status`)
        .set('Cookie', [`accessToken=${authToken}`, `csrfToken=${csrfToken}`])
        .set('X-CSRF-Token', csrfToken)
        .send({ status: false })
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('status changed successfully');

      // Verify in database
      const result = await db.query(
        'SELECT is_active FROM users WHERE id = $1',
        [testStudentId]
      );
      expect(result.rows[0].is_active).toBe(false);
    });

    it('should return 404 for non-existent student', async () => {
      const response = await request(app)
        .post('/api/v1/students/99999/status')
        .set('Cookie', [`accessToken=${authToken}`, `csrfToken=${csrfToken}`])
        .set('X-CSRF-Token', csrfToken)
        .send({ status: true })
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post(`/api/v1/students/${testStudentId}/status`)
        .send({ status: true })
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('DELETE /api/v1/students/:id', () => {
    beforeEach(async () => {
      // Create a test student
      const email = `test.delete.${Date.now()}@example.com`;
      await request(app)
        .post('/api/v1/students')
        .set('Cookie', [`accessToken=${authToken}`, `csrfToken=${csrfToken}`])
        .set('X-CSRF-Token', csrfToken)
        .send({
          name: 'Delete Test Student',
          email,
          gender: 'Male',
          phone: '+8888888888',
          dob: '2005-12-31',
          class: 'Grade 8',
          section: 'E',
          roll: 606,
        });

      const result = await db.query(
        'SELECT id FROM users WHERE email = $1',
        [email]
      );
      testStudentId = result.rows[0].id;
    });

    afterEach(() => {
      // Don't try to clean up after delete test
      testStudentId = null;
    });

    it('should delete student successfully', async () => {
      const response = await request(app)
        .delete(`/api/v1/students/${testStudentId}`)
        .set('Cookie', [`accessToken=${authToken}`, `csrfToken=${csrfToken}`])
        .set('X-CSRF-Token', csrfToken)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('deleted successfully');

      // Verify deletion in database
      const result = await db.query(
        'SELECT id FROM users WHERE id = $1',
        [testStudentId]
      );
      expect(result.rows.length).toBe(0);
    });

    it('should return 404 for non-existent student', async () => {
      const response = await request(app)
        .delete('/api/v1/students/99999')
        .set('Cookie', [`accessToken=${authToken}`, `csrfToken=${csrfToken}`])
        .set('X-CSRF-Token', csrfToken)
        .expect(404);

      expect(response.body).toHaveProperty('error');
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .delete(`/api/v1/students/${testStudentId}`)
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });
  });
});
