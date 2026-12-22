import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/inter';
import '@fontsource/ibm-plex-mono/400.css';
import './styles/globals.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, MemoryRouter } from 'react-router';
import { App } from './App';

// VITE_ROUTER=memory serve à prévia num arquivo só, onde o endereço da página não pode mudar
const app =
  import.meta.env.VITE_ROUTER === 'memory' ? (
    <MemoryRouter>
      <App />
    </MemoryRouter>
  ) : (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  );

createRoot(document.getElementById('root')!).render(<StrictMode>{app}</StrictMode>);
