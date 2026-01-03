<?php
// Set timezone to India Standard Time
date_default_timezone_set('Asia/Kolkata');

header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

include_once '../config/database.php';

class ThermalPrinter {
    private $printerIP = '192.168.0.105'; // Update with your printer IP
    private $printerPort = 9100; // Standard Epson printer port
    private $timeout = 5;
    
    public function __construct() {
        // Check for printer settings in environment
        if (getenv('PRINTER_IP')) {
            $this->printerIP = getenv('PRINTER_IP');
        }
        if (getenv('PRINTER_PORT')) {
            $this->printerPort = (int)getenv('PRINTER_PORT');
        }
    }
    
    /**
     * Generate Epson ESC/POS commands for thermal printer
     */
    public function generateReceipt($employee, $transaction, $qrData) {
        $receipt = '';
        
        // Initialize
        $receipt .= "\x1B\x40"; // ESC @ - Initialize printer
        
        // Center alignment
        $receipt .= "\x1B\x61\x01"; 
        
        // Header - Bold
        $receipt .= "\x1B\x45\x01"; 
        $receipt .= "CATALYST\n";
        $receipt .= "\x1B\x45\x00"; 
        
        // Subheader
        $receipt .= "PARTNERING FOR\n";
        $receipt .= "SUSTAINABILITY\n";
        $receipt .= str_repeat("-", 40) . "\n";
        
        // Meal Category - Bold and larger
        $receipt .= "\x1B\x45\x01"; 
        $receipt .= "\x1B\x21\x30"; // Double size
        $receipt .= $employee['meal_category'] . "\n";
        $receipt .= "\x1B\x21\x00"; // Normal size
        $receipt .= "\x1B\x45\x00"; 
        $receipt .= str_repeat("-", 40) . "\n";
        
        // Employee Details - Left aligned
        $receipt .= "\x1B\x61\x00"; 
        $receipt .= "\n";
        
        $receipt .= "Employee: " . substr($employee['emp_name'], 0, 30) . "\n";
        $receipt .= "Emp ID:   " . substr($employee['emp_id'], 0, 30) . "\n";
        $receipt .= "Site:     " . substr($employee['site'], 0, 30) . "\n";
        $receipt .= "Time:     " . $employee['time'] . "\n";
        $receipt .= "Date:     " . $employee['date'] . "\n";
        
        // Back to center
        $receipt .= "\x1B\x61\x01"; 
        $receipt .= "\n" . str_repeat("-", 40) . "\n";
        
        // Amount - Bold
        $receipt .= "\x1B\x45\x01"; 
        $receipt .= "Amount: Rs. " . $employee['amount'] . "\n";
        $receipt .= "\x1B\x45\x00"; 
        $receipt .= str_repeat("-", 40) . "\n";
        
        // Balance - Bold
        $receipt .= "\x1B\x45\x01"; 
        $receipt .= "AVAILABLE BALANCE\n";
        $receipt .= "Rs. " . $employee['balance'] . "\n";
        $receipt .= "\x1B\x45\x00"; 
        $receipt .= str_repeat("-", 40) . "\n\n";
        
        // Add QR Code Image
        $receipt .= $this->addQRCodeImage($qrData);
        
        // Thank you
        $receipt .= "\x1B\x61\x01"; 
        $receipt .= "\x1B\x45\x01"; 
        $receipt .= "Thank you!\n";
        $receipt .= "\x1B\x45\x00"; 
        $receipt .= str_repeat("-", 40) . "\n\n\n";
        
        // Cut paper
        $receipt .= "\x1D\x56\x00"; // GS V - Partial cut
        
        return $receipt;
    }
    
