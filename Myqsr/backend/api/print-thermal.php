<?php
date_default_timezone_set('Asia/Kolkata');

header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

class ThermalPrinter {

    private $printerIP   = '192.168.0.105';
    private $printerPort = 9100;
    private $timeout     = 5;

    /* ===============================
       MAIN RECEIPT GENERATOR (50mm)
    =============================== */
    public function generateReceipt($employee, $transaction, $qrData) {

        $out = "";

        $mealCategory = $employee['meal_category'] ?? $transaction['meal_category'] ?? '';
        $time         = $employee['time']          ?? $transaction['time']          ?? '';
        $date         = $employee['date']          ?? $transaction['date']          ?? '';
        $amount       = $employee['amount']        ?? $transaction['amount']        ?? '';
        $balance      = $employee['balance']       ?? $transaction['balance']       ?? '';

        $line = str_repeat("-", 32);

        /* ---- RESET ---- */
        $out .= "\x1B\x40";
        $out .= "\x1D\x4C\x00\x00";   // No margin

        /* ---- HEADER ---- */
        $out .= "\x1B\x61\x01";       // Center
        $out .= "\x1B\x45\x01";       // Bold
        $out .= "CATALYST\n";
        $out .= "\x1B\x45\x00";
        $out .= "PARTNERING FOR\nSUSTAINABILITY\n";
        $out .= "$line\n";

        /* ---- MEAL ---- */
        $out .= "\x1B\x21\x20";       // Double height only (safer on 50mm)
        $out .= strtoupper($mealCategory) . "\n";
        $out .= "\x1B\x21\x00";
        $out .= "$line\n";

        /* ---- DETAILS (CENTER) ---- */
        $out .= "\x1B\x61\x01";       // Center
        $out .= "Employee: {$employee['emp_name']}\n";
        $out .= "Emp ID  : {$employee['emp_id']}\n";
        $out .= "Site    : {$employee['site']}\n";
        $out .= "Time    : {$time}\n";
        $out .= "Date    : {$date}\n";
        $out .= "$line\n";

        /* ---- AMOUNT ---- */
        $out .= "\x1B\x45\x01";
        $out .= "Amount: Rs. {$amount}\n";
        $out .= "\x1B\x45\x00";
        $out .= "$line\n";

        /* ---- BALANCE ---- */
        $out .= "\x1B\x45\x01";
        $out .= "AVAILABLE BALANCE\n";
        $out .= "Rs. {$balance}\n";
        $out .= "\x1B\x45\x00";
        $out .= "$line\n\n";

        /* ---- QR CODE ---- */
        $out .= $this->printQRCodeNative($qrData);

        /* ---- FOOTER ---- */
        $out .= "\x1B\x61\x01";
        $out .= "Scan QR for Details\n\n";
        $out .= "Thank you!\n\n";

        /* ---- CUT ---- */
        $out .= "\x1D\x56\x00";

        return $out;
    }

    /* ===============================
       QR CODE (50mm OPTIMIZED)
    =============================== */
    private function printQRCodeNative($data) {

        $qr  = "\x1B\x61\x01";

        // Model 2
        $qr .= "\x1D\x28\x6B\x04\x00\x31\x41\x32\x00";

        // Size = 4 (perfect for 50mm)
        $qr .= "\x1D\x28\x6B\x03\x00\x31\x43\x04";

        // Error correction = L
        $qr .= "\x1D\x28\x6B\x03\x00\x31\x45\x30";

        // Store data
        $len = strlen($data) + 3;
        $qr .= "\x1D\x28\x6B" . chr($len) . chr(0) . "\x31\x50\x30" . $data;

        // Print
        $qr .= "\x1D\x28\x6B\x03\x00\x31\x51\x30\n\n";

        return $qr;
    }

    /* ===============================
       SEND TO PRINTER
    =============================== */
    public function printReceipt($data) {

        $socket = fsockopen(
            $this->printerIP,
            $this->printerPort,
            $errno,
            $errstr,
            $this->timeout
        );

        if (!$socket) {
            throw new Exception("Printer connection failed: $errstr");
        }

        fwrite($socket, $data);
        fclose($socket);
    }
}

/* ===============================
   HANDLE REQUEST
=============================== */
if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    $payload = json_decode(file_get_contents("php://input"), true);

    if (!isset($payload['employee'], $payload['transaction'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid data']);
        exit;
    }

    $printer = new ThermalPrinter();

    $serverIP = getenv('QSR_SERVER_IP') ?: '192.168.1.28';
    $qrUrl = "http://{$serverIP}:8000/receipt.php?id=" . $payload['transaction']['id'];

    $receipt = $printer->generateReceipt(
        $payload['employee'],
        $payload['transaction'],
        $qrUrl
    );

    $printer->printReceipt($receipt);

    echo json_encode([
        'status'  => 'success',
        'message' => 'Printed on 50mm paper successfully'
    ]);
}
