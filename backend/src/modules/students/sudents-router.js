const express = require("express");
const router = express.Router();
const studentController = require("./students-controller");
const { validateBody, validateQuery, validateParams } = require("../../middlewares/validate-request");
const {
  createStudentSchema,
  updateStudentSchema,
  changeStatusSchema,
  getStudentsQuerySchema,
  studentIdParamSchema
} = require("./students-validation");

// GET /students - Get all students with validation for query parameters
router.get("", 
  validateQuery(getStudentsQuerySchema),
  studentController.handleGetAllStudents
);

// POST /students - Create new student with body validation
router.post("", 
  validateBody(createStudentSchema),
  studentController.handleAddStudent
);

// GET /students/:id - Get student detail with ID validation
router.get("/:id", 
  validateParams(studentIdParamSchema),
  studentController.handleGetStudentDetail
);

// POST /students/:id/status - Change student status with validation
router.post("/:id/status", 
  validateParams(studentIdParamSchema),
  validateBody(changeStatusSchema),
  studentController.handleStudentStatus
);

// PUT /students/:id - Update student with validation
router.put("/:id", 
  validateParams(studentIdParamSchema),
  validateBody(updateStudentSchema),
  studentController.handleUpdateStudent
);

// DELETE /students/:id - Delete student with ID validation
router.delete("/:id", 
  validateParams(studentIdParamSchema),
  studentController.handleDeleteStudent
);

module.exports = { studentsRoutes: router };
