import { ReactNode } from 'react';
import { Typography } from '@/src/shared/ui/Typography';
import { CourseItem } from '@psychology-crm/shared';

interface CourseCardProps {
  course: CourseItem;
  actionSlot?: ReactNode;
}

export const CourseCard = ({ course, actionSlot }: CourseCardProps) => {
  const productType = course.productType || 'Курс';

  return (
    <div className="flex flex-col h-full p-6 rounded-3xl border border-border bg-white shadow-sm hover:shadow-md transition-all duration-200">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-semibold rounded-full">
            {productType}
          </span>
          <span className="px-2.5 py-0.5 bg-stone-100 text-stone-600 text-xs font-medium rounded-full">
            {course.category}
          </span>
        </div>
        <span className="text-xs font-medium text-muted shrink-0">{course.format}</span>
      </div>
      
      <div className="flex-1">
        <Typography variant="h2" className="text-stone-900 text-xl font-bold mb-1.5 line-clamp-2 leading-snug">
          {course.title}
        </Typography>
        {course.subtitle && (
          <Typography variant="h3" className="text-stone-600 text-sm font-medium mb-3 line-clamp-2">
            {course.subtitle}
          </Typography>
        )}
        <Typography variant="body" className="text-sm text-stone-500 mb-6 line-clamp-3 leading-relaxed">
          {course.description}
        </Typography>
      </div>

      <div className="pt-5 border-t border-stone-100 mt-auto">
        <div className="flex items-end justify-between mb-5">
          <div>
            <div className="text-2xl font-bold text-stone-900">{course.price > 0 ? `${course.price.toLocaleString('ru-RU')} ₽` : 'Бесплатно'}</div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-stone-500 mt-0.5">
              <span>{course.duration}</span>
              <span>•</span>
              <span className={course.accessDurationDays ? 'text-amber-700 font-semibold' : 'text-stone-600'}>
                {course.accessDurationDays ? `Доступ ${course.accessDurationDays} дн.` : 'Доступ навсегда'}
              </span>
            </div>
          </div>
          <div className="text-right max-w-[50%]">
            <Typography variant="small" className="text-stone-500 block truncate">
              {course.targetAudience}
            </Typography>
            {course.academicHours > 0 && (
              <span className="text-[11px] font-semibold text-primary">
                {course.academicHours} ак. часов
              </span>
            )}
          </div>
        </div>
        {actionSlot}
      </div>
    </div>
  );
};
