import { fromZonedTime, formatInTimeZone } from 'date-fns-tz';
import { db } from '@psychology-crm/db';
import { users, courses, enrollments, clientCertificates } from '@psychology-crm/db';
import { eq, and } from 'drizzle-orm';
import {  } from "@psychology-crm/shared";
import crypto from 'crypto';


export async function completeCourse(clientId: number, courseId: string): Promise<{ success: boolean; error?: string; client?: any }> {
  try {
    const clientRows = await db.select().from(users).where(eq(users.id, clientId));
    if (clientRows.length === 0) {
      return { success: false, error: 'not found' };
    }
    
    const client = clientRows[0];
    
    const courseRows = await db.select().from(courses).where(eq(courses.id, courseId));
    if (courseRows.length === 0) {
      return { success: false, error: 'Course not found' };
    }
    const course = courseRows[0];
    
    // Check if already enrolled and completed
    const existingEnrollments = await db.select().from(enrollments).where(
      and(eq(enrollments.userId, clientId), eq(enrollments.courseId, courseId))
    );

    if (existingEnrollments.length > 0) {
      const enrollment = existingEnrollments[0];
      if (enrollment.expiresAt && new Date(enrollment.expiresAt).getTime() <= Date.now()) {
        // Деактивируем запись при попытке действия
        await db.update(enrollments).set({ isActive: false }).where(eq(enrollments.id, enrollment.id)).catch(() => {});
        return { success: false, error: 'Срок действия доступа к данному курсу истек' };
      }
      if (enrollment.progressPercent === 100) {
        return { success: false, error: 'Course already completed' };
      }
      // Update existing enrollment
      await db.update(enrollments).set({
        progressPercent: 100,
        completedAt: new Date()
      }).where(eq(enrollments.id, enrollment.id));
    } else {
      // Create new enrollment as completed
      const expiresAt = course.accessDurationDays && course.accessDurationDays > 0
        ? new Date(Date.now() + course.accessDurationDays * 86400000)
        : null;

      await db.insert(enrollments).values({
        id: `enr-${crypto.randomUUID()}`,
        userId: clientId,
        courseId: courseId,
        progressPercent: 100,
        completedAt: new Date(),
        enrolledAt: new Date(),
        expiresAt: expiresAt,
        isActive: true
      });
    }
    
    let currentHours = client.accumulatedHours || 0;
    currentHours += (course.academicHours || 0);

    const updatedUser = await db.update(users).set({
      accumulatedHours: currentHours
    }).where(eq(users.id, clientId)).returning();
    
    return { success: true, client: updatedUser[0] };
  } catch (error) {
    console.error("Complete course error:", error);
    return { success: false, error: 'Failed to complete course' };
  }
}

export const getCertificateInfo = async (clientId: number, certId: string) => {
  const clientRows = await db.select().from(users).where(eq(users.id, clientId));
  if (clientRows.length === 0) {
    return { error: 'not found', status: 404 };
  }
  const client = clientRows[0];
  
  let certificates: any[] = [];
  const notesObj = (client.notes as Record<string, any>) || {};
  if (notesObj.certificates) {
    certificates = notesObj.certificates;
  }
  
  const certificate = certificates.find(c => c.id === certId);
  if (!certificate) {
    return { error: 'Certificate not found', status: 404 };
  }
  
  return { certificate, clientName: client.name || "Студент" };
};
