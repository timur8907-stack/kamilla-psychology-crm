
import { useState, useEffect } from 'react';
import { Typography } from '@/src/shared/ui/Typography';
import { Button } from '@/src/shared/ui/Button';
import toast from 'react-hot-toast';

export const ProdamusSettings = ({ kvData, updateKvSettingsMut }: any) => {
  const [prodamusUrl, setProdamusUrl] = useState('');
  const [prodamusSecretKey, setProdamusSecretKey] = useState('');

  useEffect(() => {
    if (kvData) {
      if (kvData.prodamusUrl) setProdamusUrl(kvData.prodamusUrl);
      if (kvData.prodamusSecretKey) setProdamusSecretKey(kvData.prodamusSecretKey);
    }
  }, [kvData]);

  const handleSaveProdamus = async (e: React.FormEvent) => {
    e.preventDefault();
    const updatedKv = { ...kvData, prodamusUrl };
    if (prodamusSecretKey && prodamusSecretKey !== '[УСТАНОВЛЕН]') {
      (updatedKv as any).prodamusSecretKey = prodamusSecretKey;
    }
    
    try {
      await updateKvSettingsMut.mutateAsync(updatedKv);
      toast.success('Настройки Prodamus сохранены');
    } catch (err) {
      toast.error('Ошибка сохранения Prodamus');
    }
  };

  return (
    <form onSubmit={handleSaveProdamus} className="space-y-6 max-w-2xl">
      <Typography variant="h3" className="m-0">Интеграция Prodamus</Typography>
      <Typography variant="body" className="text-muted text-sm mb-6">Настройте прием платежей через эквайринг Prodamus.</Typography>

      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">Ссылка на страницу оплаты (URL)</label>
        <input type="text" value={prodamusUrl} onChange={(e) => setProdamusUrl(e.target.value)} placeholder="Например: https://mevlutova.payform.ru" className="w-full px-4 py-3 bg-stone-50 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">Секретный ключ (Secret Key)</label>
        <input type="password" value={prodamusSecretKey} onChange={(e) => setProdamusSecretKey(e.target.value)} placeholder="Введите секретный ключ" className="w-full px-4 py-3 bg-stone-50 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" />
      </div>

      <Button type="submit" disabled={updateKvSettingsMut.isPending} className="w-full sm:w-auto">
        {updateKvSettingsMut.isPending ? 'Сохранение...' : 'Сохранить Prodamus'}
      </Button>
    </form>
  );
};
