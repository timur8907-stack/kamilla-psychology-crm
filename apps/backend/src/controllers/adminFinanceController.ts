import { Request, Response } from 'express';
import { env } from '../config/env.js';

import { catchAsync } from '../middlewares/errorHandler.js';
import { AdminFinanceService } from '../services/adminFinanceService.js';

const JWT_SECRET = env.JWT_SECRET;
export const exportFinance = catchAsync(async (req: Request, res: Response) => {
  const ledger = await AdminFinanceService.getFinanceLedger();
  
  // Add BOM for Excel UTF-8 parsing
  let csvContent = '\uFEFFДата,Тип,Категория,Сумма,Описание\n';
  
  for (const item of ledger) {
    const desc = item.description ? item.description.replace(/"/g, '""') : '';
    const row = [
      `"${item.date.toLocaleDateString('ru-RU')}"`,
      `"${item.type}"`,
      `"${item.category}"`,
      item.amount,
      `"${desc}"`
    ].join(',');
    csvContent += row + '\n';
  }

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="finance_registry.csv"');
  res.send(Buffer.from(csvContent, 'utf-8'));
});

export const getAnalytics = catchAsync(async (req: Request, res: Response) => {
  const period = req.query.period as string | undefined;
  const analytics = await AdminFinanceService.getAnalytics(period);
  res.json(analytics);
});


export const getExpenses = catchAsync(async (req: Request, res: Response) => {
  const result = await AdminFinanceService.getExpenses();
  res.json(result);
});

export const deleteExpense = catchAsync(async (req: Request, res: Response) => {
  const result = await AdminFinanceService.deleteExpense(req.params.id);
  res.json(result);
});

export const addExpense = catchAsync(async (req: Request, res: Response) => {
  const { amount, category, date, description } = req.body;
  const expense = await AdminFinanceService.addExpense(amount, category, date, description);
  res.json({ success: true, expense });
});
