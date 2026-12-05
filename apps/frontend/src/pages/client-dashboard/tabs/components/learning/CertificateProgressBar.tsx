import React from 'react';
import { Typography } from '@/src/shared/ui/Typography';

interface CertificateProgressBarProps {
  accumulatedHours: number;
  targetHours: number;
}

export const CertificateProgressBar: React.FC<CertificateProgressBarProps> = ({
  accumulatedHours,
  targetHours,
}) => {
  return (
    <div className="bg-white p-6 rounded-3xl border border-border shadow-xs">
      <div className="flex items-center justify-between mb-2">
        <Typography variant="h3" className="text-base font-bold text-stone-900 m-0">
          Прогресс до сертификата от Камиллы
        </Typography>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/10 text-primary">
          {accumulatedHours} / {targetHours} ак. ч.
        </span>
      </div>
      <div className="flex justify-between text-xs text-muted mb-2">
        <span>Набрано: {accumulatedHours} ак. часов</span>
        <span>Цель: {targetHours} ак. часов</span>
      </div>
      <div className="w-full bg-stone-100 rounded-full h-2.5 overflow-hidden">
        <div 
          className="bg-primary h-2.5 rounded-full transition-all duration-1000 ease-out" 
          style={{ width: `${Math.min(((accumulatedHours) / targetHours) * 100, 100)}%` }}
        ></div>
      </div>
    </div>
  );
};
