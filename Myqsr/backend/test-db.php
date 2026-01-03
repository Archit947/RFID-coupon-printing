<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');

// Load environment variables
require_once __DIR__ . '/config/env_loader.php';

// Test database connection
try {
    $host = getenv('DB_HOST') ?: 'localhost';
    $db_name = getenv('DB_NAME') ?: 'qsr_system';
    $username = getenv('DB_USER') ?: 'root';
    $password = getenv('DB_PASSWORD') ?: '';
    
    $conn = new PDO(
        "mysql:host=" . $host . ";dbname=" . $db_name,
        $username,
        $password
    );
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    echo json_encode([
        'status' => 'success',
        'message' => 'Database connection successful!',
        'database' => $db_name,
        'host' => $host
    ]);
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Database connection failed: ' . $e->getMessage(),
        'database' => $db_name,
        'host' => $host
    ]);
}
?>
