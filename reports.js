// Select transactions that belong to a report date range.

function getReportTransactions(transactions, range, startDate, endDate) {
    if (range === "all") {
        return transactions;
    }

    const today = new Date();
    let start = null;
    let end = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    end.setHours(23, 59, 59, 999);

    if (range === "month") {
        start = new Date(today.getFullYear(), today.getMonth(), 1);
    } else if (range === "last") {
        start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        end = new Date(today.getFullYear(), today.getMonth(), 0, 23, 59, 59);
    } else if (range === "3months") {
        start = new Date(today.getFullYear(), today.getMonth() - 2, 1);
    } else if (range === "year") {
        start = new Date(today.getFullYear(), 0, 1);
    } else if (range === "custom") {
        start = startDate ? new Date(startDate + "T00:00:00") : null;
        end = endDate ? new Date(endDate + "T23:59:59") : end;
    }

    return transactions.filter(function (transaction) {
        const date = new Date(transaction.date + "T12:00:00");

        return (!start || date >= start) && date <= end;
    });
}
