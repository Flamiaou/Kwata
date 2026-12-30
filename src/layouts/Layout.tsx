import { Outlet } from 'react-router-dom';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { CartToast } from '../components/CartToast';

export function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-sand">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartToast />
    </div>
  );
}
