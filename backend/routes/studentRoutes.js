const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { authenticateToken, isTeacher } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

// Teacher-only routes
router.get('/', isTeacher, studentController.getAllStudents);
router.get('/:id', isTeacher, studentController.getStudentById);
router.post('/', isTeacher, studentController.createStudent);
router.put('/:id', isTeacher, studentController.updateStudent);
router.delete('/:id', isTeacher, studentController.deleteStudent);
router.get('/:id/grades', isTeacher, studentController.getStudentGrades);

module.exports = router;
