import * as XLSX from "xlsx";
import { getAmount } from "./formatters";

/**
 * Exports a list of transactions to a multi-sheet Excel (.xlsx) file:
 *  1. "Transactions" — itemized rows + totals summary
 *  2. "Monthly Summary" — month-by-month breakdown (Income, Expense, Savings, Net)
 */
export function exportTransactionsToExcel(transactions, { filename = "expense-tracker-transactions.xlsx" } = {}) {
  const list = Array.isArray(transactions) ? transactions : [];

  // 1. Transactions Sheet
  const rows = list.map((tx, idx) => ({
    "#": idx + 1,
    Date: tx.date || "",
    Title: tx.name || "",
    Type: tx.type ? tx.type.charAt(0).toUpperCase() + tx.type.slice(1) : "",
    Category: tx.category || "Uncategorized",
    "Amount (Rs.)": Number(getAmount(tx.amount).toFixed(2)),
    Description: tx.description || "",
    Recurring: tx.recurring ? "Yes" : "No",
    Repeat: tx.recurring ? tx.repeat || "monthly" : "",
  }));

  const totalIncome = list
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + getAmount(t.amount), 0);
  const totalExpenses = list
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + getAmount(t.amount), 0);
  const totalSavings = list
    .filter((t) => t.type === "savings")
    .reduce((sum, t) => sum + getAmount(t.amount), 0);
  const netBalance = totalIncome - totalExpenses;

  // Append blank separator and summary rows
  rows.push(
    { "#": "", Date: "", Title: "", Type: "", Category: "", "Amount (Rs.)": "", Description: "", Recurring: "", Repeat: "" },
    { "#": "", Date: "", Title: "SUMMARY", Type: "", Category: "", "Amount (Rs.)": "", Description: "", Recurring: "", Repeat: "" },
    { "#": "", Date: "", Title: "Total Income", Type: "Income", Category: "", "Amount (Rs.)": Number(totalIncome.toFixed(2)), Description: "", Recurring: "", Repeat: "" },
    { "#": "", Date: "", Title: "Total Expenses", Type: "Expense", Category: "", "Amount (Rs.)": Number(totalExpenses.toFixed(2)), Description: "", Recurring: "", Repeat: "" },
    { "#": "", Date: "", Title: "Total Savings", Type: "Savings", Category: "", "Amount (Rs.)": Number(totalSavings.toFixed(2)), Description: "", Recurring: "", Repeat: "" },
    { "#": "", Date: "", Title: "Net Balance (Income - Expenses)", Type: "", Category: "", "Amount (Rs.)": Number(netBalance.toFixed(2)), Description: "", Recurring: "", Repeat: "" }
  );

  const txSheet = XLSX.utils.json_to_sheet(rows);
  txSheet["!cols"] = [
    { wch: 5 },  // #
    { wch: 13 }, // Date
    { wch: 28 }, // Title
    { wch: 11 }, // Type
    { wch: 18 }, // Category
    { wch: 15 }, // Amount
    { wch: 30 }, // Description
    { wch: 11 }, // Recurring
    { wch: 12 }, // Repeat
  ];

  // 2. Monthly Summary Sheet
  const monthMap = new Map();
  list.forEach((tx) => {
    const monthKey = tx.date ? tx.date.slice(0, 7) : "Unknown";
    if (!monthMap.has(monthKey)) {
      monthMap.set(monthKey, { month: monthKey, count: 0, income: 0, expense: 0, savings: 0 });
    }
    const entry = monthMap.get(monthKey);
    entry.count += 1;
    const amt = getAmount(tx.amount);
    if (tx.type === "income") entry.income += amt;
    else if (tx.type === "expense") entry.expense += amt;
    else if (tx.type === "savings") entry.savings += amt;
  });

  const monthlyRows = Array.from(monthMap.values())
    .sort((a, b) => b.month.localeCompare(a.month))
    .map((m) => ({
      Month: m.month,
      Transactions: m.count,
      "Income (Rs.)": Number(m.income.toFixed(2)),
      "Expenses (Rs.)": Number(m.expense.toFixed(2)),
      "Savings (Rs.)": Number(m.savings.toFixed(2)),
      "Net Balance (Rs.)": Number((m.income - m.expense).toFixed(2)),
    }));

  const monthlySheet = XLSX.utils.json_to_sheet(
    monthlyRows.length > 0
      ? monthlyRows
      : [{ Month: "No Data", Transactions: 0, "Income (Rs.)": 0, "Expenses (Rs.)": 0, "Savings (Rs.)": 0, "Net Balance (Rs.)": 0 }]
  );
  monthlySheet["!cols"] = [
    { wch: 12 },
    { wch: 14 },
    { wch: 16 },
    { wch: 16 },
    { wch: 16 },
    { wch: 18 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, txSheet, "Transactions");
  XLSX.utils.book_append_sheet(wb, monthlySheet, "Monthly Summary");

  XLSX.writeFile(wb, filename);
}