    /**
     * Generate QR Code and add as image to receipt
     */
    private function addQRCodeImage($qrData) {
        $output = '';
        
        try {
            // Generate QR code image from external API - smaller size for better printing
            $qrUrl = "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=" . urlencode($qrData);
            
            error_log("QR URL: $qrUrl");
            
            // Download QR image with stream context
            $context = stream_context_create([
                'http' => ['timeout' => 10, 'ignore_errors' => true],
                'https' => ['timeout' => 10, 'ignore_errors' => true, 'verify_peer' => false]
            ]);
            
            $qrImageData = @file_get_contents($qrUrl, false, $context);
            
            if (!$qrImageData || strlen($qrImageData) < 500) {
                error_log("QR download failed or too small: " . strlen($qrImageData ?? ''));
                // Fallback
                $output .= "\x1B\x61\x01"; // Center
                $output .= "Scan QR:\n";
                $output .= substr($qrData, 0, 40) . "\n\n";
                return $output;
            }
            
            error_log("QR image downloaded: " . strlen($qrImageData) . " bytes");
            
            // Try with GD if available
            if (function_exists('imagecreatefromstring')) {
                $output .= $this->printQRWithGD($qrImageData);
                if (strpos($output, "\x1B\x2A") !== false) {
                    error_log("QR printed with GD - ESC/POS data found");
                    return $output;
                }
            } else {
                error_log("GD library not available");
            }
            
            // Fallback: Print as base64 encoded image (for some printer models)
            error_log("Using text fallback");
            $output .= "\x1B\x61\x01"; // Center
            $output .= "Scan QR:\n";
            $output .= substr($qrData, 0, 40) . "\n\n";
            
        } catch (Exception $e) {
            error_log("QR error: " . $e->getMessage());
            $output .= "\x1B\x61\x01"; // Center
            $output .= "Scan QR:\n";
            $output .= substr($qrData, 0, 40) . "\n\n";
        }
        
        return $output;
    }
    
    /**
     * Print QR using GD library
     */
    private function printQRWithGD($qrImageData) {
        $output = '';
        
        try {
            // Create image
            $image = @imagecreatefromstring($qrImageData);
            if (!$image) {
                error_log("imagecreatefromstring failed");
                return '';
            }
            
            $width = imagesx($image);
            $height = imagesy($image);
            error_log("Original QR: $width x $height");
            
            // Resize to fit 58mm paper (384 pixels for thermal printer)
            $newWidth = 384;
            $newHeight = 384;
            $resized = imagecreatetruecolor($newWidth, $newHeight);
            
            if (!$resized) {
                error_log("imagecreatetruecolor failed");
                imagedestroy($image);
                return '';
            }
            
            // White background
            $white = imagecolorallocate($resized, 255, 255, 255);
            imagefill($resized, 0, 0, $white);
            
            // Resize
            if (!imagecopyresampled($resized, $image, 0, 0, 0, 0, $newWidth, $newHeight, $width, $height)) {
                error_log("imagecopyresampled failed");
                imagedestroy($image);
                imagedestroy($resized);
                return '';
            }
            imagedestroy($image);
            
            error_log("Resized to: $newWidth x $newHeight");
            
            // Convert to ESC/POS
            $output .= "\x1B\x61\x01"; // Center
            $output .= $this->gdImageToESCPOS($resized);
            $output .= "\n";
            
            imagedestroy($resized);
            error_log("ESC/POS QR generated successfully");
            
        } catch (Exception $e) {
            error_log("GD QR error: " . $e->getMessage());
        }
        
        return $output;
    }
    
    /**
     * Convert GD image to ESC/POS 8-dot image format
     */
    private function gdImageToESCPOS($image) {
        try {
            $width = imagesx($image);
            $height = imagesy($image);
            
            error_log("Converting $width x $height to ESC/POS");
            
            $output = '';
            $nL = $width % 256;
            $nH = intval($width / 256);
            
            // Process image in 8-pixel high bands
            for ($y = 0; $y < $height; $y += 8) {
                // ESC * command: ESC * m nL nH [image data]
                $output .= "\x1B\x2A\x00"; // m=0: 8-dot single-density
                $output .= chr($nL); // Low byte of width
                $output .= chr($nH); // High byte of width
                
                // Process each column
                for ($x = 0; $x < $width; $x++) {
                    $byte = 0;
                    
                    // Process 8 rows
                    for ($bit = 0; $bit < 8; $bit++) {
                        $currentY = $y + $bit;
                        if ($currentY >= $height) break;
                        
                        $color = imagecolorat($image, $x, $currentY);
                        
                        // Extract RGB
                        $r = ($color >> 16) & 0xFF;
                        $g = ($color >> 8) & 0xFF;
                        $b = $color & 0xFF;
                        
                        // Grayscale
                        $gray = intval(0.299 * $r + 0.587 * $g + 0.114 * $b);
                        
                        // Black pixel = 1 (set bit)
                        if ($gray < 128) {
                            $byte |= (0x80 >> $bit);
                        }
                    }
                    
                    $output .= chr($byte);
                }
                
                $output .= "\n"; // Line feed
            }
            
            error_log("ESC/POS conversion complete: " . strlen($output) . " bytes");
            return $output;
            
        } catch (Exception $e) {
            error_log("ESC/POS conversion error: " . $e->getMessage());
            return '';
        }
    }
    
