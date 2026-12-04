import { Outlet } from 'react-router-dom';
import { Header } from '../header/Header';
import { Footer } from '../footer/Footer';
import { BookingModal } from '../booking-modal/BookingModal';
import { Toaster } from 'react-hot-toast';

export const MainLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
      <Footer />
      <Toaster position="bottom-right" />
      <BookingModal />
    </div>
  );
};
