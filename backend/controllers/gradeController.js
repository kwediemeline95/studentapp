const { Grade, Student, Teacher, User } = require('../models');
const { Op } = require('sequelize');

const getAllGrades = async (req, res) => {
    try {
        const { subject, gradeType, semester, academicYear } = req.query;

        const whereClause = {};
        if (subject) whereClause.subject = subject;
        if (gradeType) whereClause.gradeType = gradeType;
        if (semester) whereClause.semester = semester;
        if (academicYear) whereClause.academicYear = academicYear;

        const grades = await Grade.findAll({
            where: whereClause,
            include: [
                {
                    model: Student,
                    as: 'student',
                    include: [{
                        model: User,
                        as: 'user',
                        attributes: ['firstName', 'lastName']
                    }]
                },
                {
                    model: Teacher,
                    as: 'teacher',
                    include: [{
                        model: User,
                        as: 'user',
                        attributes: ['firstName', 'lastName']
                    }]
                }
            ],
            order: [['gradedAt', 'DESC']]
        });

        res.json({
            success: true,
            data: grades
        });
    } catch (error) {
        console.error('Get all grades error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch grades',
            error: error.message
        });
    }
};

const getGradeById = async (req, res) => {
    try {
        const { id } = req.params;
        const grade = await Grade.findByPk(id, {
            include: [
                {
                    model: Student,
                    as: 'student',
                    include: [{
                        model: User,
                        as: 'user',
                        attributes: ['firstName', 'lastName', 'email']
                    }]
                },
                {
                    model: Teacher,
                    as: 'teacher',
                    include: [{
                        model: User,
                        as: 'user',
                        attributes: ['firstName', 'lastName']
                    }]
                }
            ]
        });

        if (!grade) {
            return res.status(404).json({
                success: false,
                message: 'Grade not found'
            });
        }

        res.json({
            success: true,
            data: grade
        });
    } catch (error) {
        console.error('Get grade by ID error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch grade',
            error: error.message
        });
    }
};

const createGrade = async (req, res) => {
    try {
        const { studentId, subject, score, maxScore, gradeType, semester, academicYear, comments } = req.body;

        // Get teacher ID from the authenticated user
        const teacher = await Teacher.findOne({ where: { userId: req.user.id } });
        if (!teacher) {
            return res.status(403).json({
                success: false,
                message: 'Only teachers can assign grades'
            });
        }

        // Verify student exists
        const student = await Student.findByPk(studentId);
        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        const grade = await Grade.create({
            studentId,
            teacherId: teacher.id,
            subject,
            score,
            maxScore: maxScore || 100,
            gradeType,
            semester,
            academicYear,
            comments,
            gradedAt: new Date()
        });

        // Fetch the created grade with associations
        const createdGrade = await Grade.findByPk(grade.id, {
            include: [
                {
                    model: Student,
                    as: 'student',
                    include: [{
                        model: User,
                        as: 'user',
                        attributes: ['firstName', 'lastName']
                    }]
                },
                {
                    model: Teacher,
                    as: 'teacher',
                    include: [{
                        model: User,
                        as: 'user',
                        attributes: ['firstName', 'lastName']
                    }]
                }
            ]
        });

        res.status(201).json({
            success: true,
            message: 'Grade created successfully',
            data: createdGrade
        });
    } catch (error) {
        console.error('Create grade error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create grade',
            error: error.message
        });
    }
};

const updateGrade = async (req, res) => {
    try {
        const { id } = req.params;
        const { score, maxScore, gradeType, semester, academicYear, comments } = req.body;

        const grade = await Grade.findByPk(id);
        if (!grade) {
            return res.status(404).json({
                success: false,
                message: 'Grade not found'
            });
        }

        // Verify the teacher owns this grade or has permission
        const teacher = await Teacher.findOne({ where: { userId: req.user.id } });
        if (!teacher || grade.teacherId !== teacher.id) {
            return res.status(403).json({
                success: false,
                message: 'You can only update grades you have assigned'
            });
        }

        await grade.update({
            score,
            maxScore,
            gradeType,
            semester,
            academicYear,
            comments
        });

        // Fetch updated grade with associations
        const updatedGrade = await Grade.findByPk(id, {
            include: [
                {
                    model: Student,
                    as: 'student',
                    include: [{
                        model: User,
                        as: 'user',
                        attributes: ['firstName', 'lastName']
                    }]
                },
                {
                    model: Teacher,
                    as: 'teacher',
                    include: [{
                        model: User,
                        as: 'user',
                        attributes: ['firstName', 'lastName']
                    }]
                }
            ]
        });

        res.json({
            success: true,
            message: 'Grade updated successfully',
            data: updatedGrade
        });
    } catch (error) {
        console.error('Update grade error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update grade',
            error: error.message
        });
    }
};

const deleteGrade = async (req, res) => {
    try {
        const { id } = req.params;

        const grade = await Grade.findByPk(id);
        if (!grade) {
            return res.status(404).json({
                success: false,
                message: 'Grade not found'
            });
        }

        // Verify the teacher owns this grade
        const teacher = await Teacher.findOne({ where: { userId: req.user.id } });
        if (!teacher || grade.teacherId !== teacher.id) {
            return res.status(403).json({
                success: false,
                message: 'You can only delete grades you have assigned'
            });
        }

        await grade.destroy();

        res.json({
            success: true,
            message: 'Grade deleted successfully'
        });
    } catch (error) {
        console.error('Delete grade error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete grade',
            error: error.message
        });
    }
};

const getMyGrades = async (req, res) => {
    try {
        const student = await Student.findOne({ where: { userId: req.user.id } });
        if (!student) {
            return res.status(403).json({
                success: false,
                message: 'Student profile not found'
            });
        }

        const grades = await Grade.findAll({
            where: { studentId: student.id },
            include: [{
                model: Teacher,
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
        console.error('Get my grades error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch grades',
            error: error.message
        });
    }
};

const getGradesByTeacher = async (req, res) => {
    try {
        const teacher = await Teacher.findOne({ where: { userId: req.user.id } });
        if (!teacher) {
            return res.status(403).json({
                success: false,
                message: 'Teacher profile not found'
            });
        }

        const grades = await Grade.findAll({
            where: { teacherId: teacher.id },
            include: [{
                model: Student,
                as: 'student',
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
        console.error('Get grades by teacher error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch grades',
            error: error.message
        });
    }
};

module.exports = {
    getAllGrades,
    getGradeById,
    createGrade,
    updateGrade,
    deleteGrade,
    getMyGrades,
    getGradesByTeacher
};
