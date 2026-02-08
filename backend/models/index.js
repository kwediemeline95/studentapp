const { sequelize } = require('../config/database');
const User = require('./User');
const Student = require('./Student');
const Teacher = require('./Teacher');
const Grade = require('./Grade');

// Define associations
User.hasOne(Student, { foreignKey: 'userId', as: 'studentProfile' });
Student.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasOne(Teacher, { foreignKey: 'userId', as: 'teacherProfile' });
Teacher.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Student.hasMany(Grade, { foreignKey: 'studentId', as: 'grades' });
Grade.belongsTo(Student, { foreignKey: 'studentId', as: 'student' });

Teacher.hasMany(Grade, { foreignKey: 'teacherId', as: 'gradesGiven' });
Grade.belongsTo(Teacher, { foreignKey: 'teacherId', as: 'teacher' });

const syncDatabase = async () => {
    try {
        await sequelize.sync({ alter: true });
        console.log('✅ Database synchronized successfully.');
    } catch (error) {
        console.error('❌ Error synchronizing database:', error.message);
    }
};

module.exports = {
    sequelize,
    User,
    Student,
    Teacher,
    Grade,
    syncDatabase
};
