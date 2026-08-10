import { ExpenseData } from '../components/ExpenseForm';
import { Budget } from './BudgetService';
import { RecurringExpense } from './RecurringExpenseService';
import { SavingsGoal } from './SavingsGoalService';
import { queryClient } from '../lib/queryClient';
import { categoryMapQueryKey, loadCategoryMap, CategoryMap } from '../lib/categoryMap';
import { fetchExpenses } from '../api/expenses';
import { fetchBudgets } from '../api/budgets';
import { fetchRecurringExpenses } from '../api/recurring';
import { fetchGoals } from '../api/goals';
import { expensesQueryKey, budgetsQueryKey } from '../hooks/api/useExpenses';
import { recurringQueryKey } from '../hooks/api/useRecurringExpenses';
import { goalsQueryKey } from '../hooks/api/useGoals';

/**
 * Every collection lives in the backend now, so these reads go through the
 * shared React Query cache: served instantly if a screen has already loaded
 * them, fetched on demand otherwise. That keeps an export triggered straight
 * after a cold start from reporting "nothing to export".
 */
const getCategoryMap = () =>
  queryClient.ensureQueryData<CategoryMap>({
    queryKey: categoryMapQueryKey,
    queryFn: loadCategoryMap,
  });

const getExpenses = async (): Promise<ExpenseData[]> => {
  const map = await getCategoryMap();
  return queryClient.ensureQueryData({
    queryKey: expensesQueryKey,
    queryFn: () => fetchExpenses(map),
  });
};

const getBudgets = async (): Promise<Budget[]> => {
  const map = await getCategoryMap();
  return queryClient.ensureQueryData({
    queryKey: budgetsQueryKey,
    queryFn: () => fetchBudgets(map),
  });
};

const getRecurringExpenses = async (): Promise<RecurringExpense[]> => {
  const map = await getCategoryMap();
  return queryClient.ensureQueryData({
    queryKey: recurringQueryKey,
    queryFn: () => fetchRecurringExpenses(map),
  });
};

const getSavingsGoals = async (): Promise<SavingsGoal[]> =>
  queryClient.ensureQueryData({
    queryKey: goalsQueryKey,
    queryFn: fetchGoals,
  });

// Function to export all expenses to CSV
export const exportExpensesToCSV = async (): Promise<void> => {
  const expenses = await getExpenses();
  if (expenses.length === 0) {
    throw new Error('No expenses to export');
  }
  
  // Create CSV header
  const headers = ['ID', 'Amount', 'Category', 'Date', 'Payment Method', 'Notes'];
  let csvContent = headers.join(',') + '\n';
  
  // Add data rows
  expenses.forEach(expense => {
    const row = [
      expense.id,
      expense.amount,
      expense.category,
      new Date(expense.date).toISOString().split('T')[0],
      expense.paymentMethod,
      expense.notes ? `"${expense.notes.replace(/"/g, '""')}"` : ''
    ];
    csvContent += row.join(',') + '\n';
  });
  
  // Create and download the file
  downloadCSVFile(csvContent, 'spendwise-expenses.csv');
};

// Function to export budgets to CSV
export const exportBudgetsToCSV = async (): Promise<void> => {
  const budgets = await getBudgets();
  if (budgets.length === 0) {
    throw new Error('No budgets to export');
  }
  
  // Create CSV header
  const headers = ['ID', 'Category', 'Amount'];
  let csvContent = headers.join(',') + '\n';
  
  // Add data rows
  budgets.forEach(budget => {
    const row = [
      budget.id,
      budget.category,
      budget.amount
    ];
    csvContent += row.join(',') + '\n';
  });
  
  // Create and download the file
  downloadCSVFile(csvContent, 'spendwise-budgets.csv');
};

// Function to export recurring expenses to CSV
export const exportRecurringExpensesToCSV = async (): Promise<void> => {
  const recurringExpenses = await getRecurringExpenses();
  if (recurringExpenses.length === 0) {
    throw new Error('No recurring expenses to export');
  }
  
  // Create CSV header
  const headers = ['ID', 'Title', 'Amount', 'Category', 'Frequency', 'Start Date', 'Next Due Date', 'Reminder Days', 'Payment Method', 'Notes'];
  let csvContent = headers.join(',') + '\n';
  
  // Add data rows
  recurringExpenses.forEach(expense => {
    const row = [
      expense.id,
      `"${expense.title.replace(/"/g, '""')}"`,
      expense.amount,
      expense.category,
      expense.frequency,
      expense.startDate,
      expense.nextDueDate,
      expense.reminderDays,
      expense.paymentMethod,
      expense.notes ? `"${expense.notes.replace(/"/g, '""')}"` : ''
    ];
    csvContent += row.join(',') + '\n';
  });
  
  // Create and download the file
  downloadCSVFile(csvContent, 'spendwise-recurring-expenses.csv');
};

