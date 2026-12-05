import React from 'react';
import { Button } from '@/src/shared/ui/Button';
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { CMSContent } from '@/src/entities/CMS';

interface Props {
  formData: CMSContent;
  handleAddStat: () => void;
  handleRemoveStat: (index: number) => void;
  handleMoveStat: (index: number, direction: 'up' | 'down') => void;
  updateStatField: (index: number, field: keyof NonNullable<CMSContent['home']>['stats'][0], value: any) => void;
}

export const StatsSection = ({ 
  formData, 
  handleAddStat, 
  handleRemoveStat, 
  handleMoveStat,
  updateStatField 
}: Props) => {
  const stats = formData.home?.stats || [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted">
          Рекомендуется от 2 до 4 показателей. Сетка на главной странице подстраивается автоматически.
        </p>
        <Button 
          variant="outline" 
          size="sm"
          onClick={handleAddStat} 
          className="flex items-center gap-1.5 text-xs py-1.5"
        >
          <Plus size={14} /> Добавить показатель
        </Button>
      </div>

      <div className="space-y-2">
        {stats.map((stat, index) => (
          <div 
            key={index} 
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 p-2.5 rounded-xl border border-stone-200 bg-stone-50/50 hover:bg-stone-50 hover:border-stone-300 transition-colors"
          >
            <div className="flex items-center justify-between sm:justify-start gap-2 shrink-0">
              <span className="w-6 h-6 rounded-md bg-stone-200/70 text-stone-600 font-semibold text-xs flex items-center justify-center">
                {index + 1}
              </span>

              <div className="flex items-center gap-0.5 sm:order-last">
                <button 
                  type="button"
                  onClick={() => handleMoveStat(index, 'up')}
                  disabled={index === 0}
                  title="Переместить выше"
                  className="p-1 text-stone-400 hover:text-stone-700 rounded disabled:opacity-20 transition-colors"
                >
                  <ArrowUp size={14} />
                </button>
                <button 
                  type="button"
                  onClick={() => handleMoveStat(index, 'down')}
                  disabled={index === stats.length - 1}
                  title="Переместить ниже"
                  className="p-1 text-stone-400 hover:text-stone-700 rounded disabled:opacity-20 transition-colors"
                >
                  <ArrowDown size={14} />
                </button>
              </div>
            </div>

            <div className="w-full sm:w-36 shrink-0">
              <input 
                value={stat.value || ""}
                onChange={e => updateStatField(index, 'value', e.target.value)}
                placeholder="Значение (5+, 100%)"
                className="w-full px-3 py-1.5 rounded-lg border border-stone-200 bg-white text-sm font-semibold text-primary focus:outline-none focus:border-primary" 
              />
            </div>

            <div className="flex-1 w-full">
              <input 
                value={stat.label || ""}
                onChange={e => updateStatField(index, 'label', e.target.value)}
                placeholder="Подпись (лет практики, клиентских часов)"
                className="w-full px-3 py-1.5 rounded-lg border border-stone-200 bg-white text-sm focus:outline-none focus:border-primary" 
              />
            </div>

            <div className="shrink-0 self-end sm:self-center">
              <button 
                type="button"
                onClick={() => handleRemoveStat(index)}
                title="Удалить"
                className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
        
        {stats.length === 0 && (
          <div className="text-center py-6 text-stone-400 border border-dashed border-stone-200 rounded-xl bg-stone-50/50 text-xs">
            Показатели не добавлены. Блок на главной странице будет скрыт.
          </div>
        )}
      </div>
    </div>
  );
};
