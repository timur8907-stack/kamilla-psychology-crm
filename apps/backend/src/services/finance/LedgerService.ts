
import { db, bookings, services, enrollments, courses, expenses, payments, users } from '@psychology-crm/db';
import { sql } from 'drizzle-orm';
import { FinanceLedgerItem } from './types.js';

export class LedgerService {
  static async getFinanceLedger(): Promise<FinanceLedgerItem[]> {
    const query = sql`
      WITH ledger AS (
        SELECT 
          COALESCE(b.datetime, b.created_at, CURRENT_TIMESTAMP) as date,
          'Доход' as type,
          COALESCE(s.title, b.service_name, 'Консультация') as category,
          COALESCE(p.amount_paid, s.price, 0) as amount,
          'Оплата сессии. Клиент: ' || COALESCE(b.client_name, 'Не указан') as description
        FROM ${bookings} b
        LEFT JOIN ${services} s ON b.service_id = s.id
        LEFT JOIN ${payments} p ON b.id = p.booking_id
        WHERE b.status IN ('paid', 'completed', 'no_show')
        
        UNION ALL
        
        SELECT 
          COALESCE(e.enrolled_at, CURRENT_TIMESTAMP) as date,
          'Доход' as type,
          'Обучение: ' || COALESCE(c.title, 'Курс') as category,
          COALESCE(p.amount_paid, c.price, 0) as amount,
          'Покупка обучающих материалов. Студент: ' || COALESCE(u.name, u.email, 'Клиент') as description
        FROM ${enrollments} e
        LEFT JOIN ${courses} c ON e.course_id = c.id
        LEFT JOIN ${users} u ON e.user_id = u.id
        LEFT JOIN ${payments} p ON e.course_id = p.course_id AND e.user_id = p.user_id

        UNION ALL
        
        SELECT 
          COALESCE(ex.date, CURRENT_TIMESTAMP) as date,
          'Расход' as type,
          ex.category as category,
          ex.amount as amount,
          COALESCE(ex.description, '') as description
        FROM ${expenses} ex
      )
      SELECT * FROM ledger ORDER BY date DESC;
    `;

    const result = await db.execute(query);
    
    return result.rows.map(row => ({
      date: new Date(row.date as string | Date),
      type: row.type as 'Доход' | 'Расход',
      category: row.category as string,
      amount: Number(row.amount),
      description: row.description as string
    }));
  }
}
