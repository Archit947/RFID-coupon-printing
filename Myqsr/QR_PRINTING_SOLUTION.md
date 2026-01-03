# QR Code Printing - Issue & Solutions

## Problem Identified
**GD Library is NOT installed** on your PHP system.

Diagnostic Results:
- `gd_available`: **false**
- `imagecreatefromstring`: **false** (needed for image processing)
- `imagecreatetruecolor`: **false**
- `imagecopyresampled`: **false**
- `imagecolorat`: **false**

All GD-dependent functions are unavailable.

---

## Current Solution (NEW - Just Updated)

The system now uses **`gzuncompress()`** which is built into PHP without needing GD library:

1. ✅ **Thermal Printer Mode**: Downloads QR PNG → Decompresses PNG data → Converts to ESC/POS → Sends to printer
2. ✅ **Browser Fallback Mode**: If thermal printer unavailable, automatically switches to browser printing (where you can see the visual QR code)

---

## What To Try Now

### Test 1: Verify New Code Works
Scan an RFID card and check if:
- ✅ Receipt prints on thermal printer
- ✅ QR code appears on the printed receipt (not just text URL)

### Test 2: If QR Still Prints as Text
Check the logs: `backend/error.log`

Look for lines like:
```
=== THERMAL JOB START ===
QR PNG: 2540 bytes
Decompressed: 300 bytes
Pixels to ESC/POS: 150 x 150
ESC/POS: 5600 bytes
=== JOB COMPLETE ===
```

If you see "gzuncompress failed", then add `extension=zlib` to php.ini.

---

## Recommended Long-Term Fix (OPTIONAL)

### Option 1: Install GD Library (5 minutes)
This would give you best performance:

1. Find your **php.ini** file:
   - Likely location: `C:\tools\php82\php.ini`
   - Or: `C:\xampp\php\php.ini`

2. Add or uncomment this line:
   ```ini
   extension=gd
   ```

3. Restart your PHP server:
   ```
   Kill the running PHP process
   Run: php -S localhost:8000 -t backend
   ```

4. Verify at: `http://localhost:8000/api/test-qr-print.php`
   - Should show `"gd_available": true`

### Option 2: Use Browser Printing (Current Fallback - Already Works)
Your system already has a working fallback! When thermal printer is unreachable, it automatically prints in browser where QR renders perfectly.

Pros:
- Works immediately
- Visual QR guaranteed
- No setup needed

Cons:
- Requires manual printing from browser
- Less automatic than thermal

---

## Current Status

**Updated files:**
- ✅ `backend/api/print-thermal.php` - New gzuncompress-based version
- ✅ `backend/api/test-qr-print.php` - Diagnostic tool

**What's working:**
- Receipt text formatting ✅
- Thermal printer connection ✅
- Browser fallback printing ✅
- Text-based QR URL ✅

**What's being improved:**
- QR image rendering (using gzuncompress instead of GD)

---

##Troubleshooting Steps

If QR still doesn't print as image after new code:

1. **Check error.log:**
   ```powershell
   Get-Content backend/error.log -Tail 50
   ```

2. **Run test:**
   ```
   http://localhost:8000/api/test-qr-print.php
   ```

3. **Check if zlib is available:**
   - Visit: `http://localhost:8000/api/check-alternatives.php`
   - Should show zlib functions available

4. **If all else fails:**
   - Browser fallback is your guaranteed working solution
   - Use that until GD library can be installed

---

## Next Steps

1. Scan RFID and test if QR image now prints
2. If not, check `backend/error.log` for specific errors
3. Let me know what the logs say and I'll fix the remaining issues

---

**Key Point**: Without GD library or ImageMagick, full PNG-to-ESC/POS conversion is complex. The current solution using gzuncompress should work. If it doesn't, the browser fallback is your guaranteed working backup.
