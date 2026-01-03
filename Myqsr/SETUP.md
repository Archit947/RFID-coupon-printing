# QSR System - Complete Setup Guide

## Overview
This project includes a React frontend admin dashboard and a PHP backend that saves employee data to MySQL database.

## Project Structure
```
Myqsr/
├── src/
│   ├── App.jsx                      # Main app component
│   ├── App.css                      # App styles
│   ├── components/
│   │   ├── AdminDashboard.jsx       # Admin dashboard component
│   │   └── AdminDashboard.css       # Dashboard styles
│   └── ...
├── backend/
│   ├── config/
│   │   └── database.php             # Database connection
│   ├── api/
│   │   └── employees.php            # REST API endpoints
│   ├── admin/
│   │   ├── admin.html              # Standalone HTML version
│   │   └── admin.js                # Standalone JS version
│   └── database.sql                 # Database schema
└── ...
```

## Setup Instructions

### 1. Start MySQL Server (XAMPP/WAMP)
- Start Apache and MySQL from XAMPP/WAMP control panel

### 2. Create Database
```sql
-- Open phpMyAdmin (http://localhost/phpmyadmin)
-- Import the file: backend/database.sql
-- OR run these commands:

CREATE DATABASE IF NOT EXISTS qsr_system;
USE qsr_system;

CREATE TABLE IF NOT EXISTS employees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    rfid_number VARCHAR(50) NOT NULL UNIQUE,
    emp_id VARCHAR(50) NOT NULL UNIQUE,
    emp_name VARCHAR(100) NOT NULL,
    site_name VARCHAR(100) NOT NULL,
    shift VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 3. Configure Database Connection
Update `backend/config/database.php` if needed:
```php
private $host = "localhost";
private $db_name = "qsr_system";
private $username = "root";
private $password = "";  // Update if you have a password
```

### 4. Update API URL in React App
The API URL is already configured in `src/components/AdminDashboard.jsx`:
```javascript
const API_BASE_URL = 'http://localhost/QSR_New/Myqsr/backend/api';
```

Make sure this matches your actual folder structure in htdocs.

### 5. Start React Development Server
```bash
npm install   # If not already done
npm run dev
```

The app will open at: `http://localhost:5173`

## Features

### Admin Dashboard includes:
✅ **Add New Employee** - Form to add employee with:
  - RFID Number
  - Employee ID
  - Employee Name
  - Site Name (dropdown)
  - Shift (dropdown)

✅ **View All Employees** - Table showing all employee data

✅ **Edit Employee** - Modal popup to edit existing employee details

✅ **Delete Employee** - Delete with confirmation prompt

✅ **Real-time Updates** - Automatic table refresh after CRUD operations

✅ **Alerts** - Success/error messages for all operations

✅ **Data Persistence** - All data saved to MySQL database

## API Endpoints

Base URL: `http://localhost/QSR_New/Myqsr/backend/api`

### GET /employees.php
Get all employees or single employee by ID
```
GET /employees.php           # Get all
GET /employees.php?id=1      # Get single employee
```

### POST /employees.php
Create new employee
```json
{
  "rfid_number": "RFID001",
  "emp_id": "EMP001",
  "emp_name": "John Doe",
  "site_name": "Site A",
  "shift": "Morning"
}
```

### PUT /employees.php
Update existing employee
```json
{
  "id": 1,
  "rfid_number": "RFID001",
  "emp_id": "EMP001",
  "emp_name": "John Doe Updated",
  "site_name": "Site B",
  "shift": "Evening"
}
```

### DELETE /employees.php
Delete employee
```json
{
  "id": 1
}
```

## Troubleshooting

### CORS Errors
The backend already includes CORS headers. If you still see errors:
- Make sure Apache is running
- Check browser console for specific errors
- Verify the API URL matches your setup

### Database Connection Failed
- Verify MySQL is running in XAMPP/WAMP
- Check database credentials in `backend/config/database.php`
- Ensure database `qsr_system` exists

### React App Not Loading
```bash
# Make sure you're in the Myqsr directory
cd c:\Users\parik\OneDrive\Desktop\QSR_New\Myqsr

# Install dependencies
npm install

# Start dev server
npm run dev
```

### API Not Responding
- Check if files are in correct location: `htdocs/QSR_New/Myqsr/backend/`
- Verify Apache is running
- Test API directly: `http://localhost/QSR_New/Myqsr/backend/api/employees.php`

## Testing

1. Open browser: `http://localhost:5173`
2. You should see the Admin Dashboard immediately
3. Try adding a new employee
4. Check if data appears in the table
5. Verify in phpMyAdmin that data was saved to database
6. Try editing and deleting employees

## Security Notes (For Production)

⚠️ **Important**: Before deploying to production:
- Add authentication/authorization
- Validate and sanitize all inputs
- Use environment variables for credentials
- Enable HTTPS
- Add rate limiting to APIs
- Implement CSRF protection
- Hash sensitive data

## Next Steps

You can enhance the system with:
- Login/Authentication system
- RFID scanner integration
- Attendance tracking
- Shift management
- Reports and analytics
- Export to Excel/PDF
- Search and filter functionality
- Pagination for large datasets
