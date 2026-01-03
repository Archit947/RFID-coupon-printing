# Quick Fix for CORS and 404 Errors

## Problem
You're getting CORS and 404 errors because the backend needs to run on a PHP server.

## ✅ Solution Implemented

### 1. PHP Server is Now Running
A PHP built-in server is now running on: **http://localhost:8000**

Keep the terminal with the PHP server running!

### 2. API URL Updated
The React app now points to: **http://localhost:8000/api**

## Next Steps - Setup Database

### Step 1: Open MySQL Workbench
1. Open MySQL Workbench
2. Connect to your local MySQL server (localhost:3306)
3. Enter your password: `Pa@24224365`

### Step 2: Create Database
Run this SQL query in MySQL Workbench:

```sql
CREATE DATABASE IF NOT EXISTS qsr_system;
USE qsr_system;
```

### Step 3: Import Tables
Copy and paste the entire content of this file into MySQL Workbench:
**File:** `c:\Users\parik\OneDrive\Desktop\QSR_New\Myqsr\backend\database.sql`

Or run:
```sql
-- In MySQL Workbench:
File > Run SQL Script > Select database.sql
```

### Step 4: Verify Setup
1. Open browser: http://localhost:8000/test-db.php
2. You should see: "Database connection successful!"
3. If you see an error, the database wasn't created properly

### Step 5: Test Employee API
1. Open browser: http://localhost:8000/api/employees.php
2. You should see employee data (JSON array)

## ✅ Your React App
Your React app is ready! Just make sure:
1. **Keep the PHP server terminal running** (localhost:8000)
2. **Keep your React dev server running** (localhost:5173)
3. Refresh your React app at http://localhost:5173

## Testing Checklist

- [ ] PHP Server running on port 8000 (check terminal)
- [ ] MySQL Workbench connected
- [ ] Database `qsr_system` created
- [ ] Tables imported from database.sql
- [ ] Test URL works: http://localhost:8000/test-db.php
- [ ] API works: http://localhost:8000/api/employees.php
- [ ] React app loads without errors

## Important Notes

### Keep PHP Server Running
The PHP server runs in a terminal. You'll see:
```
[Mon Dec 29 17:02:15 2025] PHP 8.3.28 Development Server (http://localhost:8000) started
```

**Don't close this terminal!** If you do, restart it:
```powershell
cd "c:\Users\parik\OneDrive\Desktop\QSR_New\Myqsr\backend"
php -S localhost:8000
```

### MySQL Must Be Running
Check MySQL service is running:
- Open Services (Win + R, type `services.msc`)
- Find "MySQL80" service
- Make sure it's "Running"

## Common Errors & Solutions

### Error: "Database connection failed"
**Solution:**
1. Open MySQL Workbench
2. Make sure you can connect
3. Run: `CREATE DATABASE qsr_system;`
4. Import database.sql

### Error: "Table 'employees' doesn't exist"
**Solution:**
1. You forgot to import database.sql
2. Open MySQL Workbench
3. File > Run SQL Script > Select backend/database.sql

### Error: "Access denied for user 'root'"
**Solution:**
1. Password in .env is wrong
2. Update backend/.env with correct password
3. Current password: `Pa@24224365`

### Error: "Port 8000 is already in use"
**Solution:**
```powershell
# Use a different port
cd "c:\Users\parik\OneDrive\Desktop\QSR_New\Myqsr\backend"
php -S localhost:8001

# Then update AdminDashboard.jsx:
# const API_BASE_URL = 'http://localhost:8001/api';
```

## File Structure

```
backend/
├── .env                    # Your database credentials ✅
├── test.php                # Test if PHP works
├── test-db.php            # Test database connection
├── config/
│   ├── database.php       # Database class
│   └── env_loader.php     # Loads .env file
├── api/
│   └── employees.php      # Employee API endpoint
└── database.sql           # Import this to MySQL Workbench
```

## URLs to Test

1. **PHP Server Test:** http://localhost:8000/test.php
2. **Database Test:** http://localhost:8000/test-db.php
3. **Employee API:** http://localhost:8000/api/employees.php
4. **React App:** http://localhost:5173

## Quick Commands

```powershell
# Start PHP Server (in new terminal)
cd "c:\Users\parik\OneDrive\Desktop\QSR_New\Myqsr\backend"
php -S localhost:8000

# Start React App (in another terminal)
cd "c:\Users\parik\OneDrive\Desktop\QSR_New\Myqsr"
npm run dev
```

Both servers must be running at the same time!
