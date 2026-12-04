// Main PocketTrack application code.

let transactions = getTransactions();
let settings = loadSettings();
let editingId = null;
let toastTimer = null;

const page = document.body.dataset.page;

function getElement(id) {
    return document.getElementById(id);
}

function formatMoney(amount) {
    return new Intl.NumberFormat("en-NP", {
        style: "currency",
        currency: settings.currency,
        maximumFractionDigits: 2
    }).format(Number(amount) || 0);
}

function getToday() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatDate(date) {
    if (!date) return "";
    if (settings.dateFormat === "DD/MM/YYYY") {
        return date.split("-").reverse().join("/");
    }

    return date;
}

function showMessage(message) {
    const toast = getElement("toast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
        toast.classList.remove("show");
    }, 2500);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (character) {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return characters[character];
    });
}

function refreshTransactions() {
    transactions = getTransactions();
    showPage();
}

function getEmptyMessage(message) {
    return `<div class="empty">${escapeHTML(message)}</div>`;
}

function makeTransactionRow(transaction, showButtons) {
    const isIncome = transaction.type === "income";
    const sign = isIncome ? "+" : "−";
    const color = isIncome ? "green" : "red";

    let buttons = "";

    if (showButtons) {
        buttons = `
            <div class="actions">
                <button type="button" class="btn secondary small"
                    data-edit="${escapeHTML(transaction.id)}">Edit</button>
                <button type="button" class="btn danger small"
                    data-delete="${escapeHTML(transaction.id)}">Delete</button>
            </div>
        `;
    }

    return `
        <div class="transaction-row">
            <div class="tx-left">
                <div class="tx-icon" aria-hidden="true">${isIncome ? "↗" : "↘"}</div>
                <div>
                    <div class="tx-title">${escapeHTML(transaction.title)}</div>
                    <div class="tx-meta">
                        ${escapeHTML(transaction.category)} ·
                        ${escapeHTML(formatDate(transaction.date))}
                    </div>
                </div>
            </div>

            <div style="display:flex;align-items:center;gap:10px">
                <strong class="${color}">
                    ${sign}${formatMoney(transaction.amount)}
                </strong>
                ${buttons}
            </div>
        </div>
    `;
}

// DASHBOARD

function showDashboard() {
    const totals = calculateTotals(transactions);

    const recentTransactions = [...transactions]
        .sort(function (a, b) {
            return String(b.date).localeCompare(String(a.date));
        })
        .slice(0, 6);

    getElement("pageContent").innerHTML = `
        <div class="cards">
            <div class="card summary">
                <div class="label">Total Income</div>
                <div class="amount green">${formatMoney(totals.income)}</div>
                <div class="symbol" aria-hidden="true">↗</div>
            </div>

            <div class="card summary">
                <div class="label">Total Expenses</div>
                <div class="amount red">${formatMoney(totals.expenses)}</div>
                <div class="symbol" aria-hidden="true">↘</div>
            </div>

            <div class="card summary balance-card">
                <div class="label">Current Balance</div>
                <div class="amount">${formatMoney(totals.balance)}</div>
                <div class="symbol" aria-hidden="true">◈</div>
            </div>
        </div>

        <section class="card">
            <div class="section-head">
                <h2>Recent Transactions</h2>
                <a href="transactions.html">View all →</a>
            </div>
            <div class="transaction-list">
                ${
                    recentTransactions.length
                    ? recentTransactions.map(function (item) {
                        return makeTransactionRow(item, false);
                    }).join("")
                    : getEmptyMessage("No transactions yet. Add your first transaction.")
                }
            </div>
        </section>

        <div class="two-col">
            <section class="card">
                <h2>Financial Overview</h2>
                <div class="overview-stats" style="margin-top:15px">
                    <div class="mini-stat">
                        <small>Total Income</small>
                        <strong class="green">${formatMoney(totals.income)}</strong>
                    </div>
                    <div class="mini-stat">
                        <small>Total Expenses</small>
                        <strong class="red">${formatMoney(totals.expenses)}</strong>
                    </div>
                    <div class="mini-stat">
                        <small>Balance</small>
                        <strong>${formatMoney(totals.balance)}</strong>
                    </div>
                    <div class="mini-stat">
                        <small>Transactions</small>
                        <strong>${totals.count}</strong>
                    </div>
                </div>
            </section>

            <section class="card">
                <h2>Income vs Expenses</h2>
                <div style="margin-top:20px">
                    <p>Income: <strong class="green">${formatMoney(totals.income)}</strong></p>
                    <p>Expenses: <strong class="red">${formatMoney(totals.expenses)}</strong></p>
                </div>
            </section>
        </div>
    `;
}

