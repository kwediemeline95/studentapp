const { User, Student, Grade } = require('../models');
const bcrypt = require('bcryptjs');

const getAllStudents = async (req, res) => {
    try {
        const students = await Student.findAll({
            include: [{
                model: User,
                as: 'user',
                attributes: ['id', 'email', 'firstName', 'lastName', 'isActive']
            }],
            order: [['createdAt', 'DESC']]
        });

        res.json({
            success: true,
            data: students
        });
    } catch (error) {
        console.error('Get all students error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch students',
            error: error.message
        });
    }
};

const getStudentById = async (req, res) => {
    try {
        const { id } = req.params;
        const student = await Student.findByPk(id, {
            include: [{
                model: User,
                as: 'user',
                attributes: ['id', 'email', 'firstName', 'lastName', 'isActive']
            }]
        });

        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        res.json({
            success: true,
            data: student
        });
    } catch (error) {
        console.error('Get student by ID error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch student',
            error: error.message
        });
    }
};

const createStudent = async (req, res) => {
    try {
        const { email, password, firstName, lastName, ...studentData } = req.body;

        // Check if email already exists
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Email already registered'
            });
        }

        // Create user account
        const user = await User.create({
            email,
            password,
            firstName,
            lastName,
            role: 'student'
        });

        // Create student profile
        const student = await Student.create({
            userId: user.id,
            studentId: studentData.studentId || `STU${Date.now()}`,
            dateOfBirth: studentData.dateOfBirth,
            enrollmentDate: studentData.enrollmentDate || new Date(),
            grade: studentData.grade,
            section: studentData.section,
            address: studentData.address,
            phoneNumber: studentData.phoneNumber,
            parentName: studentData.parentName,
            parentPhone: studentData.parentPhone
        });

        res.status(201).json({
            success: true,
            message: 'Student created successfully',
            data: {
                student,
                user: {
                    id: user.id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName
                }
            }
        });
    } catch (error) {
        console.error('Create student error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create student',
            error: error.message
        });
    }
};

const updateStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const { email, firstName, lastName, ...studentData } = req.body;

        const student = await Student.findByPk(id, {
            include: [{ model: User, as: 'user' }]
        });

        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        // Update user info
        if (email || firstName || lastName) {
            await User.update(
                { email, firstName, lastName },
                { where: { id: student.userId } }
            );
        }

        // Update student profile
        await student.update(studentData);

        // Fetch updated student
        const updatedStudent = await Student.findByPk(id, {
            include: [{
                model: User,
                as: 'user',
                attributes: ['id', 'email', 'firstName', 'lastName', 'isActive']
            }]
        });

        res.json({
            success: true,
            message: 'Student updated successfully',
            data: updatedStudent
        });
    } catch (error) {
        console.error('Update student error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update student',
            error: error.message
        });
    }
};

const deleteStudent = async (req, res) => {
    try {
        const { id } = req.params;

        const student = await Student.findByPk(id);
        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        // Soft delete - deactivate user account
        await User.update(
            { isActive: false },
            { where: { id: student.userId } }
        );

        res.json({
            success: true,
            message: 'Student deactivated successfully'
        });
    } catch (error) {
        console.error('Delete student error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete student',
            error: error.message
        });
    }
};

const getStudentGrades = async (req, res) => {
    try {
        const { id } = req.params;

        const student = await Student.findByPk(id);
        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        const grades = await Grade.findAll({
            where: { studentId: id },
            include: [{
                model: require('../models/Teacher'),
                as: 'teacher',
                include: [{
                    model: User,
                    as: 'user',
                    attributes: ['firstName', 'lastName']
                }]
            }],
            order: [['gradedAt', 'DESC']]
        });

        res.json({
            success: true,
            data: grades
        });
    } catch (error) {
        console.error('Get student grades error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch student grades',
            error: error.message
        });
    }
};

module.exports = {
    getAllStudents,
    getStudentById,
    createStudent,
    updateStudent,
    deleteStudent,
    getStudentGrades
};
