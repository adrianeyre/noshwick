import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { install } from './install/install.ts';
import { listenToMenuPad } from './menu-pad.ts';
import { updates } from './offline/updates.ts';
import { markSettings } from './settings/mark.ts';
import { unlockSoundOnInput } from './sound/sound.ts';
import './style.css';

const root = document.getElementById('root');
if (!root) throw new Error('index.html has no #root element');

markSettings();
unlockSoundOnInput();
listenToMenuPad();
install.listen(window);
// While developing, it would keep old code on the device.
if (import.meta.env.PROD) updates.start();
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
