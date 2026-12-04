import { useState, FormEvent } from 'react';
import { Lock } from 'lucide-react';
import { Container } from '../../shared/ui/Container';
import { Typography } from '../../shared/ui/Typography';
import { Button } from '../../shared/ui/Button';
import * as SessionApi from '@/src/entities/Session/api';
import * as ClientApi from '@/src/entities/Client/api';
import * as CourseApi from '@/src/entities/Course/api';
import * as CMSApi from '@/src/entities/CMS/api';
import { adminLogin } from '@/src/entities/Auth/api';


interface AdminLoginProps {
  onLogin: () => void;
}

export const AdminLogin = ({ onLogin }: AdminLoginProps) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const res = await adminLogin(password);
      if (res.token || res.success) {
        onLogin();
        window.location.reload();
      }
    } catch (err: any) {
      setError(err.message || 'Ошибка авторизации');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-32 flex-1 flex flex-col items-center justify-center bg-stone-50">
      <Container className="max-w-md">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-border text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock size={32} className="text-primary" />
          </div>
          <Typography variant="h2" className="mb-2">Вход в панель</Typography>
          <Typography variant="body" className="text-muted mb-8 text-sm">
            Введите пароль администратора для доступа к CRM и настройкам сайта.
          </Typography>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <input 
                type="password" 
                value={password}
                onChange={e => {
                  setPassword(e.target.value);
                  setError('');
                }}
                className={`w-full px-4 py-3 rounded-xl border bg-background focus:outline-none focus:border-primary transition-colors ${error ? 'border-destructive' : 'border-border'}`} 
                placeholder="Пароль" 
                disabled={loading}
              />
              {error && <div className="text-destructive text-sm mt-2 text-left">{error}</div>}
            </div>
            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? 'Вход...' : 'Войти'}
            </Button>
          </form>
        </div>
      </Container>
    </div>
  );
};
