<?php
/**
 * Test QR code generation and printing without database dependency
 */
date_default_timezone_set('Asia/Kolkata');

header('Content-Type: application/json');

// Test data
$testData = [
    'test_id' => time(),
    'printer_ip' => '192.168.0.105',
    'printer_port' => 9100,
    'gd_available' => extension_loaded('gd'),
    'allow_url_fopen' => ini_get('allow_url_fopen'),
    'steps' => []
];

// Step 1: Test GD
$testData['steps'][] = [
    'step' => 'Check GD Extension',
    'success' => extension_loaded('gd'),
    'functions_available' => [
        'imagecreatefromstring' => function_exists('imagecreatefromstring'),
        'imagecreatetruecolor' => function_exists('imagecreatetruecolor'),
        'imagecopyresampled' => function_exists('imagecopyresampled'),
        'imagecolorat' => function_exists('imagecolorat'),
        'imagecolorallocate' => function_exists('imagecolorallocate'),
        'imagefill' => function_exists('imagefill'),
        'imagedestroy' => function_exists('imagedestroy'),
    ]
];

// Step 2: Test QR download
$qrUrl = "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=" . urlencode("http://localhost:8000/receipt.php?id=test");

$context = stream_context_create([
    'http' => ['timeout' => 10, 'ignore_errors' => true],
    'https' => ['timeout' => 10, 'ignore_errors' => true, 'verify_peer' => false]
]);

$qrImageData = @file_get_contents($qrUrl, false, $context);

$testData['steps'][] = [
    'step' => 'Download QR Image',
    'success' => $qrImageData && strlen($qrImageData) > 500,
    'downloaded_bytes' => strlen($qrImageData ?? ''),
    'first_bytes' => bin2hex(substr($qrImageData ?? '', 0, 16))
];

// Step 3: Test image creation
$imageCreated = false;
$imageDimensions = null;

if ($qrImageData && function_exists('imagecreatefromstring')) {
    $image = @imagecreatefromstring($qrImageData);
    if ($image) {
        $imageCreated = true;
        $imageDimensions = [
            'width' => imagesx($image),
            'height' => imagesy($image)
        ];
        imagedestroy($image);
    }
}

$testData['steps'][] = [
    'step' => 'Create GD Image from QR PNG',
    'success' => $imageCreated,
    'dimensions' => $imageDimensions
];

// Step 4: Test image resize
$resizeSuccess = false;
if ($imageCreated && function_exists('imagecreatetruecolor') && function_exists('imagecopyresampled')) {
    $image = @imagecreatefromstring($qrImageData);
    if ($image) {
        $resized = imagecreatetruecolor(384, 384);
        if ($resized) {
            $white = imagecolorallocate($resized, 255, 255, 255);
            imagefill($resized, 0, 0, $white);
            
            if (imagecopyresampled($resized, $image, 0, 0, 0, 0, 384, 384, 
                                  imagesx($image), imagesy($image))) {
                $resizeSuccess = true;
            }
            imagedestroy($resized);
        }
        imagedestroy($image);
    }
}

$testData['steps'][] = [
    'step' => 'Resize Image',
    'success' => $resizeSuccess
];

// Step 5: Test ESC/POS generation
$escPosSuccess = false;
$escPosBytes = 0;

if ($resizeSuccess && function_exists('imagecolorat')) {
    $image = @imagecreatefromstring($qrImageData);
    if ($image) {
        $resized = imagecreatetruecolor(384, 384);
        $white = imagecolorallocate($resized, 255, 255, 255);
        imagefill($resized, 0, 0, $white);
        imagecopyresampled($resized, $image, 0, 0, 0, 0, 384, 384, 
                          imagesx($image), imagesy($image));
        
        $width = 384;
        $height = 384;
        $output = '';
        
        $bytesPerLine = ceil($width / 8);
        
        for ($y = 0; $y < $height; $y += 8) {
            $output .= "\x1B\x2A\x00";
            $output .= chr($bytesPerLine & 0xFF);
            $output .= chr(($bytesPerLine >> 8) & 0xFF);
            
            for ($x = 0; $x < $width; $x++) {
                $byte = 0;
                for ($bit = 0; $bit < 8; $bit++) {
                    $pixelY = $y + $bit;
                    if ($pixelY >= $height) break;
                    
                    $pixelColor = imagecolorat($resized, $x, $pixelY);
                    $r = ($pixelColor >> 16) & 0xFF;
                    $g = ($pixelColor >> 8) & 0xFF;
                    $b = $pixelColor & 0xFF;
                    $gray = (int)(0.299 * $r + 0.587 * $g + 0.114 * $b);
                    
                    if ($gray < 128) {
                        $byte |= (128 >> $bit);
                    }
                }
                $output .= chr($byte);
            }
            $output .= "\n";
        }
        
        $escPosSuccess = strlen($output) > 1000;
        $escPosBytes = strlen($output);
        
        imagedestroy($resized);
        imagedestroy($image);
    }
}

$testData['steps'][] = [
    'step' => 'Generate ESC/POS Image Data',
    'success' => $escPosSuccess,
    'bytes_generated' => $escPosBytes
];

// Step 6: Test printer connection
$printerConnected = false;
$printerError = '';

$sock = @fsockopen('192.168.0.105', 9100, $errno, $errstr, 5);
if ($sock) {
    $printerConnected = true;
    fclose($sock);
} else {
    $printerError = "Connection failed: $errstr (Error $errno)";
}

$testData['steps'][] = [
    'step' => 'Connect to Printer',
    'success' => $printerConnected,
    'error' => $printerError
];

// Summary
$testData['summary'] = [
    'all_steps_passed' => array_reduce($testData['steps'], function($carry, $step) {
        return $carry && $step['success'];
    }, true),
    'recommendation' => $testData['all_steps_passed'] 
        ? 'System ready - QR should print. If not printing, check printer power/paper.'
        : 'Issues found - see steps above for details'
];

echo json_encode($testData, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
?>
