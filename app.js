// App Data Store
let appData = {
    password: 'admin123',
    mosqueName: 'مسجد اللہ اکبر',
    income: [],
    expenses: [],
    donors: [],
    currentMonth: new Date().getMonth(),
    currentYear: new Date().getFullYear()
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    setDefaultDates();
    updateDashboard();
    updateMonthlyDonors();
    updateRecentExpenses();
    updateDonorsList();
});

// Load data from localStorage
function loadData() {
    const saved = localStorage.getItem('mosqueAppData');
    if (saved) {
        appData = JSON.parse(saved);
    }
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('mosqueAppData', JSON.stringify(appData));
}

// Login
function login() {
    const password = document.getElementById('loginPassword').value;
    if (password === appData.password) {
        document.getElementById('loginScreen').classList.remove('active');
        document.getElementById('mainApp').classList.add('active');
        showToast('خوش آمدید!');
    } else {
        showToast('غلط پاس ورڈ!');
    }
}

// Logout
function logout() {
    document.getElementById('mainApp').classList.remove('active');
    document.getElementById('loginScreen').classList.add('active');
    document.getElementById('loginPassword').value = '';
}

// Set default dates
function setDefaultDates() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('incomeDate').value = today;
    document.getElementById('expenseDate').value = today;
}

// Show page
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
    
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.page === pageId) {
            btn.classList.add('active');
        }
    });
    
    if (pageId === 'dashboard') updateDashboard();
    if (pageId === 'incomePage') updateMonthlyDonors();
    if (pageId === 'expensePage') updateRecentExpenses();
    if (pageId === 'donorsPage') updateDonorsList();
}

// Add Income
function addIncome() {
    const type = document.getElementById('incomeType').value;
    const amount = parseFloat(document.getElementById('incomeAmount').value);
    const donor = document.getElementById('donorName').value.trim();
    const date = document.getElementById('incomeDate').value;
    const note = document.getElementById('incomeNote').value.trim();
    
    if (!amount || amount <= 0) {
        showToast('براہ کرم رقم درج کریں!');
        return;
    }
    
    if (!donor) {
        showToast('براہ کرم دہندہ کا نام درج کریں!');
        return;
    }
    
    const income = {
        id: Date.now(),
        type,
        amount,
        donor,
        date,
        note,
        createdAt: new Date().toISOString()
    };
    
    appData.income.push(income);
    
    // Update donor total
    let donorObj = appData.donors.find(d => d.name === donor);
    if (donorObj) {
        donorObj.total += amount;
    } else {
        appData.donors.push({
            id: Date.now(),
            name: donor,
            phone: '',
            address: '',
            total: amount
        });
    }
    
    saveData();
    updateDashboard();
    updateMonthlyDonors();
    
    // Clear form
    document.getElementById('incomeAmount').value = '';
    document.getElementById('donorName').value = '';
    document.getElementById('incomeNote').value = '';
    
    showToast('آمدنی کامیابی سے شامل ہوئی!');
}

// Add Expense
function addExpense() {
    const type = document.getElementById('expenseType').value;
    const amount = parseFloat(document.getElementById('expenseAmount').value);
    const date = document.getElementById('expenseDate').value;
    const note = document.getElementById('expenseNote').value.trim();
    
    if (!amount || amount <= 0) {
        showToast('براہ کرم رقم درج کریں!');
        return;
    }
    
    const expense = {
        id: Date.now(),
        type,
        amount,
        date,
        note,
        createdAt: new Date().toISOString()
    };
    
    appData.expenses.push(expense);
    saveData();
    updateDashboard();
    updateRecentExpenses();
    
    // Clear form
    document.getElementById('expenseAmount').value = '';
    document.getElementById('expenseNote').value = '';
    
    showToast('خرچ کامیابی سے شامل ہوا!');
}

// Add Donor
function addDonor() {
    const name = document.getElementById('newDonorName').value.trim();
    const phone = document.getElementById('newDonorPhone').value.trim();
    const address = document.getElementById('newDonorAddress').value.trim();
    
    if (!name) {
        showToast('براہ کرم نام درج کریں!');
        return;
    }
    
    if (appData.donors.find(d => d.name === name)) {
        showToast('یہ نام پہلے سے موجود ہے!');
        return;
    }
    
    appData.donors.push({
        id: Date.now(),
        name,
        phone,
        address,
        total: 0
    });
    
    saveData();
    updateDonorsList();
    
    document.getElementById('newDonorName').value = '';
    document.getElementById('newDonorPhone').value = '';
    document.getElementById('newDonorAddress').value = '';
    
    showToast('دہندہ کامیابی سے شامل ہوا!');
}

