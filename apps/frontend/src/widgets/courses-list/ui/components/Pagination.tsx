import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  setCurrentPage: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({ currentPage, totalPages, setCurrentPage }) => {
  if (totalPages <= 1) return null;

  return (
    <div className="flex justify-center items-center gap-2 mt-8">
      <button
        type="button"
        disabled={currentPage === 1}
        onClick={() => {
          setCurrentPage(currentPage - 1);
          window.scrollTo({ top: document.getElementById('courses-section')?.offsetTop, behavior: 'smooth' });
        }}
        className="p-2 rounded-xl bg-white border border-stone-200 text-stone-600 hover:bg-stone-50 hover:text-stone-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronLeft size={20} />
      </button>
      
      <div className="flex items-center gap-1">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
          <button
            type="button"
            key={page}
            onClick={() => {
              setCurrentPage(page);
              window.scrollTo({ top: document.getElementById('courses-section')?.offsetTop, behavior: 'smooth' });
            }}
            className={`w-10 h-10 rounded-xl text-sm font-medium transition-colors ${
              currentPage === page
                ? 'bg-stone-900 text-white shadow-md'
                : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50 hover:text-stone-900'
            }`}
          >
            {page}
          </button>
        ))}
      </div>

      <button
        type="button"
        disabled={currentPage === totalPages}
        onClick={() => {
          setCurrentPage(currentPage + 1);
          window.scrollTo({ top: document.getElementById('courses-section')?.offsetTop, behavior: 'smooth' });
        }}
        className="p-2 rounded-xl bg-white border border-stone-200 text-stone-600 hover:bg-stone-50 hover:text-stone-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
};
