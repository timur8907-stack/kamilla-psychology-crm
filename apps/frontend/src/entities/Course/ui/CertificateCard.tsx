import { ReactNode } from 'react';
import { Typography } from '@/src/shared/ui/Typography';
import { Certificate } from '@/src/shared/types';

interface CertificateCardProps {
  certificate: Certificate;
  downloadSlot?: ReactNode;
}

export const CertificateCard = ({ certificate, downloadSlot }: CertificateCardProps) => {
  return (
    <div className="bg-white p-6 rounded-3xl border border-border shadow-sm flex flex-col justify-between h-full">
      <div>
        <div className="flex justify-between items-start mb-4">
          <span className="px-3 py-1 text-xs font-medium rounded-full bg-emerald-50 text-emerald-600">
            Выдан {certificate.date}
          </span>
        </div>
        <Typography variant="h3" className="mb-2 line-clamp-2">Программа повышения квалификации</Typography>
        <div className="text-muted text-sm mb-6 flex flex-col gap-2">
          <div><strong>Курс:</strong> <br/> {certificate.courseNames}</div>
          <div><strong>Объем:</strong> {certificate.academicHours} акад. часов</div>
          <div className="font-mono text-xs mt-2 text-stone-400">ID: {certificate.id}</div>
        </div>
      </div>
      
      <div className="pt-4 mt-auto">
        {downloadSlot}
      </div>
    </div>
  );
};
