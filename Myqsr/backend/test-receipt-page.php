<?php
/**
 * Test Receipt Page Access
 * Helps debug if receipt.php is accessible and displaying data
 */

date_default_timezone_set('Asia/Kolkata');

require_once __DIR__ . '/config/database.php';

echo "
<html>
<head>
    <meta charset='UTF-8'>
    <title>Receipt Test</title>
    <style>
        body { font-family: Arial; background: #f5f5f5; padding: 20px; }
        .container { background: white; max-width: 600px; margin: 0 auto; padding: 20px; border-radius: 8px; }
        .success { color: green; }
        .error { color: red; }
        pre { background: #f0f0f0; padding: 10px; border-radius: 4px; overflow-x: auto; }
        h2 { color: #333; }
    </style>
</head>
<body>
<div class='container'>
    <h1>Receipt Page Test</h1>
";

// Get latest transaction ID from database
try {
    $database = new Database();
    $db = $database->getConnection();
    
    $query = "SELECT id FROM transactions ORDER BY id DESC LIMIT 1";
    $stmt = $db->prepare($query);
    $stmt->execute();
    $transaction = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($transaction) {
        $latestId = $transaction['id'];
        echo "<div class='success'>";
        echo "<h2>✓ Database Connected</h2>";
        echo "<p>Latest Transaction ID: <strong>$latestId</strong></p>";
        echo "<p><a href='/receipt.php?id=$latestId' target='_blank'>Click here to view receipt page →</a></p>";
        echo "</div>";
        
        // Show all recent transactions
        $query = "SELECT t.id, t.transaction_date, t.transaction_time, e.emp_name, t.amount, t.new_balance
                  FROM transactions t
                  LEFT JOIN employees e ON t.employee_id = e.id
                  ORDER BY t.id DESC LIMIT 5";
        $stmt = $db->prepare($query);
        $stmt->execute();
        $results = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo "<h2>Recent Transactions:</h2>";
        echo "<pre>";
        foreach ($results as $row) {
            echo "ID: {$row['id']} | {$row['emp_name']} | Rs. {$row['amount']} | {$row['transaction_date']}\n";
            echo "  → /receipt.php?id={$row['id']}\n\n";
        }
        echo "</pre>";
        
    } else {
        echo "<div class='error'><h2>✗ No transactions found</h2>";
        echo "<p>Please scan an RFID card first to create a transaction.</p></div>";
    }
    
} catch (Exception $e) {
    echo "<div class='error'>";
    echo "<h2>✗ Database Error</h2>";
    echo "<p>" . htmlspecialchars($e->getMessage()) . "</p>";
    echo "</div>";
}

echo "
    <h2>Server Information:</h2>
    <pre>
Server IP: " . ($_SERVER['SERVER_ADDR'] ?? 'Unknown') . "
PHP Version: " . phpversion() . "
Base URL: http://" . ($_SERVER['SERVER_ADDR'] ?? 'localhost') . ":8000/
Receipt URL: http://" . ($_SERVER['SERVER_ADDR'] ?? 'localhost') . ":8000/receipt.php?id=<ID>
    </pre>
</div>
</body>
</html>
";
?>
