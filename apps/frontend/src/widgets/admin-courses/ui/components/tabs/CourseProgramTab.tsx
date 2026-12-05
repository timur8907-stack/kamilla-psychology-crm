import React from 'react';
import { CourseItem, CourseProgramModule } from '@psychology-crm/shared';
import { Plus, Trash2, BookOpen } from 'lucide-react';
import { Button } from '@/src/shared/ui/Button';
import { Typography } from '@/src/shared/ui/Typography';

interface CourseProgramTabProps {
  formData: CourseItem;
  handleAddModule: () => void;
  handleUpdateModule: (index: number, updated: Partial<CourseProgramModule>) => void;
  handleRemoveModule: (index: number) => void;
}

export const CourseProgramTab: React.FC<CourseProgramTabProps> = ({
  formData,
  handleAddModule,
  handleUpdateModule,
  handleRemoveModule
}) => {
  return (
    <div className="space-y-4 max-w-2xl">
      <div className="flex items-center justify-between pb-2 border-b border-stone-100">
        <div>
          <Typography variant="h4" className="text-sm font-bold text-stone-800 m-0">
            Модули и темы программы
          </Typography>
          <p className="text-xs text-stone-500 mt-0.5">
            Отображаются в модальном окне подробностей курса для клиентов.
          </p>
        </div>
        <Button 
          type="button" 
          variant="outline" 
          size="sm" 
          onClick={handleAddModule}
          className="flex items-center gap-1.5 text-xs bg-stone-50 hover:bg-stone-100 text-stone-800"
        >
          <Plus size={14} /> Добавить модуль
        </Button>
      </div>

      {(!formData.programModules || formData.programModules.length === 0) ? (
        <div className="text-center py-10 px-4 rounded-2xl border border-dashed border-stone-200 bg-stone-50/60 space-y-2">
          <BookOpen size={28} className="mx-auto text-stone-300" />
          <div className="text-xs font-semibold text-stone-700">Программа пока не заполнена</div>
          <p className="text-[11px] text-stone-400 max-w-sm mx-auto">
            Для разовых лекций или разборов в записи программу заполнять необязательно. Если продукт состоит из нескольких тем, нажмите кнопку «Добавить модуль».
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {formData.programModules.map((module, idx) => (
            <div key={idx} className="p-4 bg-stone-50/80 rounded-2xl border border-stone-200 space-y-2 relative">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-stone-500 shrink-0">#{idx + 1}</span>
                <input
                  type="text"
                  value={module.title}
                  onChange={e => handleUpdateModule(idx, { title: e.target.value })}
                  className="flex-1 font-semibold text-xs sm:text-sm px-3 py-1.5 rounded-lg border border-stone-200 focus:outline-primary bg-white"
                  placeholder="Название модуля или темы..."
                />
                <button
                  type="button"
                  onClick={() => handleRemoveModule(idx)}
                  className="text-stone-400 hover:text-rose-600 p-1.5 rounded-md hover:bg-rose-50 transition-colors"
                  title="Удалить модуль"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <textarea
                value={module.description || ''}
                onChange={e => handleUpdateModule(idx, { description: e.target.value })}
                className="w-full text-xs px-3 py-2 rounded-lg border border-stone-200 focus:outline-primary resize-none h-16 bg-white"
                placeholder="Краткое содержание или перечень тезисов..."
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
