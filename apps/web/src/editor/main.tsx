import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { listenToMenuPad } from '../menu-pad.ts';
import { markSettings } from '../settings/mark.ts';
import { unlockSoundOnInput } from '../sound/sound.ts';
import '../style.css';
import { Editor } from './Editor.tsx';
import './editor.css';

const root = document.getElementById('root');
if (!root) throw new Error('editor.html has no #root element');

markSettings();
unlockSoundOnInput();
listenToMenuPad({ dialogsOnly: true });
createRoot(root).render(
  <StrictMode>
    <Editor />
  </StrictMode>,
);
