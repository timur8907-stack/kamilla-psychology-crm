import React from 'react';
import { CMSContent } from '@/src/entities/CMS';

interface Props {
  formData: CMSContent;
  updateField: (field: keyof CMSContent['home'], value: any) => void;
}

export const QuoteSection = ({ formData, updateField }: Props) => {
  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1">
        Текст цитаты / девиза
      </label>
      <textarea 
        value={formData.home?.quote || ""}
        onChange={e => updateField('quote', e.target.value)}
        rows={3}
        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50/50 text-sm italic font-serif focus:outline-none focus:border-primary focus:bg-white resize-none transition-all" 
        placeholder="Введите цитату. Если оставить поле пустым, цитата не будет отображаться."
      />
      <p className="text-xs text-muted">
        Отображается курсивом перед блоком показателей на главной странице.
      </p>
    </div>
  );
};
