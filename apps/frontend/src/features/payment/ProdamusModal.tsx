import { useState } from 'react';
import { X, Copy, ExternalLink, CheckCircle2 } from 'lucide-react';
import { Typography } from '../../shared/ui/Typography';
import { Button } from '../../shared/ui/Button';

interface ProdamusModalProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
  orderId: string;
}

export const ProdamusModal = ({ isOpen, onClose, amount, orderId }: ProdamusModalProps) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const paymentLink = `https://mevlutova.payform.ru/?order_id=${orderId}&amount=${amount}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(paymentLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-background rounded-3xl shadow-xl overflow-hidden p-6 text-center">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 text-muted hover:text-foreground rounded-full hover:bg-secondary transition-colors">
          <X size={20} />
        </button>

        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 mt-2">
          <span className="text-2xl font-bold text-primary">₽</span>
        </div>
        
        <Typography variant="h2" className="mb-2">Ссылка на оплату</Typography>
        <Typography variant="body" className="text-muted text-sm mb-6">
          Сгенерирована ссылка для оплаты через Продамус. Сумма: {amount.toLocaleString('ru-RU')} ₽.
        </Typography>

        <div className="bg-secondary p-3 rounded-xl flex items-center justify-between gap-2 border border-border mb-6">
          <div className="text-sm text-muted truncate flex-1 text-left select-all">{paymentLink}</div>
          <button 
            onClick={handleCopy}
            className="p-2 bg-white rounded-lg border border-border hover:border-primary text-foreground transition-colors"
          >
            {copied ? <CheckCircle2 size={16} className="text-success" /> : <Copy size={16} />}
          </button>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={onClose}>Закрыть</Button>
          <a href={paymentLink} target="_blank" rel="noreferrer" className="flex-1">
            <Button className="w-full flex items-center gap-2">
              Открыть <ExternalLink size={16}/>
            </Button>
          </a>
        </div>
      </div>
    </div>
  );
};
