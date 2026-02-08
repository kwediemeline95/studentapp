const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Student = sequelize.define('Student', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    studentId: {
        type: DataTypes.STRING(20),
        allowNull: false,
        unique: true
    },
    dateOfBirth: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },
    enrollmentDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    grade: {
        type: DataTypes.STRING(10),
        allowNull: true
    },
    section: {
        type: DataTypes.STRING(10),
        allowNull: true
    },
    address: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    phoneNumber: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    parentName: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    parentPhone: {
        type: DataTypes.STRING(20),
        allowNull: true
    }
}, {
    tableName: 'students',
    timestamps: true
});

module.exports = Student;
