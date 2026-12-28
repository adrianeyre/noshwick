import { text } from '../text.ts';
import logo from './logo.svg';

/** The village sign, which says the name of the game. */
export function Logo() {
  return <img className="logo" src={logo} alt={text.title} width="749" height="252" />;
}
