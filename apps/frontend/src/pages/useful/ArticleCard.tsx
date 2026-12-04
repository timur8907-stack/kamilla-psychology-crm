import { Link } from 'react-router-dom';
import { BookOpen, FileText, ExternalLink, Download, Clock } from 'lucide-react';

export const ArticleCard = ({ item }: { item: any }) => {
  const isInternal = item.type === 'Внутренняя статья' || (!item.type && item.slug);
  const isPdf = item.type === 'PDF памятка / Чек-лист';
  const href = isInternal && item.slug 
    ? `/useful/${item.slug}` 
    : (item.fileUrl || item.link || '#');

  const cardContent = (
    <div className="flex flex-col h-full">
      {/* Cover Image */}
      {item.imageUrl && (
        <div className="w-full h-40 rounded-xl overflow-hidden mb-4 bg-stone-100 relative shrink-0">
          <img 
            src={item.imageUrl} 
            alt={item.title} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
          />
        </div>
      )}

      {/* Top Row: Format & Category & ReadTime */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {isInternal ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-primary bg-primary/10 px-2.5 py-0.5 rounded-lg">
              <BookOpen size={12} /> Статья
            </span>
          ) : isPdf ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-lg border border-rose-200">
              <FileText size={12} /> PDF Памятка
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-stone-600 bg-stone-100 px-2.5 py-0.5 rounded-lg">
              <ExternalLink size={12} /> Ссылка
            </span>
          )}

          {item.category && (
            <span className="text-[11px] text-stone-500 font-medium px-2 py-0.5 bg-stone-100 rounded-lg">
              {item.category}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-[11px] text-stone-400">
          {item.publishedAt && (
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              {new Date(item.publishedAt).toLocaleDateString('ru-RU')}
            </span>
          )}
          {item.readTime && (
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <Clock size={11} /> {item.readTime}
            </span>
          )}
        </div>
      </div>

      {/* Title */}
      <h3 className="text-base sm:text-lg font-bold text-stone-900 group-hover:text-primary transition-colors leading-snug mb-2 line-clamp-2">
        {item.title}
      </h3>

      {/* Excerpt */}
      <p className="text-xs text-stone-500 line-clamp-3 leading-relaxed mb-4 flex-1">
        {item.excerpt}
      </p>

      {/* Bottom CTA Action Bar */}
      <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs font-semibold text-primary">
        {isInternal ? (
          <span>Читать полностью →</span>
        ) : isPdf ? (
          <span className="inline-flex items-center gap-1 text-rose-600">
            <Download size={13} /> Скачать памятку
          </span>
        ) : (
          <span className="inline-flex items-center gap-1">
            Перейти к материалу <ExternalLink size={12} />
          </span>
        )}
      </div>
    </div>
  );

  const cardClass = "group block p-6 rounded-3xl border border-stone-200/80 bg-white shadow-xs hover:shadow-md transition-all hover:border-stone-300 flex flex-col justify-between";

  return isInternal ? (
    <Link to={href} className={cardClass}>
      {cardContent}
    </Link>
  ) : (
    <a 
      href={href} 
      target="_blank" 
      rel="noopener noreferrer" 
      className={cardClass}
    >
      {cardContent}
    </a>
  );
};
