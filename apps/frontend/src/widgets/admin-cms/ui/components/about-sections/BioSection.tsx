import React from 'react';
import { CMSContent } from '@psychology-crm/shared';
import { ImageUploader } from '../ImageUploader';
import { FileText } from 'lucide-react';

interface BioSectionProps {
  formData: CMSContent;
  updateProfileImage: (value: string) => void;
  updateBio: (value: string) => void;
}

export const BioSection: React.FC<BioSectionProps> = ({ formData, updateProfileImage, updateBio }) => {
  const fullBio = formData.about?.fullBio || '';
  const profileImageUrl = formData.about?.profileImageUrl || '';

  const wordCount = fullBio.trim() ? fullBio.trim().split(/\s+/).length : 0;
  const charCount = fullBio.length;

  return (
    <div className="space-y-6">
      {/* Profile Photo */}
      <div className="bg-stone-50/50 p-4 sm:p-5 rounded-2xl border border-stone-200/80">
        <ImageUploader
          label="Фотография для биографии"
          description="Отображается на главной странице раздела «Обо мне». Рекомендуется портретная ориентация (3:4)."
          value={profileImageUrl}
          onChange={updateProfileImage}
          placeholder="https://..."
          aspectRatio="portrait"
        />
      </div>

      {/* Full Bio */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
            <FileText size={16} className="text-primary" />
            Полная биография
          </label>
          <span className="text-xs text-muted-foreground">
            {charCount} символов • {wordCount} слов
          </span>
        </div>
        <textarea
          value={fullBio}
          onChange={(e) => updateBio(e.target.value)}
          rows={10}
          placeholder="Расскажите о своем профессиональном пути, клиническом подходе, ценностях в работе и образовании..."
          className="w-full px-4 py-3 text-sm rounded-xl border border-border bg-stone-50 focus:bg-white focus:outline-none focus:border-primary leading-relaxed transition-colors resize-y min-h-[180px]"
        />
        <p className="text-xs text-muted-foreground">
          Текст форматируется с сохранением ваших переносов строк и абзацев на публичной витрине сайта.
        </p>
      </div>
    </div>
  );
};