// Function to export savings goals to CSV
export const exportSavingsGoalsToCSV = async (): Promise<void> => {
  const goals = await getSavingsGoals();
  if (goals.length === 0) {
    throw new Error('No savings goals to export');
  }
  
  // Create CSV header
  const headers = ['ID', 'Name', 'Target Amount', 'Current Amount', 'Target Date', 'Category', 'Created At', 'Progress (%)'];
  let csvContent = headers.join(',') + '\n';
  
  // Add data rows
  goals.forEach(goal => {
    const progress = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
    const row = [
      goal.id,
      `"${goal.name.replace(/"/g, '""')}"`,
      goal.targetAmount,
      goal.currentAmount,
      goal.targetDate || '',
      goal.category || '',
      goal.createdAt,
      progress
    ];
    csvContent += row.join(',') + '\n';
  });
  
  // Create and download the file
  downloadCSVFile(csvContent, 'spendwise-savings-goals.csv');
};

// Function to export expenses to PDF
export const exportExpensesToPDF = async (): Promise<void> => {
  const expenses = await getExpenses();
  if (expenses.length === 0) {
    throw new Error('No expenses to export');
  }
  
  // Create a simple HTML structure for the PDF
  let htmlContent = `
    <html>
      <head>
        <title>SpendWise Expenses</title>
        <style>
          body { font-family: Arial, sans-serif; }
          table { width: 100%; border-collapse: collapse; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f2f2f2; }
          .header { text-align: center; margin-bottom: 20px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>SpendWise Expenses</h1>
          <p>Generated on ${new Date().toLocaleDateString()}</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Payment Method</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
  `;
  
  // Add expense rows
  expenses.forEach(expense => {
    htmlContent += `
      <tr>
        <td>${new Date(expense.date).toLocaleDateString()}</td>
        <td>${expense.category}</td>
        <td>${expense.amount}</td>
        <td>${expense.paymentMethod}</td>
        <td>${expense.notes || ''}</td>
      </tr>
    `;
  });
  
  htmlContent += `
          </tbody>
        </table>
      </body>
    </html>
  `;
  
  // Create the PDF from HTML
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    throw new Error('Pop-up blocked. Please allow pop-ups for this website.');
  }
  
  printWindow.document.open();
  printWindow.document.write(htmlContent);
  printWindow.document.close();
  
  // Give the browser a moment to load the content before printing
  setTimeout(() => {
    printWindow.print();
    // Close the window after print dialog is dismissed (or wait a bit)
    setTimeout(() => {
      printWindow.close();
    }, 500);
  }, 250);
};

// Function to export budgets to PDF
export const exportBudgetsToPDF = async (): Promise<void> => {
  const budgets = await getBudgets();
  if (budgets.length === 0) {
    throw new Error('No budgets to export');
  }
  
  // Create a simple HTML structure for the PDF
  let htmlContent = `
    <html>
      <head>
        <title>SpendWise Budgets</title>
        <style>
          body { font-family: Arial, sans-serif; }
          table { width: 100%; border-collapse: collapse; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f2f2f2; }
          .header { text-align: center; margin-bottom: 20px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>SpendWise Budgets</h1>
          <p>Generated on ${new Date().toLocaleDateString()}</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>Category</th>
              <th>Budget Amount</th>
            </tr>
          </thead>
          <tbody>
  `;
  
  // Add budget rows
  budgets.forEach(budget => {
    htmlContent += `
      <tr>
        <td>${budget.category}</td>
        <td>${budget.amount}</td>
      </tr>
    `;
  });
  
  htmlContent += `
          </tbody>
        </table>
      </body>
    </html>
  `;
  
  // Create the PDF from HTML
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    throw new Error('Pop-up blocked. Please allow pop-ups for this website.');
  }
  
  printWindow.document.open();
  printWindow.document.write(htmlContent);
  printWindow.document.close();
  
  setTimeout(() => {
    printWindow.print();
    setTimeout(() => {
      printWindow.close();
    }, 500);
  }, 250);
};

