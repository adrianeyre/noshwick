import { ISSUES } from './links.ts';

/** One part of a policy, in the order in which it is shown. */
export interface Section {
  /** Its id on the page, after that of the policy. */
  readonly id: string;
  readonly title: string;
  readonly paragraphs?: readonly string[];
  readonly list?: readonly (string | { readonly name: string; readonly about: string })[];
  /** What follows the list. */
  readonly after?: readonly string[];
  readonly link?: { readonly href: string; readonly words: string };
}

export interface Policy {
  readonly title: string;
  readonly updated: string;
  /** The most important thing that it says. */
  readonly summary: string;
  readonly sections: readonly Section[];
}

const UPDATED = 'Last updated: 28 December 2026';
const UNTIL_CLEARED = 'Until you clear this website’s data.';

/** What the game keeps, and what it doesn't (ADR-0003). Change it whenever something new is kept on the device. */
export const PRIVACY: Policy = {
  title: 'Privacy Policy',
  updated: UPDATED,
  summary: 'Noshwick doesn’t collect anything about you.',
  sections: [
    {
      id: 'nothing',
      title: 'What we collect',
      paragraphs: [
        'Nothing. There are no accounts, adverts, trackers or cookies, and nobody counts what you do. What you do in the game is never sent anywhere, unless you share a Level that you made.',
        'While you play, the game only downloads its own files from its own website. Some pages have links to other websites, which have their own rules. Nothing goes to them unless you follow a link.',
      ],
    },
    {
      id: 'kept',
      title: 'What stays on your device',
      paragraphs: ['The game keeps these in your browser, on this device only, so that they are there next time:'],
      list: [
        'Your progress: Levels, Stars, Scores, Coins, Album, achievements, Cosmetics, your Avatar and the dates on which you played',
        'The Levels that you have made or kept, with the private names that you gave them, and your best results in them',
        'Your settings, and the graphics quality that suits your device',
        'The last Level that you opened, and whether you have been told that the game can be installed',
        'The game itself and the Levels that you have downloaded, so that they open again without the internet',
        'A copy of your earlier progress, if it couldn’t be read or you replaced it with a file',
      ],
      after: [
        'If you export your progress, or save a Level as a file, the file is yours. It goes only where you put it. The export has the private names of your Levels in it, and the file of a Level doesn’t.',
        'To delete all of it, clear this website’s data in your browser’s settings. Your progress is then gone for good, unless you have exported it.',
      ],
    },
    {
      id: 'sharing',
      title: 'Levels that you share',
      paragraphs: [
        'A link to a Level has the whole Level in it, after the # sign. Browsers don’t send that part to the website, so we never receive a Level that you share, and we don’t know that you shared it.',
        'Anyone who has the link or the file can open the Level and pass it on, and you can’t take it back. It has only the Level and its title in it. The name that you gave the Level stays on your device.',
        'You choose where to send a link. The app or website that you send it with has its own rules.',
      ],
    },
    {
      id: 'host',
      title: 'The website’s host',
      paragraphs: ['Vercel delivers the game to your device. Like any web host, it can see the internet address (IP address) that asks for a file, and may keep it in a log for security. We don’t use its logs to find out who you are or what you do.'],
      link: { href: 'https://vercel.com/legal/privacy-policy', words: 'Vercel’s privacy policy' },
    },
  ],
};

export const TERMS: Policy = {
  title: 'Terms and Conditions',
  updated: UPDATED,
  summary: 'Noshwick is free to play. By playing it, you agree to these terms.',
  sections: [
    {
      id: 'playing',
      title: 'Playing the game',
      paragraphs: ['Anyone may play, on as many devices as they like. Nothing in the game costs money. Coins are earned by playing, can’t be bought or sold, and are worth nothing outside the game.', 'Please don’t use the website to harm anyone, or try to stop it working for others.'],
    },
    {
      id: 'progress',
      title: 'Your progress',
      paragraphs: ['Your progress is kept only on your device. We have no copy and can’t bring it back if it is lost, so export it in Settings from time to time.'],
    },
    {
      id: 'work',
      title: 'Who made what',
      paragraphs: ['The name, the logo, the Worlds and the rest of the game belong to whoever made them. The Credits, which Settings leads to, list the work of others and the licence that each part is used under.'],
    },
    {
      id: 'warranty',
      title: 'No guarantee',
      paragraphs: [
        'The game is provided as it is. We can’t promise that it will always be there, work on every device or have no mistakes, and as far as the law allows we aren’t responsible for any loss that comes from using it.',
        'Nothing here takes away rights that the law gives you.',
      ],
    },
    {
      id: 'changes',
      title: 'Changes',
      paragraphs: ['The game and these terms can change. The date at the top says when the terms last did.'],
    },
  ],
};

