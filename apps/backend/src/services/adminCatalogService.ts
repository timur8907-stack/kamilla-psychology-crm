import { db, services, courses, servicePackages } from '@psychology-crm/db';
import { eq, inArray } from 'drizzle-orm';
import { ServiceItem, CourseItem } from "@psychology-crm/shared";
import crypto from 'crypto';

export class AdminCatalogService {
  static async updateServices(servicesData: (ServiceItem & { packages?: any[] })[]) {
    const existingServices = await db.select().from(services);
    const existingServiceIds = existingServices.map(s => s.id);
    const newServiceIds = servicesData.map(s => s.id).filter(id => id != null);

    const idsToDelete = existingServiceIds.filter(id => !newServiceIds.includes(id));

    if (idsToDelete.length > 0) {
      await db.delete(servicePackages).where(inArray(servicePackages.serviceId, idsToDelete));
      await db.delete(services).where(inArray(services.id, idsToDelete));
    }

    for (const service of servicesData) {
      const dbService = {
        id: service.id || crypto.randomUUID(),
        title: service.title,
        type: service.type || 'consultation',
        category: service.category || 'therapy',
        format: service.format || 'individual',
        maxCapacity: service.maxCapacity || null,
        preSessionInfo: service.preSessionInfo || 'none',
        preSessionPrompt: service.preSessionPrompt || null,
        durationMinutes: Number(service.durationMinutes) || 60,
        bufferMinutes: Number(service.bufferMinutes) || 0,
        price: Number(service.price) || 0,
        currency: service.currency || 'RUB',
        description: service.description || '',
        forWhom: service.forWhom || '',
        active: service.active !== undefined ? Boolean(service.active) : true,
        badge: service.badge && String(service.badge).trim().length > 0 ? String(service.badge).trim() : null,
        academicHours: Number(service.academicHours) || 0,
        scheduleRules: service.scheduleRules || []
      };

      if (!service.id) {
        await db.insert(services).values(dbService as any);
      } else {
        await db.insert(services).values(dbService as any)
          .onConflictDoUpdate({ target: services.id, set: dbService as any });
      }

      const serviceId = dbService.id;

      if (service.packages && service.packages.length > 0) {
        const packageIds = service.packages.map(p => p.id).filter(id => id != null);
        
        const currentPackages = await db.select().from(servicePackages).where(eq(servicePackages.serviceId, serviceId));
        const toDelete = currentPackages.filter(p => !packageIds.includes(p.id)).map(p => p.id);
        if (toDelete.length > 0) {
          await db.delete(servicePackages).where(inArray(servicePackages.id, toDelete));
        }

        for (const pkg of service.packages) {
          const dbPkg = {
            id: pkg.id || crypto.randomUUID(),
            serviceId: serviceId,
            title: pkg.title ? String(pkg.title).trim() : null,
            packageSize: Number(pkg.sessionsCount || pkg.packageSize || 0),
            discountPercent: Number(pkg.discountPercent || 0),
            validityDays: pkg.validityDays ? Number(pkg.validityDays) : null
          };
          
          await db.insert(servicePackages).values(dbPkg)
            .onConflictDoUpdate({ target: servicePackages.id, set: dbPkg });
        }
      } else {
        await db.delete(servicePackages).where(eq(servicePackages.serviceId, serviceId));
      }
    }
  }

  static async updateCourses(coursesData: CourseItem[]) {
    const existingCourses = await db.select().from(courses);
    const existingCourseIds = existingCourses.map(c => c.id);
    const newCourseIds = coursesData.map(c => c.id).filter(id => id != null);

    const idsToDelete = existingCourseIds.filter(id => !newCourseIds.includes(id));
    
    if (idsToDelete.length > 0) {
      await db.delete(courses).where(inArray(courses.id, idsToDelete));
    }

    for (const course of coursesData) {
      if (!course.id) {
        course.id = crypto.randomUUID();
        await db.insert(courses).values(course as any);
      } else {
        await db.insert(courses).values(course as any)
          .onConflictDoUpdate({ target: courses.id, set: course as any });
      }
    }
  }
}
