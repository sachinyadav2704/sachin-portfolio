export const NAV_IDS = ['work', 'playground', 'experience', 'skills', 'about', 'contact'];

export const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

export const TERMINAL_FOCUS_EVENT = 'terminal:focus';
export const GAME_START_EVENT = 'game:start';
