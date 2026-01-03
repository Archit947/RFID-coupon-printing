import { useState, useEffect } from 'react';
import './AdminDashboard.css';
import catalystLogo from '../assets/catalyst-logo.svg';

const API_BASE_URL = 'http://localhost:8000/api';

function AdminDashboard() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ show: false, message: '', type: '' });
  const [showEditModal, setShowEditModal] = useState(false);
  const [activeSection, setActiveSection] = useState('employees');
  
  // Wallet Recharge States
  const [searchQuery, setSearchQuery] = useState('');
  const [searchedEmployee, setSearchedEmployee] = useState(null);
  const [rechargeAmount, setRechargeAmount] = useState('');
  const [bulkRechargeAmount, setBulkRechargeAmount] = useState('');
  
  // RFID Scan States
  const [rfidInput, setRfidInput] = useState('');
  const [scanLoading, setScanLoading] = useState(false);
  const [lastTransaction, setLastTransaction] = useState(null);
  const [currentMealInfo, setCurrentMealInfo] = useState(null);
  
  // Transaction History States
  const [transactions, setTransactions] = useState([]);
  const [transactionFilter, setTransactionFilter] = useState({
    date: new Date().toISOString().split('T')[0],
    mealCategory: ''
  });
  
  const [formData, setFormData] = useState({
    rfid_number: '',
    emp_id: '',
    emp_name: '',
    site_name: '',
    shift: '',
    wallet_amount: '0.00'
  });

  const [editData, setEditData] = useState({
    id: '',
    rfid_number: '',
    emp_id: '',
    emp_name: '',
    site_name: '',
    shift: '',
    wallet_amount: '0.00'
  });

  useEffect(() => {
    loadEmployees();
    loadCurrentMealInfo();
    if (activeSection === 'transactions') {
      loadTransactions();
    }
  }, [activeSection]);
  
  useEffect(() => {
    if (activeSection === 'transactions') {
      loadTransactions();
    }
  }, [transactionFilter]);

  const loadEmployees = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/employees.php`);
      const data = await response.json();
      setEmployees(Array.isArray(data) ? data : []);
      setLoading(false);
    } catch (error) {
      console.error('Error loading employees:', error);
      showAlert('Error loading employees', 'error');
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setEditData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const response = await fetch(`${API_BASE_URL}/employees.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (response.ok) {
        showAlert('Employee added successfully!', 'success');
        resetForm();
        loadEmployees();
      } else {
        showAlert(result.message || 'Error adding employee', 'error');
      }
    } catch (error) {
      console.error('Error creating employee:', error);
      showAlert('Error adding employee', 'error');
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const response = await fetch(`${API_BASE_URL}/employees.php`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(editData)
      });

      const result = await response.json();

      if (response.ok) {
        showAlert('Employee updated successfully!', 'success');
        setShowEditModal(false);
        loadEmployees();
      } else {
        showAlert(result.message || 'Error updating employee', 'error');
      }
    } catch (error) {
      console.error('Error updating employee:', error);
      showAlert('Error updating employee', 'error');
    }
  };

  const editEmployee = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/employees.php?id=${id}`);
      const employee = await response.json();

      if (response.ok) {
        setEditData({
          id: employee.id,
          rfid_number: employee.rfid_number,
          emp_id: employee.emp_id,
          emp_name: employee.emp_name,
          site_name: employee.site_name,
          shift: employee.shift,
          wallet_amount: employee.wallet_amount || '0.00'
        });
        setShowEditModal(true);
      } else {
        showAlert('Error loading employee data', 'error');
      }
    } catch (error) {
      console.error('Error loading employee:', error);
      showAlert('Error loading employee data', 'error');
    }
  };

  const deleteEmployee = async (id) => {
    if (!window.confirm('Are you sure you want to delete this employee?')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/employees.php`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id: id })
      });

      const result = await response.json();

      if (response.ok) {
        showAlert('Employee deleted successfully!', 'success');
        loadEmployees();
      } else {
        showAlert(result.message || 'Error deleting employee', 'error');
      }
    } catch (error) {
      console.error('Error deleting employee:', error);
      showAlert('Error deleting employee', 'error');
    }
  };

  const resetForm = () => {
    setFormData({
      rfid_number: '',
      emp_id: '',
      emp_name: '',
      site_name: '',
      shift: '',
      wallet_amount: '0.00'
    });
  };

  const showAlert = (message, type) => {
    setAlert({ show: true, message, type });
    setTimeout(() => {
      setAlert({ show: false, message: '', type: '' });
    }, 5000);
  };

  // Search Employee by RFID or Employee ID
  const searchEmployee = async () => {
    if (!searchQuery.trim()) {
      showAlert('Please enter RFID or Employee ID', 'error');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/wallet-recharge.php?search=${encodeURIComponent(searchQuery)}`);
      const data = await response.json();

      if (response.ok) {
        setSearchedEmployee(data);
        setRechargeAmount('');
        showAlert('Employee found!', 'success');
      } else {
        setSearchedEmployee(null);
        showAlert(data.message || 'Employee not found', 'error');
      }
    } catch (error) {
      console.error('Error searching employee:', error);
      showAlert('Error searching employee', 'error');
    }
  };

  // Recharge Individual Employee
  const rechargeIndividualWallet = async () => {
    if (!searchedEmployee) {
      showAlert('Please search for an employee first', 'error');
      return;
    }

    if (!rechargeAmount || parseFloat(rechargeAmount) <= 0) {
      showAlert('Please enter a valid amount', 'error');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/wallet-recharge.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          employee_id: searchedEmployee.id,
          amount: parseFloat(rechargeAmount)
        })
      });

      const result = await response.json();

      if (response.ok) {
        showAlert(`₹${rechargeAmount} added to ${searchedEmployee.emp_name}'s wallet!`, 'success');
        setSearchedEmployee(result.employee);
        setRechargeAmount('');
        loadEmployees(); // Refresh employee list
      } else {
        showAlert(result.message || 'Error recharging wallet', 'error');
      }
    } catch (error) {
      console.error('Error recharging wallet:', error);
      showAlert('Error recharging wallet', 'error');
    }
  };

  // Bulk Recharge All Employees
  const bulkRechargeWallets = async () => {
    if (!bulkRechargeAmount || parseFloat(bulkRechargeAmount) <= 0) {
      showAlert('Please enter a valid amount for bulk recharge', 'error');
      return;
    }

    if (!window.confirm(`Are you sure you want to add ₹${bulkRechargeAmount} to ALL employees' wallets?`)) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/wallet-recharge.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          bulk_recharge: true,
          amount: parseFloat(bulkRechargeAmount)
        })
      });

      const result = await response.json();

      if (response.ok) {
        showAlert(`₹${bulkRechargeAmount} added to ${result.employees_recharged} employees!`, 'success');
        setBulkRechargeAmount('');
        loadEmployees(); // Refresh employee list
      } else {
        showAlert(result.message || 'Error performing bulk recharge', 'error');
      }
    } catch (error) {
      console.error('Error performing bulk recharge:', error);
      showAlert('Error performing bulk recharge', 'error');
    }
  };
  
 
  
  // RFID Scan for Meal Deduction
  const loadCurrentMealInfo = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/rfid-scan.php`);
      const data = await response.json();
      setCurrentMealInfo(data.meal_info);
    } catch (error) {
      console.error('Error loading meal info:', error);
    }
  };
  
  const handleRfidScan = async (e) => {
    e.preventDefault();
    
    if (!rfidInput.trim()) {
      showAlert('Please enter RFID number', 'error');
      return;
    }
    
    // Store the RFID and clear immediately
    const scannedRfid = rfidInput.trim();
    setRfidInput('');
    setScanLoading(true);
    
    try {
      const response = await fetch(`${API_BASE_URL}/rfid-scan.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          rfid_number: scannedRfid
        })
      });
      
      const result = await response.json();
      
      if (response.ok) {
        setLastTransaction(result.transaction);
        showAlert(`✅ ${result.transaction.meal_category} - ₹${result.transaction.amount_deducted} deducted from ${result.employee.name}'s wallet`, 'success');
        
        loadEmployees();
        
        // Send to thermal printer (network)
        setTimeout(() => {
          printToThermalPrinter(result.employee, result.transaction);
        }, 500);
        
        // Refocus the input field after a short delay
        setTimeout(() => {
          const rfidInputElement = document.getElementById('rfidInput');
          if (rfidInputElement) {
            rfidInputElement.focus();
            rfidInputElement.select();
          }
        }, 100);
      } else {
        showAlert(result.message || 'Transaction failed', 'error');
        setLastTransaction(null);
        // Refocus on error too
        setTimeout(() => {
          const rfidInputElement = document.getElementById('rfidInput');
          if (rfidInputElement) {
            rfidInputElement.focus();
            rfidInputElement.select();
          }
        }, 100);
      }
    } catch (error) {
      console.error('Error scanning RFID:', error);
      showAlert('Error processing scan', 'error');
    } finally {
      setScanLoading(false);
    }
  };
  
 const printToThermalPrinter = async (employee, transaction) => {
    try {
      const response = await fetch(`${API_BASE_URL}/print-thermal.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          employee: {
            emp_name: employee.name,
            emp_id: employee.emp_id,
            site: employee.site,
            meal_category: transaction.meal_category,
            amount: transaction.amount_deducted,
            balance: transaction.new_balance,
            time: transaction.time,
            date: transaction.date
          },
          transaction: {
            id: transaction.id
          }
        })
      });

      const result = await response.json();
      
      if (response.ok || result.status === 'success') {
        // Check if we're using network printer or fallback to browser
        if (result.mode === 'browser') {
          showAlert('⚠️ Network printer unavailable - using browser print', 'warning');
          // Fallback to browser-based printing
          printCouponBrowser(employee, transaction);
        } else if (result.mode === 'network') {
          showAlert('✅ Sent to thermal printer', 'success');
          // Clear transaction after successful network print
          setTimeout(() => {
            setLastTransaction(null);
          }, 2000);
        } else {
          showAlert('✅ Receipt generated', 'success');
          // Clear transaction
          setTimeout(() => {
            setLastTransaction(null);
          }, 2000);
        }
      } else {
        console.error('Printer error:', result.message);
        showAlert(`⚠️ ${result.message}`, 'warning');
      }
    } catch (error) {
      console.error('Error sending to printer:', error);
      showAlert('⚠️ Switching to browser print mode', 'warning');
      // Fallback to browser printing on any error
      printCouponBrowser(employee, transaction);
    }
  };

 const printCouponBrowser = (employee, transaction) => {
  const printWindow = window.open('', '_blank', 'width=350,height=950');
  
  // Generate QR code URL pointing to receipt page with transaction ID
  const receiptUrl = `http://localhost:8000/receipt.php?id=${transaction.id}`;

  const couponHTML = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Meal Coupon</title>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/qrcode.js/1.5.3/qrcode.min.js"><\/script>

  <style>
    * { 
      margin: 0; 
      padding: 0;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    @page {
      size: 58mm auto;
      margin: 0;
      padding: 0;
    }

    html, body {
      width: 58mm;
      margin: 0;
      padding: 3px;
      background: #fff !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    body {
      font-family: 'Courier New', monospace;
      font-size: 11px;
      line-height: 1.3;
    }

    .header {
      text-align: center;
      font-weight: bold;
      font-size: 12px;
      margin-bottom: 2px;
    }

    .subheader {
      text-align: center;
      font-size: 8px;
      margin-bottom: 3px;
    }

    .meal {
      font-size: 16px;
      font-weight: bold;
      text-align: center;
      margin: 4px 0;
      padding: 3px;
      border: 1px solid #000;
    }

    .divider {
      text-align: center;
      margin: 3px 0;
      font-size: 10px;
      letter-spacing: 2px;
    }

    .field-row {
      font-size: 10px;
      margin: 4px 0;
      padding: 0 2px;
    }

    .field-label {
      font-weight: bold;
      display: inline-block;
      width: 40%;
    }

    .field-value {
      display: inline-block;
      width: 58%;
      text-align: right;
    }

    .amount-box {
      text-align: center;
      font-size: 12px;
      font-weight: bold;
      margin: 4px 0;
      padding: 3px;
    }

    .balance-box {
      text-align: center;
      font-size: 11px;
      font-weight: bold;
      margin: 4px 0;
      padding: 3px;
    }
    
    .qr-container {
      text-align: center;
      margin: 5px 0;
      padding: 2px;
      background: #fff !important;
    }
    
    .qr-container canvas {
      display: block;
      margin: 0 auto;
      background: #fff !important;
      border: 1px solid #000;
      width: 50mm !important;
      height: 50mm !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    
    .thank-you {
      text-align: center;
      font-size: 11px;
      font-weight: bold;
      margin: 3px 0;
    }

    @media print {
      * {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
        color-adjust: exact !important;
      }
      
      body {
        margin: 0 !important;
        padding: 3px !important;
        background: #fff !important;
      }
      
      .qr-container canvas {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
        color-adjust: exact !important;
        width: 50mm !important;
        height: 50mm !important;
        background: #fff !important;
        border: 1px solid #000 !important;
      }
    }
  </style>
</head>

<body>

  <div>&nbsp;</div>

  <div class="header">CATALYST</div>
  <div class="subheader">PARTNERING FOR SUSTAINABILITY</div>

  <div class="divider">- - - - - - - - - - - - - - - - - - - -</div>

  <div class="meal">${transaction.meal_category}</div>

  <div class="divider">- - - - - - - - - - - - - - - - - - - -</div>

  <div class="field-row">
    <span class="field-label">Employee:</span><span class="field-value">${employee.name}</span>
  </div>

  <div class="field-row">
    <span class="field-label">Emp ID:</span><span class="field-value">${employee.emp_id}</span>
  </div>

  <div class="field-row">
    <span class="field-label">Site:</span><span class="field-value">${employee.site}</span>
  </div>

  <div class="field-row">
    <span class="field-label">Time:</span><span class="field-value">${transaction.time}</span>
  </div>

  <div class="field-row">
    <span class="field-label">Date:</span><span class="field-value">${transaction.date}</span>
  </div>

  <div class="divider">- - - - - - - - - - - - - - - - - - - -</div>

  <div class="amount-box">Amount: Rs. ${transaction.amount_deducted}</div>

  <div class="divider">- - - - - - - - - - - - - - - - - - - -</div>

  <div class="balance-box">
    AVAILABLE BALANCE<br>
    Rs. ${transaction.new_balance}
  </div>

  <div class="divider">- - - - - - - - - - - - - - - - - - - -</div>

  <div class="qr-container" id="qrContainer"></div>

  <div class="thank-you">Thank you for ordering!</div>

  <div class="divider">- - - - - - - - - - - - - - - - - - - -</div>

  <script>
    window.onload = function() {
      try {
        const qrContainer = document.getElementById('qrContainer');
        const canvas = document.createElement('canvas');
        canvas.width = 200;
        canvas.height = 200;
        
        // Generate QR code on canvas
        new QRCode({
          content: '${receiptUrl}',
          canvas: canvas,
          width: 200,
          height: 200,
          colorLight: '#ffffff',
          colorDark: '#000000',
          correctLevel: 'H'
        });
        
        qrContainer.appendChild(canvas);
        
        // Print after QR is rendered
        setTimeout(() => {
          window.print();
          setTimeout(() => window.close(), 500);
        }, 800);
      } catch(e) {
        console.error('QR generation error:', e);
        // Still print even if QR fails
        setTimeout(() => {
          window.print();
          setTimeout(() => window.close(), 500);
        }, 2000);
      }
    };
  </script>

</body>
</html>
`;

  printWindow.document.open();
  printWindow.document.write(couponHTML);
  printWindow.document.close();
  
  // Clear transaction after printing
  setTimeout(() => {
    setLastTransaction(null);
  }, 6000);
};

 const printCoupon = (employee, transaction) => {
  const printWindow = window.open('', '_blank', 'width=350,height=950');
  
  // Generate QR code URL pointing to receipt page with transaction ID
  const receiptUrl = `http://localhost:8000/receipt.php?id=${transaction.id}`;

  const couponHTML = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Meal Coupon</title>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/qrcode.js/1.5.3/qrcode.min.js"><\/script>

  <style>
    * { 
      margin: 0; 
      padding: 0;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    @page {
      size: 58mm auto;
      margin: 0;
      padding: 0;
    }

    html, body {
      width: 58mm;
      margin: 0;
      padding: 3px;
      background: #fff !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    body {
      font-family: 'Courier New', monospace;
      font-size: 11px;
      line-height: 1.3;
    }

    .center { text-align: center; }
    .bold { font-weight: bold; }

    .divider {
      text-align: center;
      margin: 3px 0;
      color: #000;
    }

    .header {
      text-align: center;
      font-weight: bold;
      font-size: 12px;
      margin-bottom: 2px;
    }

    .subheader {
      text-align: center;
      font-size: 8px;
      margin-bottom: 3px;
    }

    .meal {
      font-size: 16px;
      font-weight: bold;
      text-align: center;
      margin: 4px 0;
      padding: 3px;
      border: 1px solid #000;
    }

    .field-row {
      font-size: 10px;
      margin: 4px 0;
      padding: 0 2px;
      display: block;
    }

    .field-label {
      font-weight: bold;
      display: inline-block;
      width: 40%;
      vertical-align: top;
    }

    .field-value {
      display: inline-block;
      width: 55%;
      text-align: right;
      word-break: break-word;
    }

    .amount-box {
      text-align: center;
      font-size: 12px;
      font-weight: bold;
      margin: 4px 0;
      padding: 3px;
    }

    .balance-box {
      text-align: center;
      font-size: 11px;
      font-weight: bold;
      margin: 4px 0;
      padding: 3px;
    }
    
    .qr-section {
      text-align: center;
      margin: 5px 0;
      padding: 2px;
      background: #fff;
    }
    
    .qr-section canvas {
      display: block;
      margin: 0 auto;
      background: #fff !important;
      border: 1px solid #000;
      width: 50mm !important;
      height: 50mm !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    
    .thank-you {
      text-align: center;
      font-size: 11px;
      font-weight: bold;
      margin: 3px 0;
      color: #000;
    }

    @media print {
      * {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
        color-adjust: exact !important;
      }
      
      body {
        margin: 0 !important;
        padding: 3px !important;
        background: #fff !important;
      }
      
      .qr-section {
        background: #fff !important;
      }
      
      .qr-section canvas {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
        color-adjust: exact !important;
        width: 50mm !important;
        height: 50mm !important;
        background: #fff !important;
        border: 1px solid #000 !important;
      }
    }
  </style>
</head>

<body>

  <div>&nbsp;</div>

  <div class="header">CATALYST</div>
  <div class="subheader">PARTNERING FOR SUSTAINABILITY</div>

  <div class="divider">- - - - - - - - - - - - - - - - - - - - - - - -</div>

  <div class="meal">${transaction.meal_category}</div>

  <div class="divider">- - - - - - - - - - - - - - - - - - - - - - - -</div>

  <div class="field-row">
    <span class="field-label">Employee:</span><span class="field-value">${employee.name}</span>
  </div>

  <div class="field-row">
    <span class="field-label">Emp ID:</span><span class="field-value">${employee.emp_id}</span>
  </div>

  <div class="field-row">
    <span class="field-label">Site:</span><span class="field-value">${employee.site}</span>
  </div>

  <div class="field-row">
    <span class="field-label">Time:</span><span class="field-value">${transaction.time}</span>
  </div>

  <div class="field-row">
    <span class="field-label">Date:</span><span class="field-value">${transaction.date}</span>
  </div>

  <div class="divider">- - - - - - - - - - - - - - - - - - - - - - - -</div>

  <div class="amount-box">Amount: Rs. ${transaction.amount_deducted}</div>

  <div class="divider">- - - - - - - - - - - - - - - - - - - - - - - -</div>

  <div class="balance-box">
    AVAILABLE BALANCE<br>
    Rs. ${transaction.new_balance}
  </div>

  <div class="divider">- - - - - - - - - - - - - - - - - - - - - - - -</div>

  <div class="qr-section" id="qrContainer"></div>

  <div class="thank-you">Thank you for ordering!</div>

  <div class="divider">- - - - - - - - - - - - - - - - - - - - - - - -</div>

  <script>
    window.onload = function() {
      try {
        const qrContainer = document.getElementById('qrContainer');
        const canvas = document.createElement('canvas');
        canvas.width = 200;
        canvas.height = 200;
        
        // Generate QR code on canvas
        new QRCode({
          content: '${receiptUrl}',
          canvas: canvas,
          width: 200,
          height: 200,
          colorLight: '#ffffff',
          colorDark: '#000000',
          correctLevel: 'H'
        });
        
        qrContainer.appendChild(canvas);
        
        // Print after QR is rendered
        setTimeout(() => {
          window.print();
          setTimeout(() => window.close(), 500);
        }, 800);
      } catch(e) {
        console.error('QR generation error:', e);
        // Still print even if QR fails
        setTimeout(() => {
          window.print();
          setTimeout(() => window.close(), 500);
        }, 2000);
      }
    };
  </script>

</body>
</html>
`;

  printWindow.document.open();
  printWindow.document.write(couponHTML);
  printWindow.document.close();
  
  // Clear transaction after printing
  setTimeout(() => {
    setLastTransaction(null);
  }, 6000);
};

  
  // Load Transactions
  const loadTransactions = async () => {
    try {
      setLoading(true);
      let url = `${API_BASE_URL}/transactions.php?limit=100`;
      
      if (transactionFilter.date) {
        url += `&date=${transactionFilter.date}`;
      }
      if (transactionFilter.mealCategory) {
        url += `&meal_category=${transactionFilter.mealCategory}`;
      }
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (response.ok) {
        setTransactions(data.transactions || []);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error loading transactions:', error);
      showAlert('Error loading transactions', 'error');
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-header">QSR Admin</div>
        <div 
          className={`menu-item ${activeSection === 'employees' ? 'active' : ''}`}
          onClick={() => setActiveSection('employees')}
        >
          👥 Employees
        </div>
        <div 
          className={`menu-item ${activeSection === 'wallet' ? 'active' : ''}`}
          onClick={() => setActiveSection('wallet')}
        >
          💰 Wallet Recharge
        </div>
        <div 
          className={`menu-item ${activeSection === 'scan' ? 'active' : ''}`}
          onClick={() => setActiveSection('scan')}
        >
          📱 RFID Scan
        </div>
        <div 
          className={`menu-item ${activeSection === 'transactions' ? 'active' : ''}`}
          onClick={() => setActiveSection('transactions')}
        >
          📋 Transaction History
        </div>
        <div 
          className={`menu-item ${activeSection === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveSection('dashboard')}
        >
          📊 Dashboard
        </div>
        <div 
          className={`menu-item ${activeSection === 'reports' ? 'active' : ''}`}
          onClick={() => setActiveSection('reports')}
        >
          📈 Reports
        </div>
        <div className="menu-item" onClick={() => alert('Logout')}>
          🚪 Logout
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <div className="content-header">
          <h1>
            {activeSection === 'employees' ? 'Employee Management' : 
             activeSection === 'wallet' ? 'Wallet Recharge' :
             activeSection === 'scan' ? 'RFID Meal Scan' :
             activeSection === 'transactions' ? 'Transaction History' :
             'Dashboard'}
          </h1>
        </div>

        <div className="content-body">
          {/* Alert Messages */}
          {alert.show && (
            <div className={`alert alert-${alert.type}`}>
              {alert.message}
            </div>
          )}

          {/* RFID Scan Section */}
          {activeSection === 'scan' && (
            <>
              {/* Current Meal Time Info */}
              {currentMealInfo && (
                <div style={{
                  padding: '20px',
                  background: currentMealInfo.category ? '#d4edda' : '#fff3cd',
                  border: `2px solid ${currentMealInfo.category ? '#28a745' : '#ffc107'}`,
                  borderRadius: '10px',
                  marginBottom: '25px'
                }}>
                  <h3 style={{ marginBottom: '10px', color: '#2c3e50' }}>Current Meal Slot</h3>
                  {currentMealInfo.category ? (
                    <>
                      <p style={{ fontSize: '24px', fontWeight: 'bold', margin: '10px 0', color: '#27ae60' }}>
                        {currentMealInfo.category} - ₹{currentMealInfo.amount}
                      </p>
                      <p style={{ fontSize: '14px', color: '#666' }}>Time Slot: {currentMealInfo.time_slot}</p>
                    </>
                  ) : (
                    <>
                      <p style={{ fontSize: '18px', fontWeight: 'bold', margin: '10px 0', color: '#f39c12' }}>
                        Outside Meal Hours
                      </p>
                      <p style={{ fontSize: '14px', color: '#666' }}>No meal deductions at this time</p>
                      <div style={{ marginTop: '15px', fontSize: '13px', color: '#666' }}>
                        <strong>Meal Timings:</strong>
                        <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
                          <li>Breakfast: 9:00 AM - 12:00 PM (₹20)</li>
                          <li>Mid-Meal: 12:00 PM - 1:00 PM (₹30)</li>
                          <li>Lunch: 1:00 PM - 3:00 PM (₹50)</li>
                          <li>Dinner: 7:00 PM - 9:00 PM (₹50)</li>
                        </ul>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* RFID Scan Form */}
              <div className="form-section">
                <h2>📱 Scan RFID Card for Meal</h2>
                <p style={{ color: '#666', marginBottom: '15px' }}>Scan employee RFID to deduct meal amount</p>
                
                <form onSubmit={handleRfidScan}>
                  <div className="form-grid" style={{ gridTemplateColumns: '1fr auto' }}>
                    <div className="form-group">
                      <label htmlFor="rfidInput">RFID Number *</label>
                      <input
                        type="text"
                        id="rfidInput"
                        value={rfidInput}
                        onChange={(e) => setRfidInput(e.target.value)}
                        placeholder="Scan or enter RFID number"
                        autoFocus
                        disabled={scanLoading}
                      />
                    </div>
                    <div className="form-group" style={{ alignSelf: 'flex-end' }}>
                      <button 
                        type="submit"
                        className="btn btn-success" 
                        disabled={scanLoading}
                        style={{ padding: '12px 40px' }}
                      >
                        {scanLoading ? 'Processing...' : 'Scan & Deduct'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>

              {/* Last Transaction Result */}
              {lastTransaction && (
                <div style={{
                  padding: '20px',
                  background: '#f8f9fa',
                  border: '2px solid #e9ecef',
                  borderRadius: '10px',
                  marginTop: '25px'
                }}>
                  <h3 style={{ marginBottom: '15px', color: '#2c3e50' }}>✅ Transaction Successful</h3>
                  <div className="form-grid">
                    <div>
                      <strong>Meal Category:</strong>
                      <p style={{ fontSize: '18px', margin: '5px 0', color: '#27ae60' }}>{lastTransaction.meal_category}</p>
                    </div>
                    <div>
                      <strong>Amount Deducted:</strong>
                      <p style={{ fontSize: '18px', margin: '5px 0', color: '#e74c3c' }}>₹{lastTransaction.amount_deducted}</p>
                    </div>
                    <div>
                      <strong>Previous Balance:</strong>
                      <p style={{ fontSize: '16px', margin: '5px 0' }}>₹{lastTransaction.previous_balance}</p>
                    </div>
                    <div>
                      <strong>New Balance:</strong>
                      <p style={{ fontSize: '18px', margin: '5px 0', color: '#27ae60', fontWeight: 'bold' }}>₹{lastTransaction.new_balance}</p>
                    </div>
                    <div>
                      <strong>Time:</strong>
                      <p style={{ fontSize: '16px', margin: '5px 0' }}>{lastTransaction.time}</p>
                    </div>
                    <div>
                      <strong>Date:</strong>
                      <p style={{ fontSize: '16px', margin: '5px 0' }}>{lastTransaction.date}</p>
                    </div>
                  </div>
                  
                  {/* QR Code Display */}
                  <div style={{
                    marginTop: '20px',
                    padding: '15px',
                    background: '#fff',
                    border: '2px solid #e9ecef',
                    borderRadius: '8px',
                    textAlign: 'center'
                  }}>
                    <p style={{ fontSize: '12px', color: '#666', marginBottom: '10px' }}>📱 Order Details QR Code:</p>
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(`http://localhost:8000/receipt.php?id=${lastTransaction.id}`)}`}
                      alt="Order QR Code"
                      style={{ width: '150px', height: '150px', border: '2px solid #667eea', padding: '5px', borderRadius: '5px' }}
                    />
                    <p style={{ fontSize: '11px', color: '#999', marginTop: '8px' }}>Scan to view order details</p>
                  </div>
                  
                  <button
                    className="btn btn-primary"
                    onClick={() => printCoupon({ 
                      name: employees.find(e => e.id === lastTransaction.employee_id)?.emp_name || 'Employee',
                      emp_id: employees.find(e => e.id === lastTransaction.employee_id)?.emp_id || '',
                      site: employees.find(e => e.id === lastTransaction.employee_id)?.site_name || ''
                    }, lastTransaction)}
                    style={{ marginTop: '15px', padding: '10px 20px' }}
                  >
                    🖨️ Print Receipt
                  </button>
                </div>
              )}
            </>
          )}

          {/* Wallet Recharge Section */}
          {activeSection === 'wallet' && (
            <>
              {/* Bulk Recharge Section */}
              <div className="form-section">
                <h2>💰 Bulk Recharge - All Employees</h2>
                <p style={{ color: '#666', marginBottom: '15px' }}>Add wallet amount to ALL employees at once</p>
                <div className="form-grid" style={{ gridTemplateColumns: '1fr auto' }}>
                  <div className="form-group">
                    <label htmlFor="bulkAmount">Amount to Add (₹) *</label>
                    <input
                      type="number"
                      id="bulkAmount"
                      value={bulkRechargeAmount}
                      onChange={(e) => setBulkRechargeAmount(e.target.value)}
                      placeholder="Enter amount for all employees"
                      step="0.01"
                      min="0"
                    />
                  </div>
                  <div className="form-group" style={{ alignSelf: 'flex-end' }}>
                    <button 
                      className="btn btn-success" 
                      onClick={bulkRechargeWallets}
                      style={{ padding: '12px 30px' }}
                    >
                      Recharge All Employees
                    </button>
                  </div>
                </div>
              </div>

              {/* Individual Recharge Section */}
              <div className="form-section">
                <h2>🔍 Search & Recharge Individual Employee</h2>
                <p style={{ color: '#666', marginBottom: '15px' }}>Search by RFID Number or Employee ID</p>
                
                {/* Search Box */}
                <div className="form-grid" style={{ gridTemplateColumns: '1fr auto' }}>
                  <div className="form-group">
                    <label htmlFor="searchQuery">RFID Number or Employee ID *</label>
                    <input
                      type="text"
                      id="searchQuery"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Enter RFID or Employee ID"
                      onKeyPress={(e) => e.key === 'Enter' && searchEmployee()}
                    />
                  </div>
                  <div className="form-group" style={{ alignSelf: 'flex-end' }}>
                    <button 
                      className="btn btn-primary" 
                      onClick={searchEmployee}
                      style={{ padding: '12px 30px' }}
                    >
                      Search Employee
                    </button>
                  </div>
                </div>

                {/* Employee Details & Recharge */}
                {searchedEmployee && (
                  <div style={{ 
                    marginTop: '30px', 
                    padding: '20px', 
                    background: '#f8f9fa', 
                    borderRadius: '10px',
                    border: '2px solid #e9ecef'
                  }}>
                    <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>Employee Details</h3>
                    <div className="form-grid" style={{ marginBottom: '20px' }}>
                      <div>
                        <strong>RFID Number:</strong>
                        <p style={{ fontSize: '16px', margin: '5px 0' }}>{searchedEmployee.rfid_number}</p>
                      </div>
                      <div>
                        <strong>Employee ID:</strong>
                        <p style={{ fontSize: '16px', margin: '5px 0' }}>{searchedEmployee.emp_id}</p>
                      </div>
                      <div>
                        <strong>Name:</strong>
                        <p style={{ fontSize: '16px', margin: '5px 0' }}>{searchedEmployee.emp_name}</p>
                      </div>
                      <div>
                        <strong>Site:</strong>
                        <p style={{ fontSize: '16px', margin: '5px 0' }}>{searchedEmployee.site_name}</p>
                      </div>
                      <div>
                        <strong>Shift:</strong>
                        <p style={{ fontSize: '16px', margin: '5px 0' }}>{searchedEmployee.shift}</p>
                      </div>
                      <div>
                        <strong>Current Wallet Balance:</strong>
                        <p style={{ fontSize: '20px', margin: '5px 0', color: '#27ae60', fontWeight: 'bold' }}>
                          ₹{parseFloat(searchedEmployee.wallet_amount || 0).toFixed(2)}
                        </p>
                      </div>
                    </div>

                    <div className="form-grid" style={{ gridTemplateColumns: '1fr auto', marginTop: '20px' }}>
                      <div className="form-group">
                        <label htmlFor="rechargeAmount">Amount to Add (₹) *</label>
                        <input
                          type="number"
                          id="rechargeAmount"
                          value={rechargeAmount}
                          onChange={(e) => setRechargeAmount(e.target.value)}
                          placeholder="Enter amount to add"
                          step="0.01"
                          min="0"
                        />
                      </div>
                      <div className="form-group" style={{ alignSelf: 'flex-end' }}>
                        <button 
                          className="btn btn-success" 
                          onClick={rechargeIndividualWallet}
                          style={{ padding: '12px 30px' }}
                        >
                          Add to Wallet
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Employee Management Section */}
          {activeSection === 'employees' && (
            <>
          {/* Add Employee Form */}
          <div className="form-section">
            <h2>Add New Employee</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="rfid_number">RFID Number *</label>
                  <input
                    type="text"
                    id="rfid_number"
                    name="rfid_number"
                    value={formData.rfid_number}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="emp_id">Employee ID *</label>
                  <input
                    type="text"
                    id="emp_id"
                    name="emp_id"
                    value={formData.emp_id}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="emp_name">Employee Name *</label>
                  <input
                    type="text"
                    id="emp_name"
                    name="emp_name"
                    value={formData.emp_name}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="site_name">Site Name *</label>
                  <select
                    id="site_name"
                    name="site_name"
                    value={formData.site_name}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Site</option>
                    <option value="Site A">Site A</option>
                    <option value="Site B">Site B</option>
                    <option value="Site C">Site C</option>
                    <option value="Site D">Site D</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="shift">Shift *</label>
                  <select
                    id="shift"
                    name="shift"
                    value={formData.shift}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Shift</option>
                    <option value="Morning">Morning (6 AM - 2 PM)</option>
                    <option value="Evening">Evening (2 PM - 10 PM)</option>
                    <option value="Night">Night (10 PM - 6 AM)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="wallet_amount">Wallet Amount (₹) *</label>
                  <input
                    type="number"
                    id="wallet_amount"
                    name="wallet_amount"
                    value={formData.wallet_amount}
                    onChange={handleInputChange}
                    step="0.01"
                    min="0"
                    required
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary">
                Add Employee
              </button>
              <button type="button" className="btn btn-danger" onClick={resetForm} style={{ marginLeft: '10px' }}>
                Cancel
              </button>
            </form>
          </div>

          {/* Loading Spinner */}
          {loading && (
            <div className="loading">
              <div className="spinner"></div>
              <p>Loading...</p>
            </div>
          )}

          {/* Employees Table */}
          {!loading && (
            <div className="table-container">
              <h2>Employee List</h2>
              <table>
                <thead>
                  <tr>
                    <th>RFID Number</th>
                    <th>Employee ID</th>
                    <th>Name</th>
                    <th>Site</th>
                    <th>Shift</th>
                    <th>Wallet Amount</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.length === 0 ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center' }}>
                        No employees found
                      </td>
                    </tr>
                  ) : (
                    employees.map(employee => (
                      <tr key={employee.id}>
                        <td>{employee.rfid_number}</td>
                        <td>{employee.emp_id}</td>
                        <td>{employee.emp_name}</td>
                        <td>{employee.site_name}</td>
                        <td>{employee.shift}</td>
                        <td>₹{parseFloat(employee.wallet_amount || 0).toFixed(2)}</td>
                        <td>
                          <div className="action-buttons">
                            <button
                              className="btn btn-edit"
                              onClick={() => editEmployee(employee.id)}
                            >
                              Edit
                            </button>
                            <button
                              className="btn btn-delete"
                              onClick={() => deleteEmployee(employee.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
            </>
          )}
          
          {/* Transaction History Section */}
          {activeSection === 'transactions' && (
            <>
              {/* Filters */}
              <div className="form-section">
                <h2>Filter Transactions</h2>
                <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr auto' }}>
                  <div className="form-group">
                    <label htmlFor="filterDate">Date</label>
                    <input
                      type="date"
                      id="filterDate"
                      value={transactionFilter.date}
                      onChange={(e) => setTransactionFilter({...transactionFilter, date: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="filterMeal">Meal Category</label>
                    <select
                      id="filterMeal"
                      value={transactionFilter.mealCategory}
                      onChange={(e) => setTransactionFilter({...transactionFilter, mealCategory: e.target.value})}
                    >
                      <option value="">All Meals</option>
                      <option value="Breakfast">Breakfast</option>
                      <option value="Mid-Meal">Mid-Meal</option>
                      <option value="Lunch">Lunch</option>
                      <option value="Dinner">Dinner</option>
                    </select>
                  </div>
                  <div className="form-group" style={{ alignSelf: 'flex-end' }}>
                    <button 
                      className="btn btn-primary"
                      onClick={loadTransactions}
                      style={{ padding: '12px 30px' }}
                    >
                      Refresh
                    </button>
                  </div>
                </div>
              </div>

              {/* Transactions Table */}
              {loading ? (
                <div className="loading">
                  <div className="spinner"></div>
                  <p>Loading transactions...</p>
                </div>
              ) : (
                <div className="table-container">
                  <h2>Transaction History ({transactions.length})</h2>
                  <table>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Employee</th>
                        <th>RFID</th>
                        <th>Meal</th>
                        <th>Amount</th>
                        <th>Previous Balance</th>
                        <th>New Balance</th>
                        <th>Site</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.length === 0 ? (
                        <tr>
                          <td colSpan="9" style={{ textAlign: 'center' }}>
                            No transactions found
                          </td>
                        </tr>
                      ) : (
                        transactions.map((transaction) => (
                          <tr key={transaction.id}>
                            <td>{transaction.transaction_date}</td>
                            <td>{transaction.transaction_time}</td>
                            <td>
                              <div>
                                <strong>{transaction.emp_name}</strong>
                                <br />
                                <small style={{ color: '#666' }}>{transaction.emp_id}</small>
                              </div>
                            </td>
                            <td>{transaction.rfid_number}</td>
                            <td>
                              <span style={{
                                padding: '4px 8px',
                                borderRadius: '4px',
                                background: transaction.meal_category === 'Breakfast' ? '#fff3cd' :
                                           transaction.meal_category === 'Lunch' ? '#d4edda' : '#d1ecf1',
                                color: '#000'
                              }}>
                                {transaction.meal_category || 'Recharge'}
                              </span>
                            </td>
                            <td style={{ 
                              color: transaction.transaction_type === 'deduction' ? '#e74c3c' : '#27ae60',
                              fontWeight: 'bold'
                            }}>
                              {transaction.transaction_type === 'deduction' ? '-' : '+'}₹{parseFloat(transaction.amount).toFixed(2)}
                            </td>
                            <td>₹{parseFloat(transaction.previous_balance).toFixed(2)}</td>
                            <td style={{ fontWeight: 'bold', color: '#27ae60' }}>
                              ₹{parseFloat(transaction.new_balance).toFixed(2)}
                            </td>
                            <td>{transaction.site_name}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Edit Employee</h2>
              <span className="close-modal" onClick={() => setShowEditModal(false)}>
                &times;
              </span>
            </div>
            <form onSubmit={handleEditSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="edit_rfid_number">RFID Number *</label>
                  <input
                    type="text"
                    id="edit_rfid_number"
                    name="rfid_number"
                    value={editData.rfid_number}
                    onChange={handleEditInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="edit_emp_id">Employee ID *</label>
                  <input
                    type="text"
                    id="edit_emp_id"
                    name="emp_id"
                    value={editData.emp_id}
                    onChange={handleEditInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="edit_emp_name">Employee Name *</label>
                  <input
                    type="text"
                    id="edit_emp_name"
                    name="emp_name"
                    value={editData.emp_name}
                    onChange={handleEditInputChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="edit_site_name">Site Name *</label>
                  <select
                    id="edit_site_name"
                    name="site_name"
                    value={editData.site_name}
                    onChange={handleEditInputChange}
                    required
                  >
                    <option value="">Select Site</option>
                    <option value="Site A">Site A</option>
                    <option value="Site B">Site B</option>
                    <option value="Site C">Site C</option>
                    <option value="Site D">Site D</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="edit_shift">Shift *</label>
                  <select
                    id="edit_shift"
                    name="shift"
                    value={editData.shift}
                    onChange={handleEditInputChange}
                    required
                  >
                    <option value="">Select Shift</option>
                    <option value="Morning">Morning (6 AM - 2 PM)</option>
                    <option value="Evening">Evening (2 PM - 10 PM)</option>
                    <option value="Night">Night (10 PM - 6 AM)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="edit_wallet_amount">Wallet Amount (₹) *</label>
                  <input
                    type="number"
                    id="edit_wallet_amount"
                    name="wallet_amount"
                    value={editData.wallet_amount}
                    onChange={handleEditInputChange}
                    step="0.01"
                    min="0"
                    required
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-success">
                Update Employee
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => setShowEditModal(false)}
                style={{ marginLeft: '10px' }}
              >
                Cancel
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
