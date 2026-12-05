import { Request, Response } from 'express';
import { db } from '@psychology-crm/db';
import { bookings, feedbacks } from '@psychology-crm/db';
import { eq, desc } from 'drizzle-orm';

export const submitFeedback = async (req: Request<{ bookingId: string }, {}, { rating: number; comment?: string }>, res: Response) => {
  try {
    const { bookingId } = req.params;
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 10) {
      return res.status(400).json({ error: 'Некорректная оценка' });
    }

    const targetBookings = await db.select().from(bookings).where(eq(bookings.id, bookingId));
    if (targetBookings.length === 0) {
      return res.status(404).json({ error: 'Запись не найдена' });
    }

    const existingFeedback = await db.select().from(feedbacks).where(eq(feedbacks.bookingId, bookingId));
    if (existingFeedback.length > 0) {
      return res.status(400).json({ error: 'Отзыв уже оставлен' });
    }

    await db.insert(feedbacks).values({
      bookingId,
      rating,
      comment
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сохранения отзыва' });
  }
};

export const getUserFeedbacks = async (req: Request<{ userId: string }>, res: Response) => {
  try {
    const userId = parseInt(req.params.userId, 10);
    if (isNaN(userId)) return res.status(400).json({ error: 'Invalid user ID' });

    // Join feedbacks with bookings where booking.userId === userId
    const results = await db.select({
      id: feedbacks.id,
      rating: feedbacks.rating,
      comment: feedbacks.comment,
      isPublic: feedbacks.isPublic,
      createdAt: feedbacks.createdAt,
      bookingDate: bookings.date,
      serviceName: bookings.serviceName
    })
    .from(feedbacks)
    .innerJoin(bookings, eq(feedbacks.bookingId, bookings.id))
    .where(eq(bookings.userId, userId))
    .orderBy(desc(feedbacks.createdAt));

    res.json(results);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка загрузки отзывов' });
  }
};

export const toggleFeedbackPublic = async (req: Request<{ id: string }, {}, { isPublic: boolean }>, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { isPublic } = req.body;
    
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid feedback ID' });

    await db.update(feedbacks).set({ isPublic }).where(eq(feedbacks.id, id));

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка обновления отзыва' });
  }
};
