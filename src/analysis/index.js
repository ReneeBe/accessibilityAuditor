import { imgAlt } from './rules/img-alt.js';
import { buttonName } from './rules/button-name.js';
import { anchorContent } from './rules/anchor-content.js';
import { clickEventsHaveKeyEvents } from './rules/click-events-have-key-events.js';
import { interactiveSupportsFocus } from './rules/interactive-supports-focus.js';
import { inputLabel } from './rules/input-label.js';
import { noPositiveTabindex } from './rules/no-positive-tabindex.js';
import { ariaHiddenFocusable } from './rules/aria-hidden-focusable.js';

export const rules = [
  imgAlt,
  buttonName,
  anchorContent,
  clickEventsHaveKeyEvents,
  interactiveSupportsFocus,
  inputLabel,
  noPositiveTabindex,
  ariaHiddenFocusable,
];
