# Epson TM-T20II Network Thermal Printer Integration - Complete Setup

## ✅ What Has Been Implemented

### Backend (PHP)
**File: `backend/api/print-thermal.php`**
- Sends print commands directly to your Epson TM-T20II via network socket
- Uses ESC/POS (Epson Standard Code for Point Of Sale) commands
- Supports QR code generation using Epson QR barcode commands
- Handles network connection, error handling, and socket communication

### Frontend (React)
**File: `src/components/AdminDashboard.jsx`**
- `printToThermalPrinter()` - New function sends receipt data to backend
- `handleRfidScan()` - Updated to use network printer instead of browser print
- Automatic printing after RFID scan completes
- Real-time feedback on printer status

### Configuration
**File: `backend/.env`**
- PRINTER_IP: Default 192.168.1.100 (update to your printer's IP)
- PRINTER_PORT: 9100 (standard Epson port)

## 🔧 Required Configuration

### Step 1: Find Your Printer's IP Address

**Method 1 - Printer Menu:**
1. Press MENU on your Epson TM-T20II printer
2. Navigate to Network Settings → IP Address
3. Note the IP address (e.g., 192.168.1.100)

**Method 2 - Router:**
1. Log into your router's admin panel (usually 192.168.1.1)
2. Find connected devices
3. Look for Epson or your printer model

**Method 3 - Command Line (Windows):**
```
arp -a | findstr /i "printer|epson"
```

### Step 2: Update Configuration

Edit `backend/.env` and change the PRINTER_IP:

```env
PRINTER_IP=192.168.1.XXX  # Your printer's IP address
PRINTER_PORT=9100
```

### Step 3: Verify Network Connection

Test from Command Prompt:
```
ping 192.168.1.XXX
telnet 192.168.1.XXX 9100
```

Both should show connection without errors.

## 📋 How It Works

1. **Employee scans RFID**
   - RFID input triggers `handleRfidScan()`

2. **Transaction Processing**
   - Backend verifies employee and deducts wallet
   - Transaction saved to database

3. **Automatic Printing**
   - `printToThermalPrinter()` is called
   - Receipt data sent to `print-thermal.php`

4. **Backend Processing**
   - `ThermalPrinter` class generates ESC/POS commands
   - Formats receipt with all details
   - Generates QR code (embedded in thermal format)
   - Connects to printer via network socket
   - Sends commands and waits for completion

5. **Physical Output**
   - Receipt prints on 58mm thermal paper
   - Includes QR code scannable by customers
   - Auto-cuts when finished

## 📊 Receipt Format

The thermal receipt includes:

```
        CATALYST
    PARTNERING FOR
      SUSTAINABILITY
- - - - - - - - - - - -
         BREAKFAST
- - - - - - - - - - - -
Employee:    Virat
Emp ID:      E001
Site:        Bangalore
Time:        13:26:33
Date:        2024-01-02
- - - - - - - - - - - -
    Amount: Rs. 20
- - - - - - - - - - - -
  AVAILABLE BALANCE
      Rs. 980
- - - - - - - - - - - -

   [QR CODE HERE]

    Thank you!
- - - - - - - - - - - -
```

## ✅ Testing Steps

1. **Start servers:**
   ```
   # Terminal 1 - Frontend
   npm run dev
   
   # Terminal 2 - Backend
   cd backend
   php -S localhost:8000
   ```

2. **In Admin Dashboard:**
   - Navigate to RFID Scan section
   - Scan an employee RFID card
   - Watch for success message
   - Check physical printer output

3. **Verify:**
   - Receipt prints with all text
   - QR code is visible and scannable
   - Customer can scan QR to see receipt details
   - Transaction logged in database

## 🐛 Troubleshooting

### Printer not responding
```
Check:
- Printer is powered on
- Network cable connected
- Correct IP address in .env
- Firewall isn't blocking port 9100
```

### Connection timeout
```
Run: ping 192.168.1.100
If no response, check network connectivity
```

### QR code not printing
```
- Paper supply is adequate
- Printer firmware is updated
- Try manual test print from printer menu
```

### Print cut issue
```
- Verify sufficient paper
- Check paper feed sensor
- Manual cut if auto-cut fails
```

## 📝 ESC/POS Commands Reference

| Command | Purpose |
|---------|---------|
| `\x1B\x40` | Initialize printer |
| `\x1B\x45\x01` | Bold ON |
| `\x1B\x45\x00` | Bold OFF |
| `\x1B\x61\x01` | Center align |
| `\x1B\x61\x00` | Left align |
| `\x1D\x28\x6B` | QR Code command |
| `\x1D\x56\x00` | Partial cut |

## 🎯 Next Steps

1. Find your printer's IP address
2. Update `backend/.env` with the IP
3. Test network connectivity
4. Scan RFID to trigger print
5. Monitor receipt output

**Your Epson TM-T20II is now ready to print meal coupons with QR codes directly from the system!**
