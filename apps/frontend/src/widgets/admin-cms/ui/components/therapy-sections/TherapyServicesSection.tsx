import React from 'react';
import { ExternalLink, HelpCircle, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TherapySectionContent } from '@psychology-crm/shared';

interface TherapyServicesSectionProps {
  data: TherapySectionContent;
  onChange: <K extends keyof TherapySectionContent>(field: K, value: TherapySectionContent[K]) => void;
}

export const TherapyServicesSection: React.FC<TherapyServicesSectionProps> = ({
  data,
  onChange,
}) => {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
            Заголовок секции услуг
          </label>
          <input
            type="text"
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50/50 border border-stone-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm font-medium text-stone-900"
            value={data.servicesTitle || ''}
            onChange={e => onChange('servicesTitle', e.target.value)}
            placeholder="Услуги и стоимость"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
            Подзаголовок секции (опционально)
          </label>
          <input
            type="text"
            className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50/50 border border-stone-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-sm text-stone-800"
            value={data.servicesSubtitle || ''}
            onChange={e => onChange('servicesSubtitle', e.target.value)}
            placeholder="Индивидуальный подбор формата и графика встреч"
          />
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-primary/5 border border-primary/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-primary/10 text-primary shrink-0 mt-0.5 sm:mt-0">
            <Layers size={18} />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-foreground m-0">
              Управление тарифами, ценами и пакетами
            </h4>
            <p className="text-xs text-stone-600 mt-1 leading-relaxed max-w-xl">
              Сами карточки услуг, стоимость, продолжительность сессий, валюта и пакетные тарифы настраиваются в специализированном разделе CRM. На странице они выводятся автоматически.
            </p>
          </div>
        </div>

        <Link
          to="/admin/services"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-stone-50 text-stone-800 border border-stone-200 text-xs font-semibold shadow-xs transition-all shrink-0 self-end sm:self-auto"
        >
          <span>Перейти в «Услуги»</span>
          <ExternalLink size={13} className="text-stone-400" />
        </Link>
      </div>
    </div>
  );
};