// Update Dashboard
function updateDashboard() {
    const month = appData.currentMonth;
    const year = appData.currentYear;
    
    const monthlyIncome = appData.income
        .filter(i => {
            const d = new Date(i.date);
            return d.getMonth() === month && d.getFullYear() === year;
        })
        .reduce((sum, i) => sum + i.amount, 0);
    
    const monthlyExpense = appData.expenses
        .filter(e => {
            const d = new Date(e.date);
            return d.getMonth() === month && d.getFullYear() === year;
        })
        .reduce((sum, e) => sum + e.amount, 0);
    
    const totalIncome = appData.income.reduce((sum, i) => sum + i.amount, 0);
    const totalExpense = appData.expenses.reduce((sum, e) => sum + e.amount, 0);
    
    document.getElementById('totalIncome').textContent = formatCurrency(totalIncome);
    document.getElementById('totalExpense').textContent = formatCurrency(totalExpense);
    document.getElementById('balance').textContent = formatCurrency(totalIncome - totalExpense);
    
    // Update month label
    const months = ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'];
    document.getElementById('currentMonth').textContent = `${months[month]} ${year}`;
    
    // Monthly summary
    const summaryHtml = `
        <div class="summary-item">
            <div class="label">ماہانہ آمدنی</div>
            <div class="value" style="color: var(--success)">${formatCurrency(monthlyIncome)}</div>
        </div>
        <div class="summary-item">
            <div class="label">ماہانہ خرچ</div>
            <div class="value" style="color: var(--danger)">${formatCurrency(monthlyExpense)}</div>
        </div>
        <div class="summary-item">
            <div class="label">ماہانہ بقایا</div>
            <div class="value" style="color: var(--info)">${formatCurrency(monthlyIncome - monthlyExpense)}</div>
        </div>
        <div class="summary-item">
            <div class="label">کل دہندگان</div>
            <div class="value">${appData.donors.length}</div>
        </div>
    `;
    document.getElementById('monthlySummary').innerHTML = summaryHtml;
    
    // Recent transactions
    const allTransactions = [
        ...appData.income.map(i => ({...i, type: 'income'})),
        ...appData.expenses.map(e => ({...e, type: 'expense'}))
    ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10);
    
    const transactionsHtml = allTransactions.map(t => `
        <div class="transaction-item">
            <div class="transaction-info">
                <div class="transaction-type">${t.type === 'income' ? getIncomeTypeName(t.type) : getExpenseTypeName(t.type)}</div>
                <div class="transaction-date">${formatDate(t.date)} ${t.donor ? '- ' + t.donor : ''}</div>
            </div>
            <div class="transaction-amount ${t.type === 'income' ? 'amount-income' : 'amount-expense'}">
                ${t.type === 'income' ? '+' : '-'} ${formatCurrency(t.amount)}
            </div>
        </div>
    `).join('');
    
    document.getElementById('recentTransactions').innerHTML = transactionsHtml || '<p style="text-align:center;color:var(--text-light)">ابھی تک کوئی transaction نہیں</p>';
}

// Change Month
function changeMonth(delta) {
    appData.currentMonth += delta;
    if (appData.currentMonth > 11) {
        appData.currentMonth = 0;
        appData.currentYear++;
    } else if (appData.currentMonth < 0) {
        appData.currentMonth = 11;
        appData.currentYear--;
    }
    updateDashboard();
}

// Update Monthly Donors
function updateMonthlyDonors() {
    const month = appData.currentMonth;
    const year = appData.currentYear;
    
    const monthlyIncome = appData.income.filter(i => {
        const d = new Date(i.date);
        return d.getMonth() === month && d.getFullYear() === year && i.type === 'monthly';
    });
    
    const donorMap = {};
    monthlyIncome.forEach(i => {
        if (!donorMap[i.donor]) donorMap[i.donor] = 0;
        donorMap[i.donor] += i.amount;
    });
    
    const html = Object.entries(donorMap).map(([name, amount]) => `
        <div class="donor-item">
            <div class="donor-info">
                <div class="donor-name">${name}</div>
            </div>
            <div class="donor-total">${formatCurrency(amount)}</div>
        </div>
    `).join('');
    
    document.getElementById('monthlyDonors').innerHTML = html || '<p style="text-align:center;color:var(--text-light)">اس مہینے کوئی ماہانہ چندہ نہیں</p>';
}