/** Everything that the page or its service worker stores, by its name. A test compares it with the code. */
export const STORED = [
  { name: 'noshwick', about: 'Database (IndexedDB). Your progress, and a copy of earlier progress that couldn’t be read or was replaced. ' },
  { name: 'noshwick.my-level.…', about: 'Local storage. A Level that you have made or kept, with the private name that you gave it and your best result. Each Level has its own. ' },
  { name: 'noshwick.settings', about: 'Local storage. What you chose in Settings. ' },
  { name: 'noshwick.muted', about: 'Local storage. Whether you turned the sound off before there were other settings. The game only reads it. ' },
  { name: 'noshwick.quality', about: 'Local storage. The graphics quality that you chose. ' },
  { name: 'noshwick.quality.lowered', about: 'Local storage. A lower quality that the game chose because your device was slow. ' },
  { name: 'noshwick.last-played', about: 'Local storage. The last Level that you opened, so that the Map can show where you are. ' },
  { name: 'noshwick.last-level', about: 'Local storage. The same from before the Levels had their present numbers. It goes when you next open a Level. ' },
  { name: 'noshwick.downloaded', about: 'Local storage. Which Levels you have downloaded, so that Settings can say if any needs downloading again. ' },
  { name: 'noshwick.install-suggested', about: 'Local storage. That you have been told that the game can be installed, so that it is said only once. ' },
  { name: 'noshwick-app-…', about: 'Cache. The game itself, so that it opens without the internet. Each new version takes the place of an old one. ' },
  { name: 'noshwick-worlds', about: 'Cache. The Levels and models that you have downloaded. ' },
].map(({ name, about }) => ({ name, about: about + UNTIL_CLEARED }));

export const COOKIES: Policy = {
  title: 'Cookie Policy',
  updated: UPDATED,
  summary: 'Noshwick sets no cookies.',
  sections: [
    {
      id: 'none',
      title: 'Why you aren’t asked',
      paragraphs: ['The game keeps a few things in your browser instead. All of them are needed for something that you use, such as your progress, and none is for advertising, analytics or tracking. That is why there is no banner that asks for your consent.'],
    },
    { id: 'stored', title: 'What is stored', list: STORED },
    {
      id: 'removing',
      title: 'Removing it',
      paragraphs: ['Clear this website’s data in your browser’s settings. That also deletes your progress, so export it in Settings first if you want to keep it.'],
    },
  ],
};

export const ACCESSIBILITY: Policy = {
  title: 'Accessibility',
  updated: 'Last reviewed: 27 December 2026',
  summary: 'Noshwick is built to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at Level AA.',
  sections: [
    {
      id: 'done',
      title: 'What we have done',
      list: [
        { name: 'Keyboard and gamepad', about: 'Every screen, dialog and Level works without a mouse or a touchscreen. What has the focus has a clear outline and is never hidden behind the footer, and a link at the top skips to the main content.' },
        { name: 'No need to drag', about: 'In a Level, tap or click a place to send the hole there. 3D pictures that turn also have a slider.' },
        { name: 'Making Levels', about: 'In the Level maker, everything can be done without dragging and with only the keyboard. A list says what is in the Level and where, and every change is announced.' },
        { name: 'Letter keys', about: 'They can be turned off in Settings, for anyone who presses them by accident or uses speech control.' },
        { name: 'Time', about: 'Relaxed Mode takes the timer away from Levels, and any Level can be paused. Only Endless always has a timer, because it is a race against the clock.' },
        { name: 'Screen readers', about: 'Every page has a title, one main heading and landmarks. Every control has a name, and warnings and changes are announced.' },
        { name: 'Colour and contrast', about: 'Text has a contrast of at least 4.5 to 1, and controls and outlines at least 3 to 1. Nothing is shown by colour alone.' },
        { name: 'Movement', about: 'The game follows your device if it asks for less movement, and has its own setting. Nothing flashes more than three times a second.' },
        { name: 'Zoom and large text', about: 'Pages fit a phone without sideways scrolling, with text at 200% too. The footer then goes to the end of the page, so that it covers nothing.' },
        { name: 'Size of controls', about: 'Buttons are at least 44 pixels high, and the links of the footer at least 24.' },
        { name: 'Checked for every change', about: 'Tests go through every screen and dialog with the axe accessibility engine and with only the keyboard, in several browsers.' },
      ],
    },
    {
      id: 'limits',
      title: 'What doesn’t work well yet',
      list: ['Playing a Level depends on seeing it. A screen reader says the Targets and the warnings, but not where things are.', 'The game needs a browser with WebGL 2 to draw its Levels.', 'The tests above are automatic. A person has still to go through the whole game with a screen reader.'],
    },
    {
      id: 'feedback',
      title: 'Tell us about a problem',
      paragraphs: ['If something is hard to use, please open an issue on GitHub. Say what you were trying to do, and with which browser and assistive technology.'],
      link: { href: ISSUES, words: 'Open an issue on GitHub' },
    },
  ],
};
