
import { db, bookings, services, enrollments, courses, expenses, payments, clientBalances, kvStore } from '@psychology-crm/db';
import { sql } from 'drizzle-orm';
import { RevenueServiceStat, ExpenseCategoryStat, FinanceChartItem, FinanceAnalyticsResult } from './types.js';

export class AnalyticsService {
  static async getAnalytics(period: string = 'all'): Promise<FinanceAnalyticsResult> {
    const settingsRow = await db.execute(sql`SELECT value FROM ${kvStore} WHERE key = 'settings' LIMIT 1`);
    const settings = (settingsRow.rows[0]?.value as any) || {};
    const taxRatePercent = Number(settings?.taxRatePercent ?? settings?.taxRate ?? 6);
    const acquiringRate = Number(settings?.acquiringRate ?? 0);

    let periodCondition = sql`1=1`;
    if (period === 'month') {
        periodCondition = sql`date >= date_trunc('month', CURRENT_DATE)`;
    } else if (period === 'year') {
        periodCondition = sql`date >= date_trunc('year', CURRENT_DATE)`;
    }

    const query = sql`
      WITH ledger AS (
        SELECT 
          COALESCE(b.datetime, b.created_at, CURRENT_TIMESTAMP) as date,
          'Доход' as type,
          COALESCE(s.title, b.service_name, 'Консультация') as category,
          COALESCE(p.amount_paid, s.price, 0) as amount
        FROM ${bookings} b
        LEFT JOIN ${services} s ON b.service_id = s.id
        LEFT JOIN ${payments} p ON b.id = p.booking_id
        WHERE b.status IN ('paid', 'completed', 'no_show')
        
        UNION ALL
        
        SELECT 
          COALESCE(e.enrolled_at, CURRENT_TIMESTAMP) as date,
          'Доход' as type,
          'Обучение: ' || COALESCE(c.title, 'Курс') as category,
          COALESCE(p.amount_paid, c.price, 0) as amount
        FROM ${enrollments} e
        LEFT JOIN ${courses} c ON e.course_id = c.id
        LEFT JOIN ${payments} p ON e.course_id = p.course_id AND e.user_id = p.user_id

        UNION ALL
        
        SELECT 
          COALESCE(ex.date, CURRENT_TIMESTAMP) as date,
          'Расход' as type,
          ex.category as category,
          ex.amount as amount
        FROM ${expenses} ex
      ),
      filtered_ledger AS (
        SELECT * FROM ledger WHERE ${periodCondition}
      )
      SELECT 
        type,
        category,
        amount,
        EXTRACT(MONTH FROM date) as month,
        EXTRACT(YEAR FROM date) as year
      FROM filtered_ledger;
    `;

    const result = await db.execute(query);
    const rows = result.rows;

    let totalRevenue = 0;
    let totalExpenses = 0;
    const revenueByServiceMap = new Map<string, number>();
    const expensesByCategoryMap = new Map<string, number>();
    const chartDataMap = new Map<string, { revenue: number; expenses: number }>();

    const monthNames = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];

    for (const row of rows) {
      const type = row.type as string;
      const amount = Number(row.amount);
      const category = row.category as string;
      const monthIdx = Number(row.month) - 1; 
      const year = Number(row.year);
      const monthStr = `${monthNames[monthIdx]} ${year}`;

      if (type === 'Доход') {
        totalRevenue += amount;
        revenueByServiceMap.set(category, (revenueByServiceMap.get(category) || 0) + amount);
      } else {
        totalExpenses += amount;
        expensesByCategoryMap.set(category, (expensesByCategoryMap.get(category) || 0) + amount);
      }

      const existing = chartDataMap.get(monthStr) || { revenue: 0, expenses: 0 };
      if (type === 'Доход') {
        existing.revenue += amount;
      } else {
        existing.expenses += amount;
      }
      chartDataMap.set(monthStr, existing);
    }

    const totalTaxes = Math.round(totalRevenue * (taxRatePercent / 100));
    const totalAcquiringFees = Math.round(totalRevenue * (acquiringRate / 100));
    const netProfit = totalRevenue - totalExpenses - totalTaxes - totalAcquiringFees;

    const revenueByService: RevenueServiceStat[] = Array.from(revenueByServiceMap.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
    
    const expensesByCategory: ExpenseCategoryStat[] = Array.from(expensesByCategoryMap.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    const parseMonthStr = (str: string) => {
      const parts = str.split(' ');
      return new Date(Number(parts[1]), monthNames.indexOf(parts[0]));
    };

    const chartData: FinanceChartItem[] = Array.from(chartDataMap.entries())
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => parseMonthStr(a.name).getTime() - parseMonthStr(b.name).getTime());

    const pendingSessionsQuery = sql`
      SELECT 
        (SELECT COALESCE(SUM(remaining_sessions), 0) FROM ${clientBalances} WHERE remaining_sessions > 0) +
        (SELECT COUNT(*) FROM ${bookings} WHERE status IN ('paid', 'upcoming')) as total
    `;
    const pendingResult = await db.execute(pendingSessionsQuery);
    const totalPendingSessions = Number(pendingResult.rows[0]?.total || 0);

    return {
      totalRevenue,
      totalExpenses,
      totalTaxes,
      totalAcquiringFees,
      acquiringRate,
      netProfit,
      revenueByService,
      expensesByCategory,
      chartData,
      pendingSessions: totalPendingSessions,
      taxRatePercent
    };
  }
}
