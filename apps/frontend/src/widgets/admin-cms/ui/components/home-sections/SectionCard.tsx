import React, { ReactNode } from 'react';
import { ChevronDown, LucideIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SectionCardProps {
  id: string;
  title: string;
  description?: string;
  icon: LucideIcon;
  badge?: ReactNode;
  toggle?: {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label?: string;
  };
  isOpen: boolean;
  onToggle: () => void;
  children: ReactNode;
}

export const SectionCard: React.FC<SectionCardProps> = ({
  id,
  title,
  description,
  icon: Icon,
  badge,
  toggle,
  isOpen,
  onToggle,
  children,
}) => {
  return (
    <div 
      id={`section-card-${id}`}
      className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
        isOpen 
          ? 'bg-white border-stone-300 shadow-sm' 
          : 'bg-stone-50/70 border-stone-200 hover:border-stone-300 hover:bg-stone-50'
      }`}
    >
      {/* Header */}
      <div 
        className="flex items-center justify-between p-4 sm:p-5 cursor-pointer select-none gap-3"
        onClick={onToggle}
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
            isOpen ? 'bg-primary/10 text-primary' : 'bg-stone-200/60 text-stone-600'
          }`}>
            <Icon size={20} />
          </div>
          
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="text-base font-semibold text-foreground m-0">
                {title}
              </h3>
              {badge}
            </div>
            {description && (
              <p className="text-xs text-muted mt-0.5 truncate max-w-md hidden sm:block">
                {description}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0" onClick={e => e.stopPropagation()}>
          {toggle && (
            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-stone-600 select-none px-2 py-2 -mx-2">
              <input
                type="checkbox"
                checked={toggle.checked}
                onChange={e => toggle.onChange(e.target.checked)}
                className="w-4 h-4 accent-primary rounded cursor-pointer"
              />
              <span className="hidden sm:inline">{toggle.label || 'Включен'}</span>
            </label>
          )}
          <button
            type="button"
            onClick={onToggle}
            className="p-3 -m-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-200/50 rounded-lg transition-transform duration-200"
            aria-label={isOpen ? 'Свернуть' : 'Развернуть'}
          >
            <ChevronDown 
              size={18} 
              className={`transition-transform duration-200 ${isOpen ? 'rotate-180 text-foreground' : ''}`} 
            />
          </button>
        </div>
      </div>

      {/* Body */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="p-4 sm:p-6 pt-2 border-t border-stone-100 bg-white space-y-6">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
