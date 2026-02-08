const express = require('express');
const router = express.Router();
const teacherController = require('../controllers/teacherController');
const { authenticateToken, isTeacher } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

// Teacher-only routes (teachers can manage other teachers in this system)
router.get('/', isTeacher, teacherController.getAllTeachers);
router.get('/:id', isTeacher, teacherController.getTeacherById);
router.post('/', isTeacher, teacherController.createTeacher);
router.put('/:id', isTeacher, teacherController.updateTeacher);
router.delete('/:id', isTeacher, teacherController.deleteTeacher);

module.exports = router;
