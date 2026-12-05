import React from 'react';
import { CourseItem } from '@psychology-crm/shared';
import { ExternalLink } from 'lucide-react';

interface CourseMediaTabProps {
  formData: CourseItem;
  handleChange: (field: keyof CourseItem, value: any) => void;
}

export const CourseMediaTab: React.FC<CourseMediaTabProps> = ({
  formData,
  handleChange
}) => {
  return (
    <div className="space-y-5 max-w-2xl">
      <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80 text-xs text-amber-900 space-y-1">
        <div className="font-semibold flex items-center gap-1.5">
          <ExternalLink size={14} className="text-amber-700" />
          Автоматическая выдача в личном кабинете ученика
        </div>
        <p className="text-[11px] text-amber-800 leading-relaxed">
          После оплаты или ручной выдачи доступа клиент видит этот продукт в своем личном кабинете в разделе «Обучение». Плееры открываются прямо на сайте, а файлы — по ссылке в облаке.
        </p>
      </div>

      <div>
        <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
          Ссылка на облачные материалы (Яндекс.Диск / Google Drive)
        </label>
        <input
          type="text"
          value={formData.cloudLink || ''}
          onChange={e => handleChange('cloudLink', e.target.value)}
          className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:outline-primary text-xs sm:text-sm"
          placeholder="https://disk.yandex.ru/d/..."
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
          VK Video iframe URL (защищенный плеер)
        </label>
        <input
          type="text"
          value={formData.vkVideoUrl || ''}
          onChange={e => handleChange('vkVideoUrl', e.target.value)}
          className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:outline-primary text-xs sm:text-sm font-mono"
          placeholder="https://vk.com/video_ext.php?oid=...&id=...&hash=..."
        />
        <span className="text-[11px] text-stone-400 mt-1 block">
          Ссылка из кода для вставки видео ВКонтакте (видео проигрывается в закрытом плеере в ЛК).
        </span>
      </div>

      <div>
        <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
          YouTube Video ID (альтернативный плеер)
        </label>
        <input
          type="text"
          value={formData.youtubeVideoId || ''}
          onChange={e => handleChange('youtubeVideoId', e.target.value)}
          className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:outline-primary text-xs sm:text-sm font-mono"
          placeholder="Например: dQw4w9WgXcQ (только 11 символов ID)"
        />
      </div>
    </div>
  );
};
