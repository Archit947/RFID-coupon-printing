<?php
/**
 * Test Thermal Printer Connection
 * GET endpoint to test if printer is reachable
 */

require_once '../config/env_loader.php';

header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');

$printerIp = $_ENV['PRINTER_IP'] ?? getenv('PRINTER_IP') ?: '192.168.1.100';
$printerPort = (int)($_ENV['PRINTER_PORT'] ?? getenv('PRINTER_PORT') ?: 9100);

echo json_encode([
    'printer_ip' => $printerIp,
    'printer_port' => $printerPort,
    'test_connection' => testConnection($printerIp, $printerPort)
]);

function testConnection($ip, $port, $timeout = 3) {
    $fp = @fsockopen($ip, $port, $errno, $errstr, $timeout);
    if ($fp) {
        fclose($fp);
        return [
            'ok' => true,
            'message' => 'Printer is reachable'
        ];
    } else {
        return [
            'ok' => false,
            'message' => "Cannot connect to printer: $errstr ($errno)",
            'error_code' => $errno,
            'error_string' => $errstr
        ];
    }
}
?>
