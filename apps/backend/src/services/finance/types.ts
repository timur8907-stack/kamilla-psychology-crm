export interface FinanceLedgerItem {
  date: Date;
  type: 'Доход' | 'Расход';
  category: string;
  amount: number;
  description: string;
}
export interface ExpenseCategoryStat {
  name: string;
  value: number;
}
export interface RevenueServiceStat {
  name: string;
  value: number;
}
export interface FinanceChartItem {
  name: string;
  revenue: number;
  expenses: number;
}
export interface FinanceAnalyticsResult {
  totalRevenue: number;
  totalExpenses: number;
  totalTaxes: number;
  totalAcquiringFees: number;
  acquiringRate: number;
  netProfit: number;
  revenueByService: RevenueServiceStat[];
  expensesByCategory: ExpenseCategoryStat[];
  chartData: FinanceChartItem[];
  pendingSessions: number;
  taxRatePercent: number;
}
