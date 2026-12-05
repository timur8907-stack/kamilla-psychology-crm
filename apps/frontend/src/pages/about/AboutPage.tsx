import { useMemo } from 'react';
import { useCmsContent } from '@/src/entities/CMS';
import { useCourses } from '@/src/entities/Course';
import { useServices, useCustomSlots } from '@/src/entities/Session';
import { DiplomaItem, AboutBulletItem, SocialMediaWidget } from '@psychology-crm/shared';

import { Loader2, CheckCircle2 } from 'lucide-react';
import { Container } from '../../shared/ui/Container';
import { Typography } from '../../shared/ui/Typography';
import { DiplomasCarousel } from './DiplomasCarousel';
import { SocialsWidget } from './SocialsWidget';

export const AboutPage = () => {
  const { data: cmsContentData } = useCmsContent();
  const { data: coursesData } = useCourses();
  const { data: servicesData } = useServices();
  const { data: customSlotsData } = useCustomSlots();
  
  const isLoading = !cmsContentData && !coursesData && !servicesData && !customSlotsData;
  const cmsContent = cmsContentData;

  const about = cmsContent?.about;
  const diplomas: DiplomaItem[] = useMemo(() => about?.diplomas || [], [about?.diplomas]);
  const bullets: AboutBulletItem[] = useMemo(() => about?.aboutBullets || [], [about?.aboutBullets]);
  const socialMedias: SocialMediaWidget[] = useMemo(() => about?.socialMedias || [], [about?.socialMedias]);
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const visibleSocials = socialMedias.filter((s) => s.isVisible);

  return (
    <div className="min-h-screen bg-background py-16 md:py-24">
      <Container>
        {/* Header Section */}
        <div className="max-w-4xl mb-16">
          <Typography variant="small" className="text-primary font-bold tracking-widest uppercase mb-3 block">
            Обо мне
          </Typography>
          <Typography variant="h1" className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-foreground tracking-tight leading-none mb-6">
            Психотерапия, основанная на доказательном подходе и бережности
          </Typography>
          <div className="w-24 h-1 bg-primary rounded-full mb-8"></div>
        </div>

        {/* Bio Grid */}
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16 items-start mb-24">
          {about?.profileImageUrl && (
            <div className="w-full lg:w-1/3 flex-shrink-0">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl bg-stone-100 border border-stone-200/50 aspect-[3/4] max-w-md mx-auto lg:max-w-none">
                <img 
                  src={about.profileImageUrl} 
                  alt="Фотография психолога" 
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>
          )}
          
          <div className="flex-1 w-full">
            {about?.fullBio && (
              <Typography variant="body" className="text-muted text-lg leading-relaxed whitespace-pre-wrap">
                {about.fullBio}
              </Typography>
            )}
            
            {bullets.length > 0 && (
              <div className="mt-12 bg-stone-50/50 rounded-3xl p-8 md:p-10 border border-stone-100">
                <Typography variant="h3" className="mb-6 text-gray-900 font-bold">
                  Мои принципы и преимущества
                </Typography>
                <ul className="space-y-4">
                  {bullets.map((bullet) => (
                    <li key={bullet.id} className="flex items-start gap-4 text-gray-800 font-medium text-lg">
                      <CheckCircle2 className="w-6 h-6 text-primary flex-shrink-0 mt-0.5" />
                      {bullet.text}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <SocialsWidget visibleSocials={visibleSocials} />
          </div>
        </div>

        <DiplomasCarousel diplomas={diplomas} />
      </Container>
    </div>
  );
};