// INCOME, EXPENSE AND ALL TRANSACTIONS

function showTransactionPage() {
    getElement("pageContent").innerHTML = `
        <section class="card">
            <div class="toolbar">
                <input id="searchBox" placeholder="Search transactions" aria-label="Search transactions">
                <select id="categoryFilter" aria-label="Filter by category">
                    <option value="">All categories</option>
                </select>

                ${page === "transactions" ? `
                    <select id="typeFilter" aria-label="Filter by type">
                        <option value="">All types</option>
                        <option value="income">Income</option>
                        <option value="expense">Expense</option>
                    </select>
                ` : ""}

                <input type="date" id="fromDate" aria-label="Start date">
                <input type="date" id="toDate" aria-label="End date">

                <select id="sortFilter" aria-label="Sort transactions">
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                    <option value="high">Highest amount</option>
                    <option value="low">Lowest amount</option>
                </select>
            </div>

            <div class="section-head">
                <h2>Transaction History</h2>
                <span class="pill" id="resultCount"></span>
            </div>

            <div id="transactionResults"></div>
        </section>
    `;

    const categories = [];

    transactions.forEach(function (transaction) {
        if (transaction.category && !categories.includes(transaction.category)) {
            categories.push(transaction.category);
        }
    });

    categories.sort();

    categories.forEach(function (category) {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        getElement("categoryFilter").appendChild(option);
    });

    ["searchBox", "categoryFilter", "typeFilter",
     "fromDate", "toDate", "sortFilter"].forEach(function (id) {
        const input = getElement(id);

        if (input) {
            input.addEventListener("input", filterTransactions);
            input.addEventListener("change", filterTransactions);
        }
    });

    filterTransactions();
}

function filterTransactions() {
    const search = getElement("searchBox").value.trim().toLowerCase();
    const category = getElement("categoryFilter").value;
    const type = getElement("typeFilter")
        ? getElement("typeFilter").value
        : "";
    const fromDate = getElement("fromDate").value;
    const toDate = getElement("toDate").value;
    const sort = getElement("sortFilter").value;

    const filtered = transactions.filter(function (transaction) {
        const correctPage =
            page === "transactions" || transaction.type ===
            (page === "incomes" ? "income" : "expense");

        const matchesSearch =
            !search ||
            String(transaction.title).toLowerCase().includes(search) ||
            String(transaction.category).toLowerCase().includes(search);

        const matchesCategory =
            !category || transaction.category === category;

        const matchesType =
            !type || transaction.type === type;

        const matchesStart =
            !fromDate || transaction.date >= fromDate;

        const matchesEnd =
            !toDate || transaction.date <= toDate;

        return correctPage && matchesSearch && matchesCategory &&
            matchesType && matchesStart && matchesEnd;
    });

    const sorted = [...filtered];
    if (sort === "oldest") {
        sorted.sort((a, b) => String(a.date).localeCompare(String(b.date)));
    } else if (sort === "high") {
        sorted.sort((a, b) => Number(b.amount) - Number(a.amount));
    } else if (sort === "low") {
        sorted.sort((a, b) => Number(a.amount) - Number(b.amount));
    } else {
        sorted.sort((a, b) => String(b.date).localeCompare(String(a.date)));
    }

    getElement("resultCount").textContent = `${sorted.length} records`;

    if (sorted.length === 0) {
        getElement("transactionResults").innerHTML =
            getEmptyMessage("No matching transactions found.");
        return;
    }

    let tableRows = "";

    sorted.forEach(function (transaction) {
        const isIncome = transaction.type === "income";
        const sign = isIncome ? "+" : "−";
        const color = isIncome ? "green" : "red";

        tableRows += `
            <tr>
                <td>${escapeHTML(transaction.title)}</td>
                <td>${escapeHTML(transaction.category)}</td>
                <td>${escapeHTML(formatDate(transaction.date))}</td>
                <td>${escapeHTML(transaction.type)}</td>
                <td class="${color}">
                    ${sign}${formatMoney(transaction.amount)}
                </td>
                <td>
                    <div class="actions">
                        <button type="button" class="btn secondary small"
                            data-edit="${escapeHTML(transaction.id)}">Edit</button>
                        <button type="button" class="btn danger small"
                            data-delete="${escapeHTML(transaction.id)}">Delete</button>
                    </div>
                </td>
            </tr>
        `;
    });

    getElement("transactionResults").innerHTML = `
        <div class="table-wrap">
            <table>
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Date</th>
                        <th>Type</th>
                        <th>Amount</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>${tableRows}</tbody>
            </table>
        </div>
    `;
}

