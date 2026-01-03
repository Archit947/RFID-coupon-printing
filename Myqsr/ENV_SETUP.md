# QSR System - Environment Configuration Guide

## Database Configuration

### 1. Update .env File
Edit `backend/.env` with your MySQL Workbench database credentials:

```env
# Database Configuration
DB_HOST=localhost
DB_NAME=qsr_system
DB_USER=root
DB_PASSWORD=your_password_here

# Razorpay Configuration (Optional - for future integration)
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# Application Settings
APP_ENV=development
APP_DEBUG=true
```

### 2. Import Updated Database Schema
Run the updated SQL file in MySQL Workbench:

**File:** `backend/database.sql`

The schema now includes:
- `wallet_amount` column (DECIMAL 10,2) - stores employee wallet balance
- `razorpay_wallet_id` column (VARCHAR 100) - for future Razorpay integration

### 3. Database Connection
The system now uses environment variables for database connection:
- Configuration file: `backend/config/database.php`
- Environment loader: `backend/config/env_loader.php`

## Features Added

### ✅ Wallet Amount Column
- Each employee now has a wallet amount field
- Default value: ₹0.00
- Displayed in Indian Rupees (₹) format
- Can be updated via Add/Edit forms

### ✅ Add Employee Form
New field:
- **Wallet Amount (₹)** - Number input with decimal support (step 0.01)

### ✅ Edit Employee Modal
New field:
- **Wallet Amount (₹)** - Update existing employee wallet balance

### ✅ Employee Table
New column:
- **Wallet Amount** - Displays current balance in ₹ format

## Using Your MySQL Workbench Database

### Option 1: Create New Database
```sql
-- Open MySQL Workbench
-- Connect to your local instance
-- Run this command:
CREATE DATABASE qsr_system;

-- Then import backend/database.sql
-- File > Run SQL Script > Select backend/database.sql
```

### Option 2: Use Existing Database
Update the `.env` file:
```env
DB_HOST=localhost
DB_NAME=your_existing_database_name
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
```

Then manually run the CREATE TABLE statements from `backend/database.sql`

## Razorpay Integration (Future Feature)

The database is ready for Razorpay wallet integration:
- `razorpay_wallet_id` column stores Razorpay wallet IDs
- Environment variables for Razorpay API keys
- Wallet amount can be used for transactions

### To Integrate Razorpay:
1. Sign up at https://razorpay.com
2. Get your API keys (Key ID & Key Secret)
3. Update `.env` file with your keys
4. Implement wallet creation API
5. Link employee wallets to Razorpay

## Testing

### 1. Start MySQL
Open MySQL Workbench and ensure your server is running

### 2. Import Database
```sql
-- In MySQL Workbench:
File > Run SQL Script > Select backend/database.sql
```

### 3. Update .env
```env
DB_HOST=localhost
DB_NAME=qsr_system
DB_USER=root
DB_PASSWORD=your_password
```

### 4. Start Backend
Make sure Apache is running with PHP support

### 5. Start Frontend
```bash
cd Myqsr
npm run dev
```

### 6. Test Features
- Add employee with wallet amount
- View wallet amount in table
- Edit wallet amount
- Verify data in MySQL Workbench

## Security Notes

⚠️ **Important for Production:**

1. **Never commit .env file to Git**
   - Add `.env` to `.gitignore`
   - Share template as `.env.example`

2. **Secure Database Credentials**
   - Use strong passwords
   - Limit database user privileges
   - Use SSL connections in production

3. **Razorpay Keys**
   - Keep API keys secret
   - Use different keys for test/live
   - Never expose in client-side code

## File Structure

```
backend/
├── .env                        # Environment variables (DO NOT COMMIT)
├── config/
│   ├── database.php           # Database connection (uses .env)
│   └── env_loader.php         # Load environment variables
├── api/
│   └── employees.php          # Updated with wallet_amount support
└── database.sql               # Updated schema with wallet fields
```

## Troubleshooting

### Database Connection Error
- Verify MySQL Workbench server is running
- Check credentials in `.env`
- Ensure database exists: `CREATE DATABASE qsr_system;`

### .env Not Loading
- Check file location: `backend/.env`
- Verify file permissions
- Check for syntax errors in .env file

### Wallet Amount Not Saving
- Check if database table has `wallet_amount` column
- Run: `DESCRIBE employees;` in MySQL Workbench
- Re-import `database.sql` if column is missing

### API Errors
- Check PHP error logs
- Verify Apache/PHP is running
- Test API directly: `http://localhost/QSR_New/Myqsr/backend/api/employees.php`