    /**
     * Send data to printer via network socket
     */
    public function printReceipt($receiptData) {
        try {
            error_log("=== THERMAL PRINTER JOB START ===");
            error_log("Receipt data size: " . strlen($receiptData) . " bytes");
            
            // Log attempt
            error_log("Attempting to connect to printer at {$this->printerIP}:{$this->printerPort}");
            
            $socket = @fsockopen($this->printerIP, $this->printerPort, $errno, $errstr, $this->timeout);
            
            if (!$socket) {
                $errorMsg = "Failed to connect to printer at {$this->printerIP}:{$this->printerPort}";
                
                // Provide detailed error info
                if ($errno) {
                    $errorMsg .= " - Error $errno: $errstr";
                }
                
                // Common network errors
                if ($errno == 10060 || $errno == 110) {
                    $errorMsg .= " (Connection timeout - printer may be offline or unreachable)";
                } elseif ($errno == 111) {
                    $errorMsg .= " (Connection refused - port may be wrong or firewall blocked)";
                } elseif ($errno == 'No such host is known' || strpos($errstr, 'getaddrinfo') !== false) {
                    $errorMsg .= " (Invalid IP address or hostname)";
                }
                
                error_log("=== THERMAL PRINTER JOB FAILED ===");
                throw new Exception($errorMsg);
            }
            
            error_log("Connected to printer successfully");
            
            // Send receipt data
            $bytesWritten = fwrite($socket, $receiptData);
            error_log("Sent $bytesWritten bytes to printer");
            
            // Wait for printer to process
            sleep(2);
            
            fclose($socket);
            error_log("=== THERMAL PRINTER JOB COMPLETE ===");
            
            return true;
        } catch (Exception $e) {
            error_log("Printer error: " . $e->getMessage());
            throw $e;
        }
    }
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        $data = json_decode(file_get_contents("php://input"), true);
        
        if (!isset($data['employee']) || !isset($data['transaction'])) {
            http_response_code(400);
            echo json_encode([
                'status' => 'error',
                'message' => 'Missing employee or transaction data'
            ]);
            exit;
        }
        
        $printer = new ThermalPrinter();
        
        // QR URL for the receipt
        $qrData = "http://localhost:8000/receipt.php?id=" . $data['transaction']['id'];
        
        // Generate receipt
        $receiptData = $printer->generateReceipt(
            $data['employee'],
            $data['transaction'],
            $qrData
        );
        
        // Try to print to thermal printer
        try {
            $printer->printReceipt($receiptData);
            
            http_response_code(200);
            echo json_encode([
                'status' => 'success',
                'message' => 'Sent to thermal printer successfully',
                'mode' => 'network'
            ]);
        } catch (Exception $printerError) {
            // Fallback: Return QR data for browser printing
            error_log("Thermal printer failed: " . $printerError->getMessage());
            
            http_response_code(200); // Return 200 so frontend doesn't treat as error
            echo json_encode([
                'status' => 'success',
                'message' => 'Using browser print mode (network printer unavailable)',
                'mode' => 'browser',
                'qr_url' => $qrData,
                'fallback_reason' => 'Printer connection failed - ' . $printerError->getMessage(),
                'employee' => $data['employee'],
                'transaction' => $data['transaction']
            ]);
        }
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode([
            'status' => 'error',
            'message' => $e->getMessage()
        ]);
    }
} else {
    http_response_code(405);
    echo json_encode(['message' => 'Method not allowed']);
}
?>
