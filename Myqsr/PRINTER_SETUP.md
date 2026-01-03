# Thermal Printer Configuration Guide

## Epson TM-T20II Network Printer Setup

### Prerequisites
- Epson TM-T20II connected to your network via LAN
- Printer IP address (default: 192.168.1.100)
- Printer port (default: 9100)

### Finding Your Printer IP Address

1. **Using Printer Control Panel:**
   - Press the MENU button on the printer
   - Select Network Settings
   - Look for "IP Address"

2. **Using Your Router:**
   - Log into your router admin panel (usually 192.168.1.1)
   - Look for connected devices
   - Find the Epson TM-T20II printer

3. **Using Command Line (Windows):**
   ```
   ping epson-printer
   arp -a
   ```

### Configuration Steps

1. **Update Printer IP in backend/api/print-thermal.php:**
   ```php
   private $printerIP = '192.168.1.100'; // Change to your printer IP
   private $printerPort = 9100; // Default port
   ```

2. **Alternative: Set Environment Variables**
   
   Create or update `backend/.env`:
   ```
   DB_HOST=localhost
   DB_NAME=qsr_system
   DB_USER=root
   DB_PASS=
   PRINTER_IP=192.168.1.100
   PRINTER_PORT=9100
   ```

3. **Test Connection**
   
   Visit: `http://localhost:8000/backend/api/print-thermal.php?test=1`
   
   Or run from command line:
   ```php
   php backend/api/print-thermal.php
   ```

### Printer Testing

1. **Via Frontend:**
   - Log into Admin Dashboard
   - Scan an employee RFID card
   - Receipt should print to thermal printer

2. **Manual Testing:**
   ```bash
   # Test network connectivity
   ping 192.168.1.100
   
   # Test port
   telnet 192.168.1.100 9100
   ```

### Troubleshooting

**Issue: Printer not printing**
- Check printer IP address is correct
- Verify printer is powered on and connected to network
- Ensure port 9100 is not blocked by firewall
- Check printer paper supply

**Issue: Connection timeout**
- Verify network connectivity: `ping <printer-ip>`
- Check firewall settings
- Verify correct printer IP and port

**Issue: Print quality issues**
- Check thermal paper quality
- Clean printer head with cleaning pen
- Verify proper paper loading

### ESC/POS Commands Used

- `\x1B\x40` - Initialize printer
- `\x1B\x45` - Bold on/off
- `\x1B\x61` - Alignment (0=Left, 1=Center)
- `\x1B\x21` - Character size
- `\x1D\x28\x6B` - 2D barcode (QR code)
- `\x1D\x56\x00` - Partial cut

### Paper Size

The Epson TM-T20II uses 58mm thermal paper, configured for optimal spacing in the receipt format.
