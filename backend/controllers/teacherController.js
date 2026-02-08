const { User, Teacher, Grade } = require('../models');

const getAllTeachers = async (req, res) => {
    try {
        const teachers = await Teacher.findAll({
            include: [{
                model: User,
                as: 'user',
                attributes: ['id', 'email', 'firstName', 'lastName', 'isActive']
            }],
            order: [['createdAt', 'DESC']]
        });

        res.json({
            success: true,
            data: teachers
        });
    } catch (error) {
        console.error('Get all teachers error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch teachers',
            error: error.message
        });
    }
};

const getTeacherById = async (req, res) => {
    try {
        const { id } = req.params;
        const teacher = await Teacher.findByPk(id, {
            include: [{
                model: User,
                as: 'user',
                attributes: ['id', 'email', 'firstName', 'lastName', 'isActive']
            }]
        });

        if (!teacher) {
            return res.status(404).json({
                success: false,
                message: 'Teacher not found'
            });
        }

        res.json({
            success: true,
            data: teacher
        });
    } catch (error) {
        console.error('Get teacher by ID error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch teacher',
            error: error.message
        });
    }
};

const createTeacher = async (req, res) => {
    try {
        const { email, password, firstName, lastName, ...teacherData } = req.body;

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
            role: 'teacher'
        });

        // Create teacher profile
        const teacher = await Teacher.create({
            userId: user.id,
            teacherId: teacherData.teacherId || `TCH${Date.now()}`,
            department: teacherData.department,
            subject: teacherData.subject,
            qualification: teacherData.qualification,
            experience: teacherData.experience,
            joinDate: teacherData.joinDate || new Date(),
            phoneNumber: teacherData.phoneNumber,
            address: teacherData.address
        });

        res.status(201).json({
            success: true,
            message: 'Teacher created successfully',
            data: {
                teacher,
                user: {
                    id: user.id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName
                }
            }
        });
    } catch (error) {
        console.error('Create teacher error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create teacher',
            error: error.message
        });
    }
};

const updateTeacher = async (req, res) => {
    try {
        const { id } = req.params;
        const { email, firstName, lastName, ...teacherData } = req.body;

        const teacher = await Teacher.findByPk(id, {
            include: [{ model: User, as: 'user' }]
        });

        if (!teacher) {
            return res.status(404).json({
                success: false,
                message: 'Teacher not found'
            });
        }

        // Update user info
        if (email || firstName || lastName) {
            await User.update(
                { email, firstName, lastName },
                { where: { id: teacher.userId } }
            );
        }

        // Update teacher profile
        await teacher.update(teacherData);

        // Fetch updated teacher
        const updatedTeacher = await Teacher.findByPk(id, {
            include: [{
                model: User,
                as: 'user',
                attributes: ['id', 'email', 'firstName', 'lastName', 'isActive']
            }]
        });

        res.json({
            success: true,
            message: 'Teacher updated successfully',
            data: updatedTeacher
        });
    } catch (error) {
        console.error('Update teacher error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update teacher',
            error: error.message
        });
    }
};

const deleteTeacher = async (req, res) => {
    try {
        const { id } = req.params;

        const teacher = await Teacher.findByPk(id);
        if (!teacher) {
            return res.status(404).json({
                success: false,
                message: 'Teacher not found'
            });
        }

        // Soft delete - deactivate user account
        await User.update(
            { isActive: false },
            { where: { id: teacher.userId } }
        );

        res.json({
            success: true,
            message: 'Teacher deactivated successfully'
        });
    } catch (error) {
        console.error('Delete teacher error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete teacher',
            error: error.message
        });
    }
};

module.exports = {
    getAllTeachers,
    getTeacherById,
    createTeacher,
    updateTeacher,
    deleteTeacher
};
