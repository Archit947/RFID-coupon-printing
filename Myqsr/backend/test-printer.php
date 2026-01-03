<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

require_once 'config/database.php';
require_once 'receipt-printer.php';

echo "Testing ReceiptPrinter initialization...\n";

try {
    $printer = new ReceiptPrinter();
    $info = $printer->getPrinterInfo();
    echo "Printer Info:\n";
    echo json_encode($info, JSON_PRETTY_PRINT) . "\n";
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
?>
