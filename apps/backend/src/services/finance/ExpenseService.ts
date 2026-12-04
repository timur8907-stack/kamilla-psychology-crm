import { db, expenses } from '@psychology-crm/db';
import { eq, desc } from 'drizzle-orm';
import crypto from 'crypto';

export class ExpenseService {
  static async getAllExpenses() {
    return await db.select().from(expenses).orderBy(desc(expenses.date));
  }

  static async deleteExpense(id: string) {
    await db.delete(expenses).where(eq(expenses.id, id));
    return { success: true };
  }

  static async addExpense(amount: number, category: string, date: string, description?: string) {
    const id = crypto.randomUUID();
    const parsedDate = date ? new Date(date) : new Date();
    await db.insert(expenses).values({
      id,
      amount: Math.round(amount),
      category: category.trim(),
      date: isNaN(parsedDate.getTime()) ? new Date() : parsedDate,
      description: description ? description.trim() : null
    });
    return { id, amount, category, date: parsedDate.toISOString(), description };
  }
}
