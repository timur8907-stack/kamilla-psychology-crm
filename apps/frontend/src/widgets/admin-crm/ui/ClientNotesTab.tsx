import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { Typography } from '@/src/shared/ui/Typography';
import { Button } from '@/src/shared/ui/Button';
import { Client } from '@/src/entities/Client';
import { updateClientProfile } from '@/src/entities/Client/api';
import { useQueryClient } from '@tanstack/react-query';

export const ClientNotesTab = ({ client }: { client: Client }) => {
  const queryClient = useQueryClient();
  const [notes, setNotes] = useState(client.notes || '');
  const [isSaving, setIsSaving] = useState(false);

  const handleUpdateNotes = async () => {
    setIsSaving(true);
    try {
      await updateClientProfile(client.id, { notes });
      queryClient.invalidateQueries({ queryKey: ['adminClients'] });
      toast.success('Заметки успешно обновлены!');
    } catch (e) {
      toast.error('Ошибка при сохранении профиля');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <Typography variant="body" className="text-sm text-muted mb-2">
        Заметки видны только вам. Клиент не имеет к ним доступа.
      </Typography>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        className="flex-1 w-full p-4 rounded-xl border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none resize-none bg-stone-50"
        placeholder="Гипотезы, домашние задания, концептуализация..."
      />
      <div className="mt-4 flex justify-end">
        <Button onClick={handleUpdateNotes} disabled={isSaving}>
          {isSaving ? 'Сохранение...' : 'Сохранить изменения'}
        </Button>
      </div>
    </div>
  );
};
