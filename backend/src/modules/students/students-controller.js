const asyncHandler = require("express-async-handler");
const { getAllStudents, addNewStudent, getStudentDetail, setStudentStatus, updateStudent, deleteStudent } = require("./students-service");

/**
 * Student Management Controller
 * Controllers handle HTTP concerns, delegate business logic to service layer
 */

/**
 * Retrieve all students with optional filtering
 * Supports filtering by name, class, section, and roll number
 * @route GET /api/v1/students
 */
const handleGetAllStudents = asyncHandler(async (req, res) => {
    // Extract query parameters for filtering (Parameter Object Pattern)
    const { name, className, section, roll } = req.query;
    
    // Delegate to service layer - separation of concerns
    const students = await getAllStudents({ name, className, section, roll });
    
    res.json({ students });
});

/**
 * Create a new student record
 * Service layer handles validation and sends verification email
 * @route POST /api/v1/students
 */
const handleAddStudent = asyncHandler(async (req, res) => {
    // Extract student data from request body
    const studentData = req.body;
    
    // Service layer handles business logic and side effects
    const result = await addNewStudent(studentData);
    
    // 201 Created - RESTful convention for resource creation
    res.status(201).json(result);
});

/**
 * Update existing student information
 * Combines URL parameter with request body following REST conventions
 * @route PUT /api/v1/students/:id
 */
const handleUpdateStudent = asyncHandler(async (req, res) => {
    // Extract student ID from URL parameters
    const { id } = req.params;
    
    // Extract update data from request body
    const updateData = req.body;
    
    // Combine ID with update data (Parameter Object Pattern)
    const result = await updateStudent({ userId: id, ...updateData });
    
    res.json(result);
});

/**
 * Retrieve detailed information for a specific student
 * @route GET /api/v1/students/:id
 */
const handleGetStudentDetail = asyncHandler(async (req, res) => {
    // Extract student ID from URL parameter
    const { id } = req.params;
    
    // Fetch detailed student information
    const student = await getStudentDetail(id);
    
    res.json(student);
});

/**
 * Update student account status (active/inactive)
 * Tracks who made the change for audit trail purposes
 * @route POST /api/v1/students/:id/status
 */
const handleStudentStatus = asyncHandler(async (req, res) => {
    // Extract student ID from URL parameter
    const { id: userId } = req.params;
    
    // Extract status from request body
    const { status } = req.body;
    
    // Extract reviewer ID from authenticated user context
    // Authentication middleware populates req.user
    const { id: reviewerId } = req.user;
    
    // Combine parameters (Parameter Object Pattern) for audit trail
    const result = await setStudentStatus({ userId, reviewerId, status });
    
    res.json(result);
});

/**
 * Delete a student record
 * Permanently removes student from the system
 * @route DELETE /api/v1/students/:id
 */
const handleDeleteStudent = asyncHandler(async (req, res) => {
    // Extract student ID from URL parameter
    const { id } = req.params;
    
    // Delegate to service layer for deletion
    const result = await deleteStudent(id);
    
    res.json(result);
});

module.exports = {
    handleGetAllStudents,
    handleGetStudentDetail,
    handleAddStudent,
    handleStudentStatus,
    handleUpdateStudent,
    handleDeleteStudent,
};
