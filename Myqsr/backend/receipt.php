<?php
/**
 * Receipt Display Page
 * Shows transaction details when QR is scanned
 */

date_default_timezone_set('Asia/Kolkata');

require_once __DIR__ . '/config/database.php';

$database = new Database();
$db = $database->getConnection();

$transactionId = $_GET['id'] ?? null;

$logoPath = realpath(__DIR__ . '/../Catalyst_Logo_Final_12-01-2023.jpg');
$logoBase64 = ($logoPath && file_exists($logoPath)) ? base64_encode(file_get_contents($logoPath)) : null;

if (!$transactionId) {
    http_response_code(400);
    echo "Transaction ID not provided";
    exit;
}

try {
    $query = "SELECT t.*, e.emp_name, e.emp_id, e.site_name, e.rfid_number
              FROM transactions t
              LEFT JOIN employees e ON t.employee_id = e.id
              WHERE t.id = :id";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':id', $transactionId);
    $stmt->execute();
    $transaction = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$transaction) {
        http_response_code(404);
        echo "Transaction not found";
        exit;
    }
} catch (Exception $e) {
    http_response_code(500);
    echo "Error: " . $e->getMessage();
    exit;
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Meal Receipt - CATALYST</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 20px;
        }
        
        .receipt-container {
            background: white;
            border-radius: 12px;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
            max-width: 500px;
            width: 100%;
            padding: 40px;
        }
        
        .receipt-header {
            text-align: center;
            margin-bottom: 30px;
        }
        
        .receipt-header h1 {
            color: #667eea;
            font-size: 24px;
            margin-bottom: 5px;
        }
        
        .receipt-header p {
            color: #888;
            font-size: 12px;
        }
        
        .divider {
            border-top: 2px dashed #ddd;
            margin: 20px 0;
        }
        
        .meal-badge {
            background: #667eea;
            color: white;
            padding: 12px;
            border-radius: 6px;
            text-align: center;
            font-size: 20px;
            font-weight: bold;
            margin-bottom: 20px;
        }
        
        .receipt-info {
            margin-bottom: 20px;
        }
        
        .info-row {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            border-bottom: 1px solid #f0f0f0;
        }
        
        .info-label {
            color: #555;
            font-weight: 500;
        }
        
        .info-value {
            color: #333;
            font-weight: 600;
        }
        
        .amount-section {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 6px;
            text-align: center;
            margin: 20px 0;
        }
        
        .amount-label {
            color: #666;
            font-size: 12px;
            margin-bottom: 5px;
        }
        
        .amount-value {
            font-size: 32px;
            color: #e74c3c;
            font-weight: bold;
        }
        
        .balance-section {
            background: #e8f5e9;
            padding: 20px;
            border-radius: 6px;
            text-align: center;
        }
        
        .balance-label {
            color: #2e7d32;
            font-size: 12px;
            margin-bottom: 5px;
        }
        
        .balance-value {
            font-size: 28px;
            color: #27ae60;
            font-weight: bold;
        }
        
        .status-badge {
            display: inline-block;
            background: #27ae60;
            color: white;
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 12px;
            margin-top: 20px;
        }
        
        .footer {
            text-align: center;
            color: #999;
            font-size: 11px;
            margin-top: 20px;
        }

        .logo {
            text-align: center;
            margin-bottom: 10px;
        }

        .logo img {
            max-height: 60px;
            width: auto;
        }

        @media print {
            body {
                background: white;
            }
            .receipt-container {
                box-shadow: none;
                max-width: 100%;
            }
        }
    </style>
</head>
<body>
    <div class="receipt-container">
        <div class="receipt-header">
            <div class="logo">
                <?php if ($logoBase64): ?>
                    <img src="data:image/jpeg;base64,<?php echo $logoBase64; ?>" alt="CATALYST" />
                <?php else: ?>
                    <h1>CATALYST</h1>
                <?php endif; ?>
            </div>
           
        </div>
        
        <div class="divider"></div>
        
        <div class="meal-badge">
            <?php echo htmlspecialchars($transaction['meal_category']); ?>
        </div>
        
        <div class="receipt-info">
            <div class="info-row">
                <span class="info-label">Employee</span>
                <span class="info-value"><?php echo htmlspecialchars($transaction['emp_name']); ?></span>
            </div>
            <div class="info-row">
                <span class="info-label">Employee ID</span>
                <span class="info-value"><?php echo htmlspecialchars($transaction['emp_id']); ?></span>
            </div>
            <div class="info-row">
                <span class="info-label">RFID</span>
                <span class="info-value"><?php echo htmlspecialchars($transaction['rfid_number']); ?></span>
            </div>
            <div class="info-row">
                <span class="info-label">Site</span>
                <span class="info-value"><?php echo htmlspecialchars($transaction['site_name']); ?></span>
            </div>
            <div class="info-row">
                <span class="info-label">Date</span>
                <span class="info-value"><?php echo htmlspecialchars($transaction['transaction_date']); ?></span>
            </div>
            <div class="info-row">
                <span class="info-label">Time</span>
                <span class="info-value"><?php echo htmlspecialchars($transaction['transaction_time']); ?></span>
            </div>
        </div>
        
        <div class="divider"></div>
        
        <div class="amount-section">
            <div class="amount-label">Amount Deducted</div>
            <div class="amount-value">Rs. <?php echo number_format($transaction['amount'], 2); ?></div>
        </div>
        
        <div class="balance-section">
            <div class="balance-label">Available Balance</div>
            <div class="balance-value">Rs. <?php echo number_format($transaction['new_balance'], 2); ?></div>
        </div>
        
        <div style="text-align: center;">
            <span class="status-badge">✓ Transaction Verified</span>
        </div>
        
        <div class="footer">
            <p>Transaction ID: <?php echo htmlspecialchars($transaction['id']); ?></p>
            <p>Generated on: <?php echo date('Y-m-d H:i:s'); ?></p>
        </div>
    </div>
</body>
</html>
?>
