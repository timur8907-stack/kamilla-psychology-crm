import { ChevronRight, MessageCircle, Play, FileText, Music, Mic, Link as LinkIcon } from 'lucide-react';
import { SocialMediaWidget } from '@psychology-crm/shared';
import { Typography } from '../../shared/ui/Typography';

const SocialIcon = ({ platform }: { platform: string }) => {
  switch (platform) {
    case 'telegram':
      return <MessageCircle className="w-8 h-8 text-[#0088cc]" />;
    case 'youtube':
    case 'rutube':
    case 'video':
      return <Play className="w-8 h-8 text-[#FF0000]" />;
    case 'vk':
      return <MessageCircle className="w-8 h-8 text-[#0077FF]" />;
    case 'dzen':
      return <FileText className="w-8 h-8 text-[#000000]" />;
    case 'yandex-music':
      return <Music className="w-8 h-8 text-[#FFCC00]" />;
    case 'podcast':
      return <Mic className="w-8 h-8 text-primary" />;
    case 'blog':
      return <FileText className="w-8 h-8 text-primary" />;
    case 'link':
    default:
      return <LinkIcon className="w-8 h-8 text-primary" />;
  }
};

export const SocialsWidget = ({ visibleSocials }: { visibleSocials: SocialMediaWidget[] }) => {
  if (visibleSocials.length === 0) return null;

  return (
    <div className="mt-12">
      <Typography variant="h3" className="mb-6 text-gray-900 font-bold">
        Медиа и сообщество
      </Typography>
      <div className={`grid gap-4 ${visibleSocials.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
        {visibleSocials.map((social) => (
          <a
            key={social.id}
            href={social.url || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col p-6 rounded-3xl bg-stone-50 hover:bg-stone-100 border border-stone-100 transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-white rounded-2xl shadow-sm border border-stone-100 group-hover:scale-110 transition-transform">
                <SocialIcon platform={social.platform} />
              </div>
              <div className="w-8 h-8 rounded-full bg-stone-200/50 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                <ChevronRight className="w-5 h-5 text-stone-400 group-hover:text-white" />
              </div>
            </div>
            <Typography variant="h4" className="text-gray-900 mb-1 font-bold group-hover:text-primary transition-colors">
              {social.title}
            </Typography>
            {social.description && (
              <Typography variant="body" className="text-stone-500 text-sm line-clamp-2">
                {social.description}
              </Typography>
            )}
          </a>
        ))}
      </div>
    </div>
  );
};
