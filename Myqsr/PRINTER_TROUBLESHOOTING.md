# 🔧 Printer Connection Troubleshooting

## Error: "Failed to connect to printer at 192.168.0.1:9100"

This means the backend cannot reach your Epson printer. Follow these steps:

---

## Step 1: Verify Printer Is Powered On

✅ Check if printer display shows any signs of life
✅ Check power cable is connected
✅ Look for LED indicators on printer

---

## Step 2: Find Your Printer's Actual IP Address

### Method A: Printer Menu (Best)
1. **Power on printer**
2. Press **MENU** button
3. Navigate using arrow keys to: **Network** or **Settings**
4. Select **Network Configuration** or **TCP/IP**
5. Look for **IP Address** (shows something like 192.168.x.x)
6. **Write it down exactly**

### Method B: Printer Receipt (Easiest)
1. Hold **FEED** button for 3 seconds
2. Printer prints a **network status page**
3. Look for **IP Address** line
4. **Write it down exactly**

### Method C: Router Admin Panel
1. Open browser, go to: `192.168.0.1` or `192.168.1.1` (your router's IP)
2. Log in with router password
3. Find "Connected Devices" or "DHCP Clients"
4. Look for printer (Epson, TM-T20II, or by MAC address)
5. Note the IP address

### Method D: Windows Command Line
```
Open Command Prompt and run:
arp -a | findstr /i epson

Or:
ipconfig /all | findstr /i "dns"
```

---

## Step 3: Update Printer IP in System

**Edit: `backend/.env`**

Find this line:
```
PRINTER_IP=192.168.0.1
```

Replace with your printer's actual IP:
```
PRINTER_IP=192.168.X.X
```

**Example:** If printer shows `192.168.50.25`:
```
PRINTER_IP=192.168.50.25
PRINTER_PORT=9100
```

---

## Step 4: Test Network Connectivity

### Test 1: Ping the Printer
```
Open Command Prompt and run:
ping 192.168.0.1
```

**Expected output:**
```
Reply from 192.168.0.1: bytes=32 time<1ms TTL=64
```

**Problem:** If you see "Request timed out" or "Destination host unreachable":
- Printer IP is wrong
- Printer is offline
- Printer is on different network
- Check network cables

---

### Test 2: Test Port (Windows)
```
telnet 192.168.0.1 9100
```

**Expected:** Connection opens (blank screen)
**Problem:** If it says "Could not open connection":
- Port 9100 is blocked (firewall issue)
- Printer doesn't have ESC/POS service enabled
- Printer needs network setup

---

## Step 5: Access Diagnostic Tools

### Via Browser (if system is running):

**Connection Test:**
```
http://localhost:8000/api/printer-diagnostic.php
```

**Simple Print Test:**
```
POST to: http://localhost:8000/api/printer-test.php?action=print
```

---

## Common Issues & Solutions

| Issue | Cause | Solution |
|-------|-------|----------|
| Connection timeout | Printer offline or wrong IP | Verify IP, restart printer |
| Connection refused | Port 9100 blocked | Check firewall, try port 515 |
| No response to ping | Different subnet | Check network, use DHCP IP |
| Test print not printing | ESC/POS disabled | Enable in printer settings |
| QR code not visible | Print quality | Check paper, clean printer head |

---

## Quick Fix Checklist

✅ Printer powered on?
✅ Network cable connected?
✅ Correct IP in `.env`?
✅ Can you ping the printer?
✅ Port 9100 accessible?
✅ Same network as PC?
✅ Firewall not blocking?
✅ Printer supports ESC/POS?

---

## Printer Network Settings (Epson TM-T20II)

Default network settings:
- **IP Address:** 192.168.1.100 (DHCP - may be different)
- **Subnet Mask:** 255.255.255.0
- **Gateway:** 192.168.1.1
- **Port:** 9100 (RAW)
- **Protocol:** TCP/IP

To reset network settings on printer:
1. Power off printer
2. Hold FEED button
3. Turn power on while holding FEED
4. Release after 3 seconds
5. Check printed network configuration

---

## Still Not Working?

1. **Check PHP error logs:**
   ```
   tail -f backend/error.log
   ```

2. **Check printer logs:**
   - Press MENU on printer
   - Look for "Log" or "Event Log"

3. **Try direct connection test:**
   - Replace IP in `backend/.env`
   - Restart PHP server
   - Scan RFID again
   - Check error message

4. **Network diagnostic:**
   ```
   ipconfig /all
   netstat -an | findstr 9100
   netsh advfirewall show allprofiles
   ```

---

## Support Information

**Your Printer:** Epson TM-T20II
**Configured Port:** 9100 (RAW)
**Expected IP Range:** 192.168.x.x or 10.0.x.x

**Check:**
- Printer manual for network setup
- Printer display for IP address
- Router for connected devices
- Windows firewall settings
