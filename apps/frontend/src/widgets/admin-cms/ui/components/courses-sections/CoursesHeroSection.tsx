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
            placeholder="Курсы, лекции и материалы"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-stone-700 uppercase tracking-wider">
              Вводное описание каталога
            </label>
            <span className="text-[11px] font-mono text-stone-500">
              {descLength} симв. · {wordCount} слов
            </span>
          </div>
          <textarea
            className="w-full px-4 py-3 rounded-xl bg-stone-50/50 border border-stone-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm leading-relaxed text-stone-800 min-h-[95px] resize-y"
            value={data.description || ''}
            onChange={e => onChange('description', e.target.value)}
            placeholder="Обучающие программы, видеокурсы, вебинары и практические материалы для начинающих и практикующих специалистов..."
          />
        </div>
      </div>

      {/* Live Preview */}
      <div className="p-4 bg-stone-50 border border-stone-200 rounded-2xl">
        <div className="flex items-center gap-2 mb-2">
          <Eye className="w-4 h-4 text-stone-500" />
          <span className="text-xs font-bold text-stone-700 uppercase tracking-wider">
            Предпросмотр шапки на витрине /courses
          </span>
        </div>
        <div className="p-4 bg-white rounded-xl border border-stone-200/80">
          <h2 className="text-xl font-bold text-stone-900 m-0">
            {data.title || 'Курсы и программы'}
          </h2>
          <p className="text-sm text-stone-600 mt-2 mb-0 leading-relaxed max-w-2xl">
            {data.description || 'Описание обучающих программ пока не заполнено...'}
          </p>
        </div>
      </div>
    </div>
  );
};