// REPORTS

function showReports() {
    getElement("pageContent").innerHTML = `
        <section class="card">
            <h2>Report Period</h2>

            <div class="toolbar" style="margin-top:15px">
                <select id="reportRange" aria-label="Report period">
                    <option value="month">This month</option>
                    <option value="last">Last month</option>
                    <option value="3months">Last 3 months</option>
                    <option value="year">This year</option>
                    <option value="all">All time</option>
                    <option value="custom">Custom dates</option>
                </select>
                <input type="date" id="reportFrom" aria-label="Report start date">
                <input type="date" id="reportTo" aria-label="Report end date">
            </div>

            <div id="reportResults"></div>
        </section>
    `;

    ["reportRange", "reportFrom", "reportTo"].forEach(function (id) {
        getElement(id).addEventListener("change", updateReports);
    });

    updateReports();
}

function updateReports() {
    const range = getElement("reportRange").value;

    const reportTransactions = getReportTransactions(
        transactions,
        range,
        getElement("reportFrom").value,
        getElement("reportTo").value
    );

    const totals = calculateTotals(reportTransactions);

    const categoryTotals = {};
    const monthlyTotals = {};

    reportTransactions.forEach(function (transaction) {
        const month = String(transaction.date || "").slice(0, 7);
        const amount = Number(transaction.amount) || 0;

        if (month) {
            if (!monthlyTotals[month]) {
                monthlyTotals[month] = { income: 0, expenses: 0 };
            }

            if (transaction.type === "income") {
                monthlyTotals[month].income += amount;
            } else {
                monthlyTotals[month].expenses += amount;
            }
        }

        if (transaction.type !== "income") {
            categoryTotals[transaction.category] =
                (categoryTotals[transaction.category] || 0) + amount;
        }
    });

    const categories = Object.keys(categoryTotals).sort(function (a, b) {
        return categoryTotals[b] - categoryTotals[a];
    });

    let categoryHTML = "";

    categories.forEach(function (category) {
        categoryHTML += `
            <p>
                ${escapeHTML(category)}:
                <strong class="red">${formatMoney(categoryTotals[category])}</strong>
            </p>
        `;
    });

    if (categories.length === 0) {
        categoryHTML = "<p>No expenses in this period.</p>";
    }

    const months = Object.keys(monthlyTotals).sort();
    let monthlyHTML = "";

    months.forEach(function (month) {
        monthlyHTML += `
            <tr>
                <td>${escapeHTML(month)}</td>
                <td class="green">
                    ${formatMoney(monthlyTotals[month].income)}
                </td>
                <td class="red">
                    ${formatMoney(monthlyTotals[month].expenses)}
                </td>
            </tr>
        `;
    });

    if (months.length === 0) {
        monthlyHTML = '<tr><td colspan="3">No report data available.</td></tr>';
    }

    getElement("reportResults").innerHTML = `
        <div class="cards" style="margin-top:20px">
            <div class="card summary">
                <div class="label">Total Income</div>
                <div class="amount green">${formatMoney(totals.income)}</div>
            </div>

            <div class="card summary">
                <div class="label">Total Expenses</div>
                <div class="amount red">${formatMoney(totals.expenses)}</div>
            </div>

            <div class="card summary">
                <div class="label">Current Balance</div>
                <div class="amount">${formatMoney(totals.balance)}</div>
            </div>
        </div>

        <div class="two-col">
            <section class="card">
                <h2>Expenses by Category</h2>
                ${categoryHTML}
            </section>

            <section class="card">
                <h2>Monthly Summary</h2>
                <div class="table-wrap" style="margin-top:12px">
                    <table>
                        <thead>
                            <tr>
                                <th>Month</th>
                                <th>Income</th>
                                <th>Expenses</th>
                            </tr>
                        </thead>
                        <tbody>${monthlyHTML}</tbody>
                    </table>
                </div>
            </section>
        </div>

        <section class="card" style="margin-top:18px">
            <h2>Income vs Expenses</h2>
            <p>Income: <strong class="green">${formatMoney(totals.income)}</strong></p>
            <p>Expenses: <strong class="red">${formatMoney(totals.expenses)}</strong></p>
            <p>Transactions: <strong>${totals.count}</strong></p>
        </section>
    `;
}

