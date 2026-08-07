# Database Setup Instructions

## Prerequisites
1. Install PostgreSQL (v14 or higher)
2. Create a new database called `complaint_db`

## Setup Steps

### 1. Create Database
```bash
# Access PostgreSQL (default user is usually 'postgres')
psql -U postgres

# Create database
CREATE DATABASE complaint_db;

# Exit psql
\q
```

### 2. Run Schema Script
```bash
# Run the schema.sql file
psql -U postgres -d complaint_db -f database/schema.sql
```

### 3. Verify Tables
```bash
# Connect to database
psql -U postgres -d complaint_db

# List all tables
\dt

# You should see:
# - users
# - departments
# - complaints
# - feedback
```

### 4. Update Backend .env
Create a `.env` file in the backend directory with your database credentials:

```env
PORT=5000
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/complaint_db
JWT_SECRET=your_super_secret_jwt_key_change_this
NODE_ENV=development
```

### Default Credentials

**Admin User:**
- Email: `admin@university.edu`
- Password: `admin123`

**Default Departments:**
- Academic Affairs
- Hostel Management
- Library Services
- Infrastructure
- Student Affairs

## Testing Connection

Start the backend server:
```bash
cd backend
npm run dev
```

If the database is connected successfully, you should see:
```
Database connected successfully at: [timestamp]
Server running on port 5000
```
