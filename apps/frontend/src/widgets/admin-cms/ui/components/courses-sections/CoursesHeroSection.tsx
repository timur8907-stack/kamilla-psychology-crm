import React from 'react';
import { HelpCircle, Eye } from 'lucide-react';
import { CoursesPageSectionContent } from '@psychology-crm/shared';

interface CoursesHeroSectionProps {
  data: CoursesPageSectionContent;
  onChange: <K extends keyof CoursesPageSectionContent>(field: K, value: CoursesPageSectionContent[K]) => void;
}

export const CoursesHeroSection: React.FC<CoursesHeroSectionProps> = ({
  data,
  onChange,
}) => {
  const descLength = (data.description || '').length;
  const wordCount = (data.description || '').trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="space-y-6">
      <div className="bg-stone-50 border border-stone-200 rounded-xl p-3.5 flex items-start gap-3">
        <HelpCircle className="w-4 h-4 text-stone-500 shrink-0 mt-0.5" />
        <p className="text-xs text-stone-600 leading-relaxed m-0">
          Заголовок H1 и вводный текст отображаются в шапке публичного каталога обучающих программ на странице <code className="bg-stone-200/70 px-1.5 py-0.5 rounded text-stone-800 font-mono text-[11px]">/courses</code>.
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
            Главный заголовок H1
          </label>
          <input
            type="text"
            className="w-full px-4 py-2.5 rounded-xl bg-stone-50/50 border border-stone-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm font-medium text-stone-900"
            value={data.title || ''}
            onChange={e => onChange('title', e.target.value)}
            placeholder="Курсы и обучающие программы"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider">
              Вводный текст
            </label>
            <span className="text-[11px] text-stone-400 font-mono">
              {wordCount} слов · {descLength} симв.
            </span>
          </div>
          <textarea
            className="w-full px-4 py-3 rounded-xl bg-stone-50/50 border border-stone-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm leading-relaxed text-stone-800 min-h-[100px] resize-y"
            value={data.description || ''}
            onChange={e => onChange('description', e.target.value)}
            placeholder="Обучающие материалы, видеокурсы, лекции и записи клинических разборов..."
          />
        </div>
      </div>
    </div>
  );
};
