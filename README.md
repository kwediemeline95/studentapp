# Student Management System (SMS)

A web-based application for managing academic data for educational institutions with role-based access for Teachers and Students.

## 🚀 Features

- **User Authentication**: Secure login/logout with JWT tokens
- **Role-Based Access**: Separate interfaces for Teachers and Students
- **Student Management**: Full CRUD operations (Teachers only)
- **Teacher Management**: Full CRUD operations (Teachers only)
- **Grade Management**: Teachers assign grades, Students view their records
- **Responsive Design**: Modern, dark-themed UI with glassmorphism effects

## 🛠️ Technology Stack

### Backend
- Node.js with Express.js
- MariaDB database
- Sequelize ORM
- JWT for authentication
- bcryptjs for password hashing

### Frontend
- HTML5, CSS3, JavaScript (Vanilla)
- Modern dark theme with gradients
- Responsive design

## 📋 Prerequisites

- Node.js (v14 or higher)
- MariaDB server running
- npm package manager

## 🔧 Installation

### 1. Database Setup

Create a MariaDB database:
```sql
CREATE DATABASE student_management;
```

### 2. Backend Setup

```bash
cd backend

# Configure environment variables
# Edit .env file with your database credentials:
# DB_HOST=localhost
# DB_PORT=3306
# DB_NAME=student_management
# DB_USER=root
# DB_PASSWORD=your_password

# Install dependencies (already done)
npm install

# Start the server
npm start
```

The backend will run on `http://localhost:3000`

### 3. Frontend Setup

Simply open the frontend files in a browser or use a local server:

```bash
cd frontend

# Using Python
python -m http.server 8080

# Or using Node.js http-server
npx http-server -p 8080
```

Then open `http://localhost:8080` in your browser.

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user profile
- `PUT /api/auth/change-password` - Change password

### Students (Teachers only)
- `GET /api/students` - Get all students
- `GET /api/students/:id` - Get student by ID
- `POST /api/students` - Create new student
- `PUT /api/students/:id` - Update student
- `DELETE /api/students/:id` - Deactivate student
- `GET /api/students/:id/grades` - Get student grades

### Teachers (Teachers only)
- `GET /api/teachers` - Get all teachers
- `GET /api/teachers/:id` - Get teacher by ID
- `POST /api/teachers` - Create new teacher
- `PUT /api/teachers/:id` - Update teacher
- `DELETE /api/teachers/:id` - Deactivate teacher

### Grades
- `GET /api/grades` - Get all grades (Teachers)
- `GET /api/grades/my-grades` - Get own grades (Students)
- `GET /api/grades/my-assigned` - Get assigned grades (Teachers)
- `POST /api/grades` - Create grade (Teachers)
- `PUT /api/grades/:id` - Update grade (Teachers)
- `DELETE /api/grades/:id` - Delete grade (Teachers)

## 👤 User Roles

### Teacher
- Manage students and teachers
- Assign and manage grades
- View all academic records

### Student
- View personal dashboard
- View own grades
- Access academic records

## 🎨 Screenshots

The application features:
- Modern login/registration page
- Dashboard with statistics
- Student management table
- Teacher management table
- Grade management with filtering

## 📄 License

MIT License - Feel free to use for educational purposes.
