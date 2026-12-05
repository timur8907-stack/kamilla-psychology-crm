import React from 'react';
import { Sparkles, Info } from 'lucide-react';
import { TherapySectionContent } from '@psychology-crm/shared';

interface TherapyHeroSectionProps {
  data: TherapySectionContent;
  onChange: <K extends keyof TherapySectionContent>(field: K, value: TherapySectionContent[K]) => void;
}

export const TherapyHeroSection: React.FC<TherapyHeroSectionProps> = ({ data, onChange }) => {
  const introLength = data.intro?.length || 0;
  const introWords = data.intro?.trim() ? data.intro.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-5">
      <div className="bg-stone-50 border border-stone-200 rounded-xl p-3.5 flex items-start gap-3">
        <Info className="w-4 h-4 text-stone-500 shrink-0 mt-0.5" />
        <p className="text-xs text-stone-600 leading-relaxed m-0">
          Данные этого блока формируют первый экран страницы <code className="bg-stone-200/70 px-1.5 py-0.5 rounded text-stone-800 font-mono text-[11px]">/therapy</code>. 
          Четкий заголовок и доверительный вводный абзац помогают посетителю сориентироваться в вашем профиле и методике.
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
            Главный заголовок страницы
          </label>
          <input
            type="text"
            className="w-full px-4 py-2.5 rounded-xl bg-stone-50/50 border border-stone-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm font-medium text-stone-900"
            value={data.title || ''}
            onChange={e => onChange('title', e.target.value)}
            placeholder="Личная терапия"
          />
          <p className="text-[11px] text-stone-400 mt-1">
            Обычно используется: «Личная терапия», «Индивидуальные консультации» или «Психотерапевтическая помощь».
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider">
              Вводный текст и описание подхода
            </label>
            <span className="text-[11px] text-stone-400 font-mono">
              {introWords} слов · {introLength} симв.
            </span>
          </div>
          <textarea
            className="w-full px-4 py-3 rounded-xl bg-stone-50/50 border border-stone-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm leading-relaxed text-stone-800 min-h-[120px] resize-y"
            value={data.intro || ''}
            onChange={e => onChange('intro', e.target.value)}
            placeholder="Индивидуальная психотерапевтическая помощь для взрослых. Помогаю обрести внутреннюю опору, бережно исследовать причины эмоционального напряжения и выстроить здоровые отношения с собой и окружающими..."
          />
          <p className="text-[11px] text-stone-400 mt-1">
            Рекомендуемый объем: 2–4 предложения (150–350 символов) для комфортного восприятия на мобильных устройствах и десктопе.
          </p>
        </div>
      </div>
    </div>
  );
};
