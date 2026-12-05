import { Typography } from '@/src/shared/ui/Typography';
import { Button } from '@/src/shared/ui/Button';
import { ServiceItem } from '@/src/entities/Session';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';


interface Props {
  selectedService: ServiceItem | undefined;
  formData: any;
  handleInputChange: (field: string, value: string) => void;
  submitWaitlist: () => void;
  isLoading: boolean;
}

export const StepWaitlist = ({
  selectedService, formData, handleInputChange, submitWaitlist, isLoading
}: Props) => {
  return (
    <div className="space-y-4">
      <Typography variant="body" className="text-muted mb-6">
        Оставьте свои контакты, и мы свяжемся с вами, как только появится свободное окно на услугу «{selectedService?.title || 'Терапия'}».
      </Typography>
      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-foreground mb-1">Имя</label>
          <input 
            type="text" 
            value={formData.name || ""}
            onChange={e => handleInputChange('name', e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:outline-none focus:border-primary" 
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1">Телефон</label>
          <PhoneInput
            international
            defaultCountry="RU"
            value={formData.phone || ""}
            onChange={value => handleInputChange('phone', value || '')}
            className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:outline-none focus:border-primary [&_.PhoneInputInput]:border-none [&_.PhoneInputInput]:bg-transparent [&_.PhoneInputInput]:outline-none [&_.PhoneInputInput]:ml-2"
            placeholder="+7 (999) 000-00-00"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1">Email</label>
          <input 
            type="email" 
            value={formData.email || ""}
            onChange={e => handleInputChange('email', e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:outline-none focus:border-primary" 
            placeholder="Ваш email"
          />
        </div>
      </div>
      <Button className="w-full" size="lg" onClick={submitWaitlist} disabled={isLoading || !formData.name || !formData.phone || !formData.email}>
        {isLoading ? 'Отправка...' : 'Отправить заявку'}
      </Button>
    </div>
  );
};
