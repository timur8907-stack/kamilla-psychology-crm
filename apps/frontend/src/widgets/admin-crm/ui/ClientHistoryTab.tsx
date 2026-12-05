import { Link as LinkIcon } from 'lucide-react';
import { Client } from '@/src/entities/Client';
import { Session } from '@/src/entities/Session';

export const ClientHistoryTab = ({ 
  clientSessions, 
  onOpenPaymentModal 
}: { 
  clientSessions: Session[];
  onOpenPaymentModal: () => void;
}) => {
  
  const getStatusLabel = (status: string) => {
    switch(status.toLowerCase()) {
      case 'paid': return 'Оплачено';
      case 'pending': return 'Ожидает оплаты';
      case 'completed': return 'Завершено';
      case 'cancelled': return 'Отменено';
      case 'refunded': return 'Фин. возврат';
      case 'no_show': return 'Неявка';
      default: return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch(status.toLowerCase()) {
      case 'paid': return 'bg-emerald-100 text-emerald-700';
      case 'pending': return 'bg-amber-100 text-amber-700';
      case 'completed': return 'bg-blue-100 text-blue-700';
      case 'cancelled': return 'bg-stone-100 text-stone-700';
      case 'refunded': return 'bg-red-100 text-red-700';
      case 'no_show': return 'bg-stone-800 text-stone-200';
      default: return 'bg-stone-100 text-stone-700';
    }
  };

  return (
    <div className="space-y-4">
      {clientSessions.length > 0 ? (
        clientSessions.map(session => (
          <div key={session.id} className="p-4 rounded-xl border border-border flex items-center justify-between bg-stone-50">
            <div>
              <div className="font-semibold text-foreground">{session.serviceName}</div>
              <div className="text-sm text-muted">{session.date} в {session.time}</div>
            </div>
            <div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(session.status)}`}>
                {getStatusLabel(session.status)}
              </span>
              {session.status.toLowerCase() === 'pending' && (
                <button 
                  onClick={onOpenPaymentModal}
                  className="ml-3 text-xs font-medium text-primary hover:underline flex items-center gap-1 inline-flex"
                >
                  <LinkIcon size={12}/> Ссылка
                </button>
              )}
            </div>
          </div>
        ))
      ) : (
        <div className="text-center py-8 text-muted">Нет записей</div>
      )}
    </div>
  );
};
