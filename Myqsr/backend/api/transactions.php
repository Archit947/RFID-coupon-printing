<?php
// Set timezone to India Standard Time
date_default_timezone_set('Asia/Kolkata');

header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

include_once '../config/database.php';

$database = new Database();
$db = $database->getConnection();

$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'GET':
        // Get transactions with filters
        $employeeId = $_GET['employee_id'] ?? null;
        $date = $_GET['date'] ?? null;
        $mealCategory = $_GET['meal_category'] ?? null;
        $limit = $_GET['limit'] ?? 100;
        
        $query = "SELECT t.*, e.site_name, e.shift 
                  FROM transactions t
                  LEFT JOIN employees e ON t.employee_id = e.id
                  WHERE 1=1";
        
        $params = [];
        
        if ($employeeId) {
            $query .= " AND t.employee_id = :employee_id";
            $params[':employee_id'] = $employeeId;
        }
        
        if ($date) {
            $query .= " AND t.transaction_date = :date";
            $params[':date'] = $date;
        }
        
        if ($mealCategory) {
            $query .= " AND t.meal_category = :meal_category";
            $params[':meal_category'] = $mealCategory;
        }
        
        $query .= " ORDER BY t.transaction_date DESC, t.transaction_time DESC LIMIT :limit";
        
        $stmt = $db->prepare($query);
        
        foreach ($params as $key => $value) {
            $stmt->bindValue($key, $value);
        }
        $stmt->bindValue(':limit', (int)$limit, PDO::PARAM_INT);
        
        $stmt->execute();
        $transactions = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo json_encode([
            'status' => 'success',
            'count' => count($transactions),
            'transactions' => $transactions
        ]);
        break;

    default:
        http_response_code(405);
        echo json_encode(['message' => 'Method not allowed']);
        break;
}
?>
