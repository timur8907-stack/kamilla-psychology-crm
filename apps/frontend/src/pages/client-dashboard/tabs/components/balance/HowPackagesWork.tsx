
import React from 'react';
import { Typography } from '@/src/shared/ui/Typography';

export const HowPackagesWork = () => {
  return (
    <div id="how-packages-work-section" className="bg-stone-50/80 rounded-3xl p-8 border border-stone-200/80">
      <div className="max-w-xl mb-6">
        <Typography variant="h4" className="text-lg font-bold text-foreground">
          Как работают пакеты сессий?
        </Typography>
        <p className="text-sm text-muted mt-1">
          Удобный формат долгосрочной терапии без стресса с планированием
        </p>
      </div>
      
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-stone-200/60 shadow-xs">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary font-bold mb-3">
            1
          </div>
          <h5 className="font-bold text-foreground text-sm mb-1">Покупка онлайн</h5>
          <p className="text-xs text-muted leading-relaxed">
            Оплачивайте абонемент онлайн через официальный защищенный сервис. Не нужно выбирать дату прямо сейчас.
          </p>
        </div>
        
        <div className="bg-white p-5 rounded-2xl border border-stone-200/60 shadow-xs">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary font-bold mb-3">
            2
          </div>
          <h5 className="font-bold text-foreground text-sm mb-1">Начисление в ЛК</h5>
          <p className="text-xs text-muted leading-relaxed">
            Все оплаченные сессии моментально отражаются на балансе в вашем личном кабинете.
          </p>
        </div>
        
        <div className="bg-white p-5 rounded-2xl border border-stone-200/60 shadow-xs">
          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary font-bold mb-3">
            3
          </div>
          <h5 className="font-bold text-foreground text-sm mb-1">Запись в 1 клик</h5>
          <p className="text-xs text-muted leading-relaxed">
            Выбирайте дату и время каждой встречи по мере необходимости. Сессия списывается автоматически без повторной оплаты.
          </p>
        </div>
      </div>
    </div>
  );
};