// Function to export all data as JSON backup
export const createBackup = async (): Promise<string> => {
  const [expenses, budgets] = await Promise.all([getExpenses(), getBudgets()]);

  const backupData = {
    expenses,
    budgets,
    recurringExpenses: await getRecurringExpenses(),
    savingsGoals: await getSavingsGoals(),
    currency: localStorage.getItem('spendwise-currency') || 'USD',
    timestamp: new Date().toISOString()
  };

  return JSON.stringify(backupData, null, 2);
};

// Function to download backup as JSON file
export const downloadBackup = async (): Promise<void> => {
  const backup = await createBackup();
  const blob = new Blob([backup], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `spendwise-backup-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// Function to restore from a backup file
export const restoreFromBackup = (backupJson: string): void => {
  try {
    const backup = JSON.parse(backupJson);
    
    // Validate backup structure
    if (!backup.expenses || !backup.budgets || !backup.recurringExpenses || !backup.savingsGoals) {
      throw new Error('Invalid backup file format');
    }
    
    // Only the still-local collections can be restored by writing localStorage.
    // Expenses and budgets live in the backend now; restoring them means POSTing
    // each record back, which is not implemented yet - so they are deliberately
    // skipped rather than written to keys nothing reads any more.
    localStorage.setItem('spendwise-recurring-expenses', JSON.stringify(backup.recurringExpenses));
    localStorage.setItem('spendwise-savings-goals', JSON.stringify(backup.savingsGoals));

    if (backup.currency) {
      localStorage.setItem('spendwise-currency', backup.currency);
    }
    
    // Return success
    return;
  } catch (error) {
    console.error('Error restoring from backup:', error);
    throw new Error('Failed to restore from backup');
  }
};

// Helper function to download a CSV file
const downloadCSVFile = (csvContent: string, fileName: string): void => {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// Google Cloud Integration

// Mock function to simulate Google OAuth authentication
const authenticateWithGoogle = async (): Promise<boolean> => {
  // In a real implementation, this would redirect to Google OAuth
  // and handle the authentication flow
  return new Promise((resolve) => {
    // Simulate network delay
    setTimeout(() => {
      // For demo purposes, we'll always return success
      resolve(true);
    }, 1500);
  });
};

// Function to backup data to Google Cloud
export const backupToGoogleCloud = async (): Promise<void> => {
  try {
    // Step 1: Authenticate with Google
    const isAuthenticated = await authenticateWithGoogle();
    
    if (!isAuthenticated) {
      throw new Error('Google authentication failed');
    }
    
    // Step 2: Get the backup data
    const backupData = await createBackup();
    
    // Step 3: Upload to Google Cloud (simulated)
    // In a real implementation, this would use the Google Drive API
    await new Promise((resolve) => {
      // Simulate upload delay
      setTimeout(resolve, 2000);
    });
    
    // Store the last backup timestamp in localStorage
    localStorage.setItem('spendwise-last-cloud-backup', new Date().toISOString());
    
    // Success
    return;
  } catch (error) {
    console.error('Error backing up to Google Cloud:', error);
    throw new Error('Failed to backup to Google Cloud');
  }
};

// Function to restore data from Google Cloud
export const restoreFromGoogleCloud = async (): Promise<void> => {
  try {
    // Step 1: Authenticate with Google
    const isAuthenticated = await authenticateWithGoogle();
    
    if (!isAuthenticated) {
      throw new Error('Google authentication failed');
    }
    
    // Step 2: Fetch the latest backup from Google Cloud (simulated)
    // In a real implementation, this would use the Google Drive API
    await new Promise((resolve) => {
      // Simulate download delay
      setTimeout(resolve, 2000);
    });
    
    // Step 3: For demo purposes, we'll generate a mock backup
    // In a real implementation, we would use the actual backup from Google Cloud
    const mockBackup = {
      expenses: await getExpenses(),
      budgets: await getBudgets(),
      recurringExpenses: await getRecurringExpenses(),
      savingsGoals: await getSavingsGoals(),
      currency: localStorage.getItem('spendwise-currency') || 'USD',
      timestamp: new Date().toISOString()
    };
    
    // Step 4: Restore the mock backup data
    const backupJson = JSON.stringify(mockBackup);
    restoreFromBackup(backupJson);
    
    // Step 5: Update the last restore timestamp
    localStorage.setItem('spendwise-last-cloud-restore', new Date().toISOString());
    
    // Success
    return;
  } catch (error) {
    console.error('Error restoring from Google Cloud:', error);
    throw new Error('Failed to restore from Google Cloud');
  }
};
