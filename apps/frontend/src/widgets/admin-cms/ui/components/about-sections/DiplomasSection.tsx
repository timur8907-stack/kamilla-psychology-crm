import React from 'react';
import { Button } from '@/src/shared/ui/Button';
import { Plus, Trash2, ChevronUp, ChevronDown, Award, GraduationCap } from 'lucide-react';
import { CMSContent, DiplomaItem } from '@psychology-crm/shared';
import { ImageUploader } from '../ImageUploader';

interface DiplomasSectionProps {
  formData: CMSContent;
  handleAddDiploma: () => void;
  handleRemoveDiploma: (id: string) => void;
  updateDiplomaField: <K extends keyof DiplomaItem>(
    id: string,
    field: K,
    value: DiplomaItem[K]
  ) => void;
  handleMoveDiploma: (index: number, direction: 'up' | 'down') => void;
}

const COMMON_BADGES = [
  'Высшее образование',
  'Повышение квалификации',
  'Проф. переподготовка',
  'Специализация',
  'Супервизия',
  'Сертификация',
];

export const DiplomasSection: React.FC<DiplomasSectionProps> = ({
  formData,
  handleAddDiploma,
  handleRemoveDiploma,
  updateDiplomaField,
  handleMoveDiploma,
}) => {
  const diplomas = formData.about?.diplomas || [];

  // Collect unique existing badges to offer as quick suggestions
  const suggestedBadges = Array.from(
    new Set([
      ...COMMON_BADGES,
      ...diplomas.map(d => d.badge).filter(Boolean),
    ])
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
            <GraduationCap size={16} className="text-primary" />
            Дипломы, сертификаты и образование
          </label>
          <p className="text-xs text-muted-foreground mt-0.5">
            Документы выводятся в интерактивной карусели с полноэкранным увеличением (Lightbox) и фильтрами по категориям.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleAddDiploma}
          className="flex items-center gap-1.5 text-xs py-1.5 h-auto self-start sm:self-auto"
        >
          <Plus size={14} /> Добавить диплом
        </Button>
      </div>

      <div className="space-y-5">
        {diplomas.map((diploma, index) => (
          <div
            key={diploma.id}
            className="p-5 rounded-2xl border border-stone-200/90 bg-stone-50/50 shadow-xs relative transition-all"
          >
            {/* Header: counter, order buttons, delete button */}
            <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-stone-200/60">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-primary/10 text-primary flex items-center gap-1">
                  <Award size={13} />
                  Документ #{index + 1}
                </span>
                {diploma.badge && (
                  <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-stone-200 text-stone-700">
                    {diploma.badge}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                {/* Reorder */}
                <button
                  type="button"
                  onClick={() => handleMoveDiploma(index, 'up')}
                  disabled={index === 0}
                  title="Переместить выше"
                  className="p-1.5 text-stone-400 hover:text-stone-700 disabled:opacity-30 rounded-lg hover:bg-stone-200/60 transition-colors"
                >
                  <ChevronUp size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => handleMoveDiploma(index, 'down')}
                  disabled={index === diplomas.length - 1}
                  title="Переместить ниже"
                  className="p-1.5 text-stone-400 hover:text-stone-700 disabled:opacity-30 rounded-lg hover:bg-stone-200/60 transition-colors"
                >
                  <ChevronDown size={16} />
                </button>

                <div className="w-px h-4 bg-stone-200 mx-1" />

                {/* Remove */}
                <button
                  type="button"
                  onClick={() => handleRemoveDiploma(diploma.id)}
                  title="Удалить диплом"
                  className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Title */}
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Название диплома / программы *
                </label>
                <input
                  type="text"
                  value={diploma.title || ''}
                  onChange={(e) => updateDiplomaField(diploma.id, 'title', e.target.value)}
                  placeholder="Например: Психологическое консультирование и схема-терапия"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-stone-200 bg-white focus:outline-none focus:border-primary transition-colors font-medium"
                />
              </div>

              {/* Institution */}
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Учебное заведение / Институт
                </label>
                <input
                  type="text"
                  value={diploma.institution || ''}
                  onChange={(e) => updateDiplomaField(diploma.id, 'institution', e.target.value)}
                  placeholder="Например: Московский Институт Схема-терапии"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-stone-200 bg-white focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              {/* Badge / Category */}
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Категория (бейдж фильтрации)
                </label>
                <input
                  type="text"
                  value={diploma.badge || ''}
                  onChange={(e) => updateDiplomaField(diploma.id, 'badge', e.target.value)}
                  placeholder="Например: Высшее образование"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-stone-200 bg-white focus:outline-none focus:border-primary transition-colors"
                />
                {/* Quick Suggestion Chips */}
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {suggestedBadges.slice(0, 6).map((badge) => (
                    <button
                      key={badge}
                      type="button"
                      onClick={() => updateDiplomaField(diploma.id, 'badge', badge)}
                      className={`text-[11px] px-2 py-0.5 rounded-md border transition-colors ${
                        diploma.badge === badge
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-white text-stone-600 border-stone-200 hover:border-stone-300'
                      }`}
                    >
                      {badge}
                    </button>
                  ))}
                </div>
              </div>

              {/* Year */}
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Год получения / период
                </label>
                <input
                  type="text"
                  value={diploma.year || ''}
                  onChange={(e) => updateDiplomaField(diploma.id, 'year', e.target.value)}
                  placeholder="Например: 2023 или 2019-2023"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-stone-200 bg-white focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              {/* Academic Hours */}
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Академические часы
                </label>
                <input
                  type="text"
                  value={diploma.hours || ''}
                  onChange={(e) => updateDiplomaField(diploma.id, 'hours', e.target.value)}
                  placeholder="Например: 120 ак. часов"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-stone-200 bg-white focus:outline-none focus:border-primary transition-colors"
                />
              </div>

              {/* Diploma Image / Certificate scan upload */}
              <div className="md:col-span-2 pt-1">
                <ImageUploader
                  label="Скан или фотография диплома"
                  description="Файл будет оптимизирован и доступен посетителям для полноэкранного просмотра в карусели документов."
                  value={diploma.imageUrl || ''}
                  onChange={(url) => updateDiplomaField(diploma.id, 'imageUrl', url)}
                  aspectRatio="landscape"
                  compact
                />
              </div>
            </div>
          </div>
        ))}

        {diplomas.length === 0 && (
          <div className="text-center py-10 text-sm text-muted-foreground border-2 border-dashed border-stone-200 rounded-2xl bg-stone-50/50">
            Список дипломов пуст. Нажмите «Добавить диплом», чтобы загрузить сертификаты об образовании и повышении квалификации.
          </div>
        )}
      </div>
    </div>
  );
};
