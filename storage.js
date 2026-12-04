// Save and load data from the browser.
const STORAGE_KEY = "pockettrack_transactions";
const SETTINGS_KEY = "pockettrack_settings";

function loadTransactions() {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (!savedData) {
        return [];
    }

    try {
        const transactions = JSON.parse(savedData);

        if (!Array.isArray(transactions)) {
            return [];
        }

        return transactions.filter(function (item) {
            return item.id && item.title && item.amount > 0;
        });
    } catch (error) {
        console.log("Could not read saved transactions.");
        return [];
    }
}

function saveTransactions(transactions) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
        return true;
    } catch (error) {
        return false;
    }
}

function loadSettings() {
    try {
        const savedSettings = JSON.parse(
            localStorage.getItem(SETTINGS_KEY) || "{}"
        );

        return {
            currency: savedSettings.currency || "NPR",
            dateFormat: savedSettings.dateFormat || "YYYY-MM-DD"
        };
    } catch (error) {
        return {
            currency: "NPR",
            dateFormat: "YYYY-MM-DD"
        };
    }
}

function saveSettings(settings) {
    try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
        return true;
    } catch (error) {
        return false;
    }
}

function clearTransactions() {
    localStorage.removeItem(STORAGE_KEY);
}
