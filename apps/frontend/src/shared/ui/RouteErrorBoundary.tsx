import React from 'react';
import { useRouteError } from 'react-router-dom';
import { RefreshCw, AlertTriangle, Home } from 'lucide-react';
import { Button } from './Button';

export const RouteErrorBoundary: React.FC = () => {
  const error = useRouteError();

  const isChunkLoadError =
    error instanceof Error &&
    (error.message.includes('Failed to fetch dynamically imported module') ||
      error.message.includes('Importing a module script failed') ||
      error.message.includes('error loading dynamically imported module'));

  const handleReload = () => {
    window.location.reload();
  };

  const handleGoHome = () => {
    window.location.href = '/';
  };

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-600 mb-5">
        <AlertTriangle size={32} />
      </div>

      <h2 className="text-xl font-bold text-stone-900 mb-2">
        {isChunkLoadError ? 'Обновление компонентов приложения' : 'Произошла ошибка при загрузке страницы'}
      </h2>

      <p className="text-sm text-stone-600 max-w-md mb-6 leading-relaxed">
        {isChunkLoadError
          ? 'Была загружена новая версия приложения или прервалось соединение с сервером при подгрузке модуля. Пожалуйста, обновите страницу.'
          : error instanceof Error
          ? error.message
          : 'Не удалось отобразить запрошенный раздел.'}
      </p>

      <div className="flex items-center gap-3">
        <Button onClick={handleReload} className="flex items-center gap-2">
          <RefreshCw size={16} />
          Обновить страницу
        </Button>
        <Button variant="outline" onClick={handleGoHome} className="flex items-center gap-2">
          <Home size={16} />
          На главную
        </Button>
      </div>
    </div>
  );
};