// Update Recent Expenses
function updateRecentExpenses() {
    const recent = [...appData.expenses].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10);
    
    const html = recent.map(e => `
        <div class="transaction-item">
            <div class="transaction-info">
                <div class="transaction-type">${getExpenseTypeName(e.type)}</div>
                <div class="transaction-date">${formatDate(e.date)} ${e.note ? '- ' + e.note : ''}</div>
            </div>
            <div class="transaction-amount amount-expense">- ${formatCurrency(e.amount)}</div>
        </div>
    `).join('');
    
    document.getElementById('recentExpenses').innerHTML = html || '<p style="text-align:center;color:var(--text-light)">ابھی تک کوئی خرچ نہیں</p>';
}

// Update Donors List
function updateDonorsList() {
    const searchTerm = document.getElementById('searchDonor')?.value?.toLowerCase() || '';
    
    let donors = appData.donors;
    if (searchTerm) {
        donors = donors.filter(d => d.name.toLowerCase().includes(searchTerm));
    }
    
    const html = donors.map(d => `
        <div class="donor-item" onclick="showDonorDetails('${d.name}')">
            <div class="donor-info">
                <div class="donor-name">${d.name}</div>
                <div class="donor-phone">${d.phone || 'موبائل نہیں'}</div>
            </div>
            <div class="donor-total">${formatCurrency(d.total)}</div>
        </div>
    `).join('');
    
    document.getElementById('donorsList').innerHTML = html || '<p style="text-align:center;color:var(--text-light)">کوئی دہندہ نہیں ملا</p>';
}

// Search Donors
function searchDonors() {
    updateDonorsList();
}

// Show Donor Details
function showDonorDetails(name) {
    const donor = appData.donors.find(d => d.name === name);
    if (!donor) return;
    
    const donorIncome = appData.income.filter(i => i.donor === name);
    const totalPaid = donorIncome.reduce((sum, i) => sum + i.amount, 0);
    
    const html = `
        <h2 style="color:var(--primary);margin-bottom:15px">${donor.name}</h2>
        <p><strong>موبائل:</strong> ${donor.phone || 'نہیں'}</p>
        <p><strong>پتہ:</strong> ${donor.address || 'نہیں'}</p>
        <p><strong>کل ادائیگی:</strong> ${formatCurrency(totalPaid)}</p>
        <hr style="margin:15px 0">
        <h3>ادائیگیوں کی تفصیل</h3>
        <div style="max-height:200px;overflow-y:auto">
            ${donorIncome.map(i => `
                <div style="padding:8px;border-bottom:1px solid #eee">
                    <div>${formatDate(i.date)} - ${getIncomeTypeName(i.type)}</div>
                    <div style="color:var(--success)">${formatCurrency(i.amount)}</div>
                </div>
            `).join('')}
        </div>
    `;
    
    document.getElementById('modalBody').innerHTML = html;
    document.getElementById('modal').classList.add('active');
}

// Close Modal
function closeModal() {
    document.getElementById('modal').classList.remove('active');
}

