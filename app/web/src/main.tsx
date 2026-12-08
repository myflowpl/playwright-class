import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { App } from './App';
import './style.css';
import { usterka } from './usterki';

// usterka „wyglad”: zmienia wygląd ceny na karcie repliki (łapie ją tylko asercja wizualna)
if (usterka('wyglad')) document.body.classList.add('usterka-wyglad');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
