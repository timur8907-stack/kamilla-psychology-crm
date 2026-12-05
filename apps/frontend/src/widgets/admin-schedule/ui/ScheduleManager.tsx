import { useCmsContent } from '@/src/entities/CMS';
import { useCourses } from '@/src/entities/Course';
import { useServices } from '@/src/entities/Session';
import { Loader2 } from 'lucide-react';
import { UpcomingSessions } from './components/UpcomingSessions';
import { SlotBlocker } from './components/SlotBlocker';
import { WaitlistPanel } from './components/WaitlistPanel';

export const ScheduleManager = () => {
  const { data: cmsContentData } = useCmsContent();
  const { data: coursesData } = useCourses();
  const { data: servicesData } = useServices();

  const isLoading = !cmsContentData && !coursesData && !servicesData;

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }
    
  return (
    <div className="grid lg:grid-cols-3 gap-6 h-full">
      <div className="lg:col-span-2 space-y-6">
        <UpcomingSessions />
        <SlotBlocker />
      </div>
      <div>
        <WaitlistPanel />
      </div>
    </div>
  );
};
