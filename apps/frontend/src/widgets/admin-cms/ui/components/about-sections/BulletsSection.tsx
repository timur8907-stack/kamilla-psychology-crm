import React from 'react';
import { Button } from '@/src/shared/ui/Button';
import { Plus, Trash2, ChevronUp, ChevronDown, CheckCircle2 } from 'lucide-react';
import { CMSContent } from '@psychology-crm/shared';

interface BulletsSectionProps {
  formData: CMSContent;
  handleAddBullet: () => void;
  handleRemoveBullet: (id: string) => void;
  updateBulletField: (id: string, value: string) => void;
  handleMoveBullet: (index: number, direction: 'up' | 'down') => void;
}

export const BulletsSection: React.FC<BulletsSectionProps> = ({
  formData,
  handleAddBullet,
  handleRemoveBullet,
  updateBulletField,
  handleMoveBullet,
}) => {
  const bullets = formData.about?.aboutBullets || [];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
            <CheckCircle2 size={16} className="text-primary" />
            Список принципов и преимуществ (с иконками-галочками)
          </label>
          <p className="text-xs text-muted-foreground mt-0.5">
            Отображается в виде маркированного списка в рамке под биографией.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleAddBullet}
          className="flex items-center gap-1.5 text-xs py-1.5 h-auto self-start sm:self-auto"
        >
          <Plus size={14} /> Добавить пункт
        </Button>
      </div>

      <div className="space-y-2.5">
        {bullets.map((bullet, index) => (
          <div
            key={bullet.id}
            className="flex items-center gap-2 p-2 rounded-2xl bg-stone-50/80 border border-stone-200/80 focus-within:border-primary/50 transition-colors"
          >
            {/* Index number */}
            <span className="w-6 text-center text-xs font-semibold text-stone-400 select-none">
              {index + 1}
            </span>

            {/* Input field */}
            <input
              type="text"
              value={bullet.text || ''}
              onChange={(e) => updateBulletField(bullet.id, e.target.value)}
              placeholder="Сформулируйте тезис (например: «Более 1000 часов клинической практики»)..."
              className="flex-1 px-3 py-2 text-sm rounded-xl border border-stone-200 bg-white focus:outline-none focus:border-primary transition-colors"
            />

            {/* Reorder controls */}
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => handleMoveBullet(index, 'up')}
                disabled={index === 0}
                title="Переместить выше"
                className="p-1.5 text-stone-400 hover:text-stone-700 disabled:opacity-30 disabled:hover:text-stone-400 rounded-lg hover:bg-stone-200/60 transition-colors"
              >
                <ChevronUp size={16} />
              </button>
              <button
                type="button"
                onClick={() => handleMoveBullet(index, 'down')}
                disabled={index === bullets.length - 1}
                title="Переместить ниже"
                className="p-1.5 text-stone-400 hover:text-stone-700 disabled:opacity-30 disabled:hover:text-stone-400 rounded-lg hover:bg-stone-200/60 transition-colors"
              >
                <ChevronDown size={16} />
              </button>
            </div>

            {/* Remove button */}
            <button
              type="button"
              onClick={() => handleRemoveBullet(bullet.id)}
              title="Удалить пункт"
              className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors shrink-0"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}

        {bullets.length === 0 && (
          <div className="text-center py-8 text-sm text-muted-foreground border-2 border-dashed border-stone-200 rounded-2xl bg-stone-50/50">
            Нет добавленных пунктов. Нажмите «Добавить пункт», чтобы зафиксировать ключевые принципы работы.
          </div>
        )}
      </div>
    </div>
  );
};