// Generate Report
function generateReport(type) {
    let html = '';
    
    if (type === 'monthly') {
        const month = appData.currentMonth;
        const year = appData.currentYear;
        const months = ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'];
        
        const monthlyIncome = appData.income.filter(i => {
            const d = new Date(i.date);
            return d.getMonth() === month && d.getFullYear() === year;
        });
        
        const monthlyExpense = appData.expenses.filter(e => {
            const d = new Date(e.date);
            return d.getMonth() === month && d.getFullYear() === year;
        });
        
        const totalIncome = monthlyIncome.reduce((sum, i) => sum + i.amount, 0);
        const totalExpense = monthlyExpense.reduce((sum, e) => sum + e.amount, 0);
        
        html = `
📊 ماہانہ رپورٹ - ${months[month]} ${year}
================================

💵 آمدنی:
${monthlyIncome.map(i => `  ${formatDate(i.date)} | ${i.donor} | ${formatCurrency(i.amount)}`).join('\n') || '  کوئی آمدنی نہیں'}
کل آمدنی: ${formatCurrency(totalIncome)}

💸 خرچے:
${monthlyExpense.map(e => `  ${formatDate(e.date)} | ${getExpenseTypeName(e.type)} | ${formatCurrency(e.amount)}`).join('\n') || '  کوئی خرچ نہیں'}
کل خرچ: ${formatCurrency(totalExpense)}

🏦 بقایا: ${formatCurrency(totalIncome - totalExpense)}
        `;
    } else if (type === 'yearly') {
        const year = appData.currentYear;
        const yearlyIncome = appData.income.filter(i => new Date(i.date).getFullYear() === year);
        const yearlyExpense = appData.expenses.filter(e => new Date(e.date).getFullYear() === year);
        
        const totalIncome = yearlyIncome.reduce((sum, i) => sum + i.amount, 0);
        const totalExpense = yearlyExpense.reduce((sum, e) => sum + e.amount, 0);
        
        html = `
📊 سالانہ رپورٹ - ${year}
================================

💵 کل آمدنی: ${formatCurrency(totalIncome)}
💸 کل خرچ: ${formatCurrency(totalExpense)}
🏦 بقایا: ${formatCurrency(totalIncome - totalExpense)}

📋 آمدنی کی تفصیل:
  ماہانہ چندہ: ${formatCurrency(yearlyIncome.filter(i => i.type === 'monthly').reduce((s, i) => s + i.amount, 0))}
  جمعہ چندہ: ${formatCurrency(yearlyIncome.filter(i => i.type === 'friday').reduce((s, i) => s + i.amount, 0))}
  تعاون: ${formatCurrency(yearlyIncome.filter(i => i.type === 'voluntary').reduce((s, i) => s + i.amount, 0))}
  دیگر: ${formatCurrency(yearlyIncome.filter(i => i.type === 'other').reduce((s, i) => s + i.amount, 0))}

📋 خرچ کی تفصیل:
  بجلی بل: ${formatCurrency(yearlyExpense.filter(e => e.type === 'electricity').reduce((s, e) => s + e.amount, 0))}
  گیس بل: ${formatCurrency(yearlyExpense.filter(e => e.type === 'gas').reduce((s, e) => s + e.amount, 0))}
  تنخواہ: ${formatCurrency(yearlyExpense.filter(e => e.type === 'salary').reduce((s, e) => s + e.amount, 0))}
  دیکھ بھال: ${formatCurrency(yearlyExpense.filter(e => e.type === 'maintenance').reduce((s, e) => s + e.amount, 0))}
  دیگر: ${formatCurrency(yearlyExpense.filter(e => e.type === 'other').reduce((s, e) => s + e.amount, 0))}
        `;
    } else if (type === 'donor') {
        html = `
👥 دہندگان رپورٹ
================================

${appData.donors.map(d => `${d.name} | ${d.phone || 'موبائل نہیں'} | ${formatCurrency(d.total)}`).join('\n') || 'کوئی دہندہ نہیں'}

کل دہندگان: ${appData.donors.length}
        `;
    }
    
    document.getElementById('reportContent').innerHTML = `<pre>${html}</pre>`;
}

// Export Data
function exportData() {
    const data = JSON.stringify(appData, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mosque_data_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('ڈیٹا ایکسپورٹ ہو گیا!');
}

// Show Settings
function showSettings() {
    showPage('settingsPage');
    document.getElementById('mosqueName').value = appData.mosqueName;
}

// Update Settings
function updateSettings() {
    const mosqueName = document.getElementById('mosqueName').value.trim();
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (mosqueName) {
        appData.mosqueName = mosqueName;
        document.querySelector('.header h1').textContent = `🕌 ${mosqueName}`;
    }
    
    if (newPassword) {
        if (newPassword !== confirmPassword) {
            showToast('پاس ورڈ مماثل نہیں!');
            return;
        }
        if (newPassword.length < 6) {
            showToast('پاس ورڈ کم از کم 6 حروف کا ہونا چاہئے!');
            return;
        }
        appData.password = newPassword;
    }
    
    saveData();
    showToast('ترتیبات محفوظ ہوئیں!');
}

// Clear All Data
function clearAllData() {
    if (confirm('کیا آپ واقعی سارا ڈیٹا صاف کرنا چاہتے ہیں؟ یہ عمل واپس نہیں ہو سکتا!')) {
        if (confirm('آخری بار پوچھ رہا ہوں - سارا ڈیٹا صاف ہو جائے گا!')) {
            appData.income = [];
            appData.expenses = [];
            appData.donors = [];
            saveData();
            updateDashboard();
            showToast('سارا ڈیٹا صاف ہو گیا!');
        }
    }
}

// Helper Functions
function formatCurrency(amount) {
    return 'Rs. ' + amount.toLocaleString('en-PK');
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('ur-PK');
}

function getIncomeTypeName(type) {
    const types = {
        monthly: 'ماہانہ چندہ',
        friday: 'جمعہ چندہ',
        voluntary: 'تعاون',
        other: 'دیگر آمدنی'
    };
    return types[type] || type;
}

function getExpenseTypeName(type) {
    const types = {
        electricity: 'بجلی بل',
        gas: 'گیس بل',
        salary: 'امام تنخواہ',
        maintenance: 'دیکھ بھال',
        other: 'دیگر خرچ'
    };
    return types[type] || type;
}

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// Enter key support for login
document.getElementById('loginPassword').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') login();
});
