import { ExpenseService } from './finance/ExpenseService.js';
import { LedgerService } from './finance/LedgerService.js';
import { AnalyticsService } from './finance/AnalyticsService.js';

export class AdminFinanceService {
  static async getExpenses() {
    return await ExpenseService.getAllExpenses();
  }

  static async deleteExpense(id: string) {
    return await ExpenseService.deleteExpense(id);
  }

  static async addExpense(amount: number, category: string, date: string, description?: string) {
    return await ExpenseService.addExpense(amount, category, date, description);
  }

  static async getFinanceLedger() {
    return await LedgerService.getFinanceLedger();
  }

  static async getAnalytics(period: string = 'all') {
    return await AnalyticsService.getAnalytics(period);
  }
}
