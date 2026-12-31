import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './styles/index.css';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';

// Migration des anciens liens "#/admin" vers les URLs propres "/admin"
if (typeof window !== 'undefined' && window.location.hash.startsWith('#/')) {
  const cleanPath = `${import.meta.env.BASE_URL}${window.location.hash.slice(2)}`;
  window.history.replaceState(null, '', cleanPath);
}

const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || undefined;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={basename}>
      <AuthProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);

// Register service worker (PWA) - only in production
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    const swUrl = `${import.meta.env.BASE_URL}sw.js`;
    navigator.serviceWorker.register(swUrl).catch(() => {
      // silent fail - app still works without SW
    });
  });
}