// SETTINGS

function showSettings() {
    getElement("pageContent").innerHTML = `
        <div class="settings-grid">
            <section class="card">
                <h2>Preferences</h2>

                <div class="field" style="margin-top:20px">
                    <label for="currencySelect">Currency</label>
                    <select id="currencySelect">
                        <option value="NPR">NPR (Rs.)</option>
                        <option value="USD">USD ($)</option>
                        <option value="INR">INR (₹)</option>
                        <option value="EUR">EUR (€)</option>
                        <option value="GBP">GBP (£)</option>
                    </select>
                </div>

                <div class="field" style="margin-top:15px">
                    <label for="dateFormatSelect">Date format</label>
                    <select id="dateFormatSelect">
                        <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                        <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    </select>
                </div>

                <button type="button" class="btn" id="saveSettings" style="margin-top:18px">
                    Save Settings
                </button>
            </section>

            <section class="card">
                <h2>Clear Data</h2>
                <p class="muted">
                    This will permanently delete all saved transactions.
                </p>
                <button type="button" class="btn danger" id="clearData">
                    Clear All Transactions
                </button>
            </section>

            <section class="card">
                <h2>About PocketTrack</h2>
                <p class="muted">
                    PocketTrack is a personal finance manager made with
                    HTML, CSS, JavaScript and LocalStorage.
                </p>
                <span class="pill">Version 1.0</span>
            </section>
        </div>
    `;

    getElement("currencySelect").value = settings.currency;
    getElement("dateFormatSelect").value = settings.dateFormat;

    getElement("saveSettings").onclick = function () {
        settings = {
            currency: getElement("currencySelect").value,
            dateFormat: getElement("dateFormatSelect").value
        };

        if (saveSettings(settings)) {
            showMessage("Settings saved.");
            refreshTransactions();
        } else {
            showMessage("Could not save settings.");
        }
    };

    getElement("clearData").onclick = function () {
        if (confirm("Are you sure you want to delete all transactions?")) {
            clearTransactions();
            refreshTransactions();
            showMessage("All transactions deleted.");
        }
    };
}

// TRANSACTION FORM

