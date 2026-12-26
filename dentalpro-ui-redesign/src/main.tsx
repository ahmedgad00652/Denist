import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@daypicker/react/style.css';
import App from './App.tsx';
import './index.css';
import './clinic-flow.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
