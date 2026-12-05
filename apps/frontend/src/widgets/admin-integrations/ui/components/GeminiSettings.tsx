
import { useState, useEffect } from 'react';
import { Typography } from '@/src/shared/ui/Typography';
import { Button } from '@/src/shared/ui/Button';
import toast from 'react-hot-toast';

export const GeminiSettings = ({ systemData, updateSystemSettings, isPendingSystem }: any) => {
  const [geminiApiKey, setGeminiApiKey] = useState('');

  useEffect(() => {
    if (systemData) {
      setGeminiApiKey(systemData.geminiApiKey || '');
    }
  }, [systemData]);

  const handleSaveGemini = (e: React.FormEvent) => {
    e.preventDefault();
    updateSystemSettings({ geminiApiKey }, {
      onSuccess: () => toast.success('Настройки Gemini сохранены'),
      onError: () => toast.error('Ошибка сохранения Gemini')
    });
  };

  return (
    <form onSubmit={handleSaveGemini} className="space-y-6 max-w-2xl">
      <Typography variant="h3" className="m-0">Интеграция Gemini</Typography>
      <Typography variant="body" className="text-muted text-sm mb-6">
        Gemini используется для интеллектуального анализа логов и ошибок сервера.
      </Typography>
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">Gemini API Key</label>
        <input type="password" value={geminiApiKey} onChange={(e) => setGeminiApiKey(e.target.value)} placeholder="AIzaSy..." className="w-full px-4 py-3 bg-stone-50 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" />
      </div>
      <Button type="submit" disabled={isPendingSystem} className="w-full sm:w-auto">
        {isPendingSystem ? 'Сохранение...' : 'Сохранить Gemini'}
      </Button>
    </form>
  );
};