function updateCategoryOptions(selectedCategory) {
    const type = getElement("txType").value;

    const categories = type === "income"
        ? INCOME_CATEGORIES
        : EXPENSE_CATEGORIES;

    getElement("txCategory").innerHTML = "";

    categories.forEach(function (category) {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;

        if (category === selectedCategory) {
            option.selected = true;
        }

        getElement("txCategory").appendChild(option);
    });
}

function openTransactionForm(transaction) {
    editingId = transaction ? transaction.id : null;

    getElement("modalTitle").textContent = transaction
        ? "Edit Transaction"
        : "Add Transaction";

    getElement("txTitle").value = transaction ? transaction.title : "";
    getElement("txAmount").value = transaction ? transaction.amount : "";
    getElement("txType").value = transaction ? transaction.type : "income";
    getElement("txDate").value = transaction ? transaction.date : getToday();
    getElement("txDescription").value =
        transaction ? transaction.description || "" : "";

    updateCategoryOptions(transaction ? transaction.category : "");

    getElement("modalBackdrop").classList.add("show");
}

function closeTransactionForm() {
    getElement("modalBackdrop").classList.remove("show");
    getElement("transactionForm").reset();
    editingId = null;
}

function saveTransactionForm(event) {
    event.preventDefault();

    const transaction = {
        title: getElement("txTitle").value.trim(),
        amount: Number(getElement("txAmount").value),
        type: getElement("txType").value,
        category: getElement("txCategory").value,
        date: getElement("txDate").value,
        description: getElement("txDescription").value.trim()
    };

    if (
        !transaction.title ||
        transaction.amount <= 0 ||
        !Number.isFinite(transaction.amount) ||
        !transaction.date
    ) {
        showMessage("Please enter valid transaction details.");
        return;
    }

    const saved = editingId
        ? updateTransaction(editingId, transaction)
        : addTransaction(transaction);

    if (!saved) {
        showMessage("Could not save transaction. Try again.");
        return;
    }

    closeTransactionForm();
    refreshTransactions();
    showMessage("Transaction saved.");
}

// EDIT AND DELETE BUTTONS

function handleTransactionButtons(event) {
    const editButton = event.target.closest("[data-edit]");
    const deleteButton = event.target.closest("[data-delete]");

    if (editButton) {
        const transaction = transactions.find(function (item) {
            return item.id === editButton.dataset.edit;
        });

        if (transaction) {
            openTransactionForm(transaction);
        }
    }

    if (deleteButton) {
        const shouldDelete = confirm("Delete this transaction?");

        if (shouldDelete) {
            if (deleteTransaction(deleteButton.dataset.delete)) {
                refreshTransactions();
                showMessage("Transaction deleted.");
            } else {
                showMessage("Could not delete transaction.");
            }
        }
    }
}

// SHOW THE CORRECT PAGE

function showPage() {
    if (page === "dashboard") {
        showDashboard();
    } else if (
        page === "incomes" ||
        page === "expenses" ||
        page === "transactions"
    ) {
        showTransactionPage();
    } else if (page === "reports") {
        showReports();
    } else if (page === "settings") {
        showSettings();
    }
}

// BUTTON EVENTS

getElement("addTransactionBtn").onclick = function () {
    openTransactionForm(null);
};

getElement("closeModal").onclick = closeTransactionForm;
getElement("cancelModal").onclick = closeTransactionForm;

getElement("modalBackdrop").addEventListener("click", function (event) {
    if (event.target === this) {
        closeTransactionForm();
    }
});

getElement("txType").onchange = function () {
    updateCategoryOptions("");
};

getElement("transactionForm").onsubmit = saveTransactionForm;

getElement("pageContent").addEventListener(
    "click",
    handleTransactionButtons
);

getElement("menuBtn").onclick = function () {
    getElement("sidebar").classList.toggle("open");
};

getElement("sidebar").addEventListener("click", function (event) {
    if (event.target.closest("a")) {
        getElement("sidebar").classList.remove("open");
    }
});

// Start the application on the Dashboard or selected page.
showPage();