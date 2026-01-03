# 🖨️ Quick Printer Setup (5 Minutes)

## Step 1: Find Printer IP Address

**On your Epson TM-T20II printer:**
1. Press **MENU** button
2. Select **Network Settings** or **Network**
3. Find **IP Address** (likely shows 192.168.1.XXX)
4. Write it down

## Step 2: Update Configuration

**Edit `backend/.env`:**
```
PRINTER_IP=192.168.1.100  ← Replace 100 with your last 3 digits
PRINTER_PORT=9100
```

Example if your printer shows 192.168.1.42:
```
PRINTER_IP=192.168.1.42
PRINTER_PORT=9100
```

## Step 3: Test Connection

Open Command Prompt and run:
```
ping 192.168.1.100
```

You should see replies. If not, check your printer's actual IP.

## Step 4: Start System

```
Terminal 1:
cd d:\QSR_New\Myqsr
npm run dev

Terminal 2:
cd d:\QSR_New\Myqsr\backend
php -S localhost:8000
```

## Step 5: Test Print

1. Open Admin Dashboard (http://localhost:5173)
2. Go to RFID Scan section
3. Scan an employee RFID card
4. Watch printer output

✅ **Done! Your Epson TM-T20II is now printing meal coupons with QR codes.**

---

## What Gets Printed

When an employee scans their RFID card:

✅ Employee name, ID, site
✅ Meal category & time
✅ Amount deducted
✅ Remaining wallet balance
✅ **QR code** (customers scan to view details)
✅ Receipt automatically cuts

---

## Printer IP Examples

- Default Epson: `192.168.1.100`
- With DHCP: Check printer menu or router
- Manual set: Use printer control panel

**Need help?** Run: `ping 192.168.1.100` to test connectivity
