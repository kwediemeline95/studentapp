const express = require('express');
const router = express.Router();
const gradeController = require('../controllers/gradeController');
const { authenticateToken, isTeacher, isStudent, isTeacherOrStudent } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

// Student can view their own grades
router.get('/my-grades', isStudent, gradeController.getMyGrades);

// Teacher can view grades they assigned
router.get('/my-assigned', isTeacher, gradeController.getGradesByTeacher);

// Teacher-only routes for grade management
router.get('/', isTeacher, gradeController.getAllGrades);
router.get('/:id', isTeacherOrStudent, gradeController.getGradeById);
router.post('/', isTeacher, gradeController.createGrade);
router.put('/:id', isTeacher, gradeController.updateGrade);
router.delete('/:id', isTeacher, gradeController.deleteGrade);

module.exports = router;
