// Functions for adding, editing and deleting transactions.

const INCOME_CATEGORIES = [
    "Salary",
    "Business",
    "Freelancing",
    "Investment",
    "Other Income"
];

const EXPENSE_CATEGORIES = [
    "Food",
    "Transportation",
    "Shopping",
    "Education",
    "Rent",
    "Utilities",
    "Entertainment",
    "Healthcare",
    "Other Expenses"
];

function getTransactions() {
    return loadTransactions();
}

function addTransaction(transaction) {
    const transactions = getTransactions();

    transaction.id = Date.now().toString();
    transactions.push(transaction);

    return saveTransactions(transactions);
}

function updateTransaction(id, updatedTransaction) {
    const transactions = getTransactions();

    const index = transactions.findIndex(function (transaction) {
        return transaction.id === id;
    });

    if (index === -1) {
        return false;
    }

    updatedTransaction.id = id;
    transactions[index] = updatedTransaction;

    return saveTransactions(transactions);
}

function deleteTransaction(id) {
    const transactions = getTransactions();

    const newTransactions = transactions.filter(function (transaction) {
        return transaction.id !== id;
    });

    if (newTransactions.length === transactions.length) {
        return false;
    }

    return saveTransactions(newTransactions);
}

function calculateTotals(transactions) {
    let income = 0;
    let expenses = 0;

    transactions.forEach(function (transaction) {
        if (transaction.type === "income") {
            income += Number(transaction.amount);
        } else {
            expenses += Number(transaction.amount);
        }
    });

    return {
        income: income,
        expenses: expenses,
        balance: income - expenses,
        count: transactions.length
    };
}
