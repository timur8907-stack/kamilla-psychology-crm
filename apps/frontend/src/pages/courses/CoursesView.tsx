import { useCmsContent } from '@/src/entities/CMS';
import { Loader2 } from 'lucide-react';
import { Container } from '../../shared/ui/Container';
import { Typography } from '../../shared/ui/Typography';
import { CoursesBoard } from '@/src/widgets/courses-list';
import { CoursesPageSectionContent } from '@psychology-crm/shared';

export const CoursesView = () => {
  const { data: cmsContentData, isLoading } = useCmsContent();
  const coursesPage: Partial<CoursesPageSectionContent> = cmsContentData?.coursesPage || {};

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="py-20">
      <Container>
        <Typography variant="h1">{coursesPage.title || 'Курсы и обучающие программы'}</Typography>
        <Typography variant="body" className="text-muted max-w-3xl mt-6 text-lg leading-relaxed mb-12">
          {coursesPage.description || 'Обучающие материалы, видеокурсы, лекции и записи клинических разборов в доказательных подходах.'}
        </Typography>
        
        <CoursesBoard />
      </Container>
    </div>
  );
};
