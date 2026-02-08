const jwt = require('jsonwebtoken');
const { User, Student, Teacher } = require('../models');
require('dotenv').config();

const generateToken = (user) => {
    return jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
    );
};

const register = async (req, res) => {
    try {
        const { email, password, firstName, lastName, role, ...profileData } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Email already registered'
            });
        }

        // Create user
        const user = await User.create({
            email,
            password,
            firstName,
            lastName,
            role
        });

        // Create role-specific profile
        if (role === 'student') {
            await Student.create({
                userId: user.id,
                studentId: profileData.studentId || `STU${Date.now()}`,
                dateOfBirth: profileData.dateOfBirth,
                grade: profileData.grade,
                section: profileData.section,
                address: profileData.address,
                phoneNumber: profileData.phoneNumber,
                parentName: profileData.parentName,
                parentPhone: profileData.parentPhone
            });
        } else if (role === 'teacher') {
            await Teacher.create({
                userId: user.id,
                teacherId: profileData.teacherId || `TCH${Date.now()}`,
                department: profileData.department,
                subject: profileData.subject,
                qualification: profileData.qualification,
                experience: profileData.experience,
                phoneNumber: profileData.phoneNumber,
                address: profileData.address
            });
        }

        const token = generateToken(user);

        res.status(201).json({
            success: true,
            message: 'Registration successful',
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    role: user.role
                },
                token
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Registration failed',
            error: error.message
        });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user
        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Check if user is active
        if (!user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Account is deactivated. Please contact administrator.'
            });
        }

        // Validate password
        const isValidPassword = await user.validatePassword(password);
        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const token = generateToken(user);

        res.json({
            success: true,
            message: 'Login successful',
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    role: user.role
                },
                token
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Login failed',
            error: error.message
        });
    }
};

const getProfile = async (req, res) => {
    try {
        const user = req.user;
        let profile = null;

        if (user.role === 'student') {
            profile = await Student.findOne({ where: { userId: user.id } });
        } else if (user.role === 'teacher') {
            profile = await Teacher.findOne({ where: { userId: user.id } });
        }

        res.json({
            success: true,
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    role: user.role
                },
                profile
            }
        });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get profile',
            error: error.message
        });
    }
};

const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const user = await User.findByPk(req.user.id);

        const isValidPassword = await user.validatePassword(currentPassword);
        if (!isValidPassword) {
            return res.status(400).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }

        user.password = newPassword;
        await user.save();

        res.json({
            success: true,
            message: 'Password changed successfully'
        });
    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to change password',
            error: error.message
        });
    }
};

module.exports = {
    register,
    login,
    getProfile,
    changePassword
};
