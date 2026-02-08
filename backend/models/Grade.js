const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Grade = sequelize.define('Grade', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    studentId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'students',
            key: 'id'
        }
    },
    teacherId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'teachers',
            key: 'id'
        }
    },
    subject: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    score: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        validate: {
            min: 0,
            max: 100
        }
    },
    maxScore: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 100
    },
    gradeType: {
        type: DataTypes.ENUM('exam', 'quiz', 'assignment', 'project', 'midterm', 'final'),
        allowNull: false
    },
    semester: {
        type: DataTypes.STRING(20),
        allowNull: true
    },
    academicYear: {
        type: DataTypes.STRING(10),
        allowNull: true
    },
    comments: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    gradedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'grades',
    timestamps: true
});

module.exports = Grade;
