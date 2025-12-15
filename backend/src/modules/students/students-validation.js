const { z } = require('zod');

/**
 * Zod validation schemas for student endpoints
 * Following the pattern from README examples
 */

/**
 * Schema for creating a new student
 * Field names match the stored procedure: student_add_update(data jsonb)
 */
const createStudentSchema = z.object({
  userId: z.number()
    .int('User ID must be an integer')
    .positive('User ID must be a positive number')
    .optional()
    .nullable(),
  
  name: z.string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters'),
  
  email: z.string()
    .email('Invalid email address')
    .max(255, 'Email must be less than 255 characters'),
  
  gender: z.string()
    .max(20, 'Gender must be less than 20 characters')
    .optional()
    .nullable(),
  
  phone: z.string()
    .min(10, 'Phone number must be at least 10 digits')
    .max(20, 'Phone number must be less than 20 characters')
    .optional()
    .nullable(),
  
  dob: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .optional()
    .nullable(),
  
  currentAddress: z.string()
    .max(500, 'Current address must be less than 500 characters')
    .optional()
    .nullable(),
  
  permanentAddress: z.string()
    .max(500, 'Permanent address must be less than 500 characters')
    .optional()
    .nullable(),
  
  fatherName: z.string()
    .max(100, 'Father name must be less than 100 characters')
    .optional()
    .nullable(),
  
  fatherPhone: z.string()
    .min(10, 'Father phone must be at least 10 digits')
    .max(20, 'Father phone must be less than 20 characters')
    .optional()
    .nullable(),
  
  motherName: z.string()
    .max(100, 'Mother name must be less than 100 characters')
    .optional()
    .nullable(),
  
  motherPhone: z.string()
    .min(10, 'Mother phone must be at least 10 digits')
    .max(20, 'Mother phone must be less than 20 characters')
    .optional()
    .nullable(),
  
  guardianName: z.string()
    .max(100, 'Guardian name must be less than 100 characters')
    .optional()
    .nullable(),
  
  guardianPhone: z.string()
    .min(10, 'Guardian phone must be at least 10 digits')
    .max(20, 'Guardian phone must be less than 20 characters')
    .optional()
    .nullable(),
  
  relationOfGuardian: z.string()
    .max(100, 'Relation of guardian must be less than 100 characters')
    .optional()
    .nullable(),
  
  systemAccess: z.boolean()
    .optional()
    .nullable(),
  
  class: z.string()
    .max(50, 'Class must be less than 50 characters')
    .optional()
    .nullable(),
  
  section: z.string()
    .max(50, 'Section must be less than 50 characters')
    .optional()
    .nullable(),
  
  admissionDate: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .optional()
    .nullable(),
  
  roll: z.number()
    .int('Roll number must be an integer')
    .optional()
    .nullable()
});

/**
 * Schema for updating a student
 * All fields are optional for updates
 * Field names match the stored procedure: student_add_update(data jsonb)
 */
const updateStudentSchema = z.object({
  userId: z.number()
    .int('User ID must be an integer')
    .positive('User ID must be a positive number')
    .optional()
    .nullable(),
  
  name: z.string()
    .min(1, 'Name cannot be empty')
    .max(100, 'Name must be less than 100 characters')
    .optional(),
  
  email: z.string()
    .email('Invalid email address')
    .max(255, 'Email must be less than 255 characters')
    .optional(),
  
  gender: z.string()
    .max(20, 'Gender must be less than 20 characters')
    .optional()
    .nullable(),
  
  phone: z.string()
    .min(10, 'Phone number must be at least 10 digits')
    .max(20, 'Phone number must be less than 20 characters')
    .optional()
    .nullable(),
  
  dob: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .optional()
    .nullable(),
  
  currentAddress: z.string()
    .max(500, 'Current address must be less than 500 characters')
    .optional()
    .nullable(),
  
  permanentAddress: z.string()
    .max(500, 'Permanent address must be less than 500 characters')
    .optional()
    .nullable(),
  
  fatherName: z.string()
    .max(100, 'Father name must be less than 100 characters')
    .optional()
    .nullable(),
  
  fatherPhone: z.string()
    .min(10, 'Father phone must be at least 10 digits')
    .max(20, 'Father phone must be less than 20 characters')
    .optional()
    .nullable(),
  
  motherName: z.string()
    .max(100, 'Mother name must be less than 100 characters')
    .optional()
    .nullable(),
  
  motherPhone: z.string()
    .min(10, 'Mother phone must be at least 10 digits')
    .max(20, 'Mother phone must be less than 20 characters')
    .optional()
    .nullable(),
  
  guardianName: z.string()
    .max(100, 'Guardian name must be less than 100 characters')
    .optional()
    .nullable(),
  
  guardianPhone: z.string()
    .min(10, 'Guardian phone must be at least 10 digits')
    .max(20, 'Guardian phone must be less than 20 characters')
    .optional()
    .nullable(),
  
  relationOfGuardian: z.string()
    .max(100, 'Relation of guardian must be less than 100 characters')
    .optional()
    .nullable(),
  
  systemAccess: z.boolean()
    .optional()
    .nullable(),
  
  class: z.string()
    .max(50, 'Class must be less than 50 characters')
    .optional()
    .nullable(),
  
  section: z.string()
    .max(50, 'Section must be less than 50 characters')
    .optional()
    .nullable(),
  
  admissionDate: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .optional()
    .nullable(),
  
  roll: z.number()
    .int('Roll number must be an integer')
    .optional()
    .nullable()
}).strict(); // Reject any unrecognized fields

/**
 * Schema for student status change
 */
const changeStatusSchema = z.object({
  status: z.number()
    .int('Status must be an integer')
    .min(0, 'Status must be 0 (inactive) or 1 (active)')
    .max(1, 'Status must be 0 (inactive) or 1 (active)')
});

/**
 * Schema for query parameters in GET /students
 * Matches the filters used in findAllStudents repository function
 */
const getStudentsQuerySchema = z.object({
  page: z.string()
    .regex(/^\d+$/, 'Page must be a positive number')
    .transform(Number)
    .refine(val => val > 0, 'Page must be greater than 0')
    .optional(),
  
  limit: z.string()
    .regex(/^\d+$/, 'Limit must be a positive number')
    .transform(Number)
    .refine(val => val > 0 && val <= 100, 'Limit must be between 1 and 100')
    .optional(),
  
  name: z.string()
    .max(100, 'Name must be less than 100 characters')
    .optional(),
  
  className: z.string()
    .max(50, 'Class name must be less than 50 characters')
    .optional(),
  
  section: z.string()
    .max(50, 'Section must be less than 50 characters')
    .optional(),
  
  roll: z.string()
    .regex(/^\d+$/, 'Roll must be a number')
    .transform(Number)
    .optional()
}).strict(); // Reject any unrecognized query parameters

/**
 * Schema for student ID parameter
 */
const studentIdParamSchema = z.object({
  id: z.string()
    .regex(/^\d+$/, 'Student ID must be a valid number')
    .transform(Number)
    .refine(val => val > 0, 'Student ID must be a positive number')
});

module.exports = {
  createStudentSchema,
  updateStudentSchema,
  changeStatusSchema,
  getStudentsQuerySchema,
  studentIdParamSchema
};
