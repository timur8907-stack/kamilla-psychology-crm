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

      {/* Biography Text */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="flex items-center gap-1.5 text-sm font-medium text-foreground">
            <FileText size={16} className="text-primary" />
            Полная биография
          </label>
          <span className="text-[11px] text-stone-400 font-mono">
            {wordCount} слов · {charCount} симв.
          </span>
        </div>
        <textarea
          value={fullBio}
          onChange={(e) => updateBio(e.target.value)}
          placeholder="Расскажите о своем профессиональном пути, подходах и ценностях..."
          className="w-full px-4 py-3 text-sm rounded-xl border border-stone-200 bg-stone-50/50 focus:bg-white focus:outline-none focus:border-primary transition-all min-h-[200px] resize-y leading-relaxed"
        />
        <p className="text-[11px] text-stone-400 mt-1.5">
          Рекомендуемый объем: 150–250 слов. Текст отображается на странице «Обо мне» под фотографией.
        </p>
      </div>
    </div>
  );
};
