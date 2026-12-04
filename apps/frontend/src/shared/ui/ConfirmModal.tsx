import { Button } from './Button';
import { Typography } from './Typography';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  onSecondaryConfirm?: () => void;
  secondaryConfirmText?: string;
}

export const ConfirmModal = ({ 
  isOpen, 
  title, 
  message, 
  onConfirm, 
  onCancel,
  confirmText = "Подтвердить",
  cancelText = "Отмена",
  onSecondaryConfirm,
  secondaryConfirmText
}: ConfirmModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-stone-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 zoom-in-95 duration-200">
        <Typography variant="h3" className="mb-2 text-gray-900">{title}</Typography>
        <Typography variant="body" className="mb-6 text-gray-600 leading-relaxed whitespace-pre-wrap">{message}</Typography>
        
        <div className="flex justify-end gap-3 flex-wrap">
          <Button variant="outline" onClick={onCancel}>{cancelText}</Button>
          {onSecondaryConfirm && secondaryConfirmText && (
            <Button variant="outline" className="border-primary text-primary" onClick={onSecondaryConfirm}>
              {secondaryConfirmText}
            </Button>
          )}
          <Button 
            variant="primary" 
            className="bg-red-600 hover:bg-red-700 border-red-600 text-white shadow-sm hover:shadow-md" 
            onClick={onConfirm}
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
};
