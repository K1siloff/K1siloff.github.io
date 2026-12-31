import { hydrateRoot, createRoot } from 'react-dom/client';
import { App } from './App';
import './style.css';

const racine = document.getElementById('racine')!;
(window as { __pret?: boolean }).__pret = true;
if (racine.firstElementChild) hydrateRoot(racine, <App />);
else createRoot(racine).render(<App />);
