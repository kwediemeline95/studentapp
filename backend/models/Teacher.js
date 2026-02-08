const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Teacher = sequelize.define('Teacher', {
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
    teacherId: {
        type: DataTypes.STRING(20),
        allowNull: false,
        unique: true
    },
    department: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    subject: {
        type: DataTypes.STRING(100),
        allowNull: true
    },
    qualification: {
        type: DataTypes.STRING(200),
        allowNull: true
    },
    experience: {
        type: DataTypes.INTEGER,
        allowNull: true,
        comment: 'Years of experience'
    },
    joinDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    phoneNumber: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    address: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'teachers',
    timestamps: true
});

module.exports = Teacher;
