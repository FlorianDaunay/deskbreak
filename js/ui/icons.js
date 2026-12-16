const s = (body, vb = '0 0 24 24') =>
  `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const icons = {
  back: s('<path d="M15 5l-7 7 7 7"/>'),
  undo: s('<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>'),
  erase: s('<path d="M20 20H9L4 15a2 2 0 010-3l8-8a2 2 0 013 0l5 5a2 2 0 010 3l-8 8"/><path d="M8 11l6 6"/>'),
  restart: s('<path d="M3 12a9 9 0 109-9 9.5 9.5 0 00-6.6 2.7L3 8"/><path d="M3 3v5h5"/>'),
  bulb: s('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 00-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0012 3z"/>'),
  dice: s('<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r=".9" fill="currentColor"/><circle cx="15" cy="15" r=".9" fill="currentColor"/><circle cx="15" cy="9" r=".9" fill="currentColor"/><circle cx="9" cy="15" r=".9" fill="currentColor"/>'),
  gear: s('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>'),
  help: s('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 114 2c-1 .6-1.5 1.2-1.5 2.5"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>'),
  share: s('<path d="M12 3v12"/><path d="M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6"/>'),
  sun: s('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  moon: s('<path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/>'),
  chart: s('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  flame: s('<path d="M12 22c4 0 7-2.7 7-7 0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-2 2-5 5-5 8 0 4.3 3 7 7 7z"/>'),
  calendar: s('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  pencil: s('<path d="M4 20l4-1L19 8a2 2 0 00-3-3L5 16l-1 4z"/>'),
  play: s('<path d="M7 4l13 8-13 8z" fill="currentColor"/>'),
  trophy: s('<path d="M8 4h8v5a4 4 0 01-8 0V4z"/><path d="M8 6H4v1a4 4 0 004 4M16 6h4v1a4 4 0 01-4 4M12 13v4M8 21h8M9 17h6"/>'),
};

// Pièces de jeu (couleurs fixes)
export const crown = `<svg class="crown" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="3" cy="7.5" r="1.6" fill="currentColor"/><circle cx="21" cy="7.5" r="1.6" fill="currentColor"/><circle cx="12" cy="4.5" r="1.6" fill="currentColor"/></svg>`;
export const xmark = `<svg class="x" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 2l6 6M8 2l-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`;
export const sunPiece = `<svg viewBox="0 0 40 40" aria-hidden="true"><g stroke="#16150f" stroke-width="2.6" stroke-linecap="round"><path d="M20 2v5M20 33v5M2 20h5M33 20h5M7.3 7.3l3.5 3.5M29.2 29.2l3.5 3.5M7.3 32.7l3.5-3.5M29.2 10.8l3.5-3.5"/></g><circle cx="20" cy="20" r="9.5" fill="#f5b700" stroke="#16150f" stroke-width="2.6"/></svg>`;
export const moonPiece = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M30 26.5A13 13 0 0115.5 7a13 13 0 1014.5 19.5z" fill="#2f5bff" stroke="#16150f" stroke-width="2.6" stroke-linejoin="round"/><circle cx="27" cy="10" r="1.6" fill="#16150f"/><circle cx="32" cy="16" r="1.1" fill="#16150f"/></svg>`;

// Illustrations des cartes d'accueil
export const art = {
  queens: `<svg viewBox="0 0 40 40"><rect x="3" y="3" width="34" height="34" rx="6" fill="#fffdf6" stroke="#16150f" stroke-width="2.5"/><path d="M3 20h17V3M20 37V20h17" stroke="#16150f" stroke-width="2.5" fill="none"/><path d="M8 15l2.2 2 2.3-4 2.3 4 2.2-2-1 5h-7z" transform="translate(-1 -6)" fill="#16150f"/><path d="M8 15l2.2 2 2.3-4 2.3 4 2.2-2-1 5h-7z" transform="translate(17 11)" fill="#16150f"/></svg>`,
  tango: `<svg viewBox="0 0 40 40"><circle cx="14" cy="16" r="8" fill="#fff4c2" stroke="#16150f" stroke-width="2.5"/><path d="M33 27a10 10 0 01-12-13 10 10 0 1012 13z" fill="#2f5bff" stroke="#16150f" stroke-width="2.5" stroke-linejoin="round"/><text x="20" y="38" font-size="9" font-weight="900" text-anchor="middle" fill="#16150f" font-family="system-ui">=</text></svg>`,
  zip: `<svg viewBox="0 0 40 40"><path d="M9 9h22v11H9v11h22" fill="none" stroke="#fffdf6" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 9h22v11H9v11h22" fill="none" stroke="#16150f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0 0"/><circle cx="9" cy="9" r="5" fill="#16150f"/><circle cx="31" cy="31" r="5" fill="#16150f"/><text x="9" y="12" font-size="7.5" font-weight="900" text-anchor="middle" fill="#fff" font-family="system-ui">1</text><text x="31" y="34" font-size="7.5" font-weight="900" text-anchor="middle" fill="#fff" font-family="system-ui">2</text></svg>`,
  sudoku: `<svg viewBox="0 0 40 40"><rect x="3" y="3" width="34" height="34" rx="6" fill="#fffdf6" stroke="#16150f" stroke-width="2.5"/><path d="M20 3v34M3 14.3h34M3 25.6h34" stroke="#16150f" stroke-width="1.6"/><text x="11.5" y="12.4" font-size="8.5" font-weight="900" text-anchor="middle" fill="#16150f" font-family="system-ui">4</text><text x="28.5" y="23.7" font-size="8.5" font-weight="900" text-anchor="middle" fill="#12a36b" font-family="system-ui">2</text><text x="11.5" y="35" font-size="8.5" font-weight="900" text-anchor="middle" fill="#16150f" font-family="system-ui">6</text></svg>`,
  patches: `<svg viewBox="0 0 40 40"><rect x="3" y="3" width="20" height="13" rx="3.5" fill="#ffe08a" stroke="#16150f" stroke-width="2.3"/><rect x="25" y="3" width="12" height="22" rx="3.5" fill="#ffc2de" stroke="#16150f" stroke-width="2.3"/><rect x="3" y="18" width="20" height="19" rx="3.5" fill="#fffdf6" stroke="#16150f" stroke-width="2.3"/><rect x="25" y="27" width="12" height="10" rx="3.5" fill="#b9d4ff" stroke="#16150f" stroke-width="2.3"/><text x="13" y="31" font-size="9" font-weight="900" text-anchor="middle" fill="#16150f" font-family="system-ui">4</text></svg>`,
  fusion: `<svg viewBox="0 0 40 40"><rect x="3" y="12" width="15" height="15" rx="4" fill="#ffe08a" stroke="#16150f" stroke-width="2.3"/><rect x="22" y="12" width="15" height="15" rx="4" fill="#ffe08a" stroke="#16150f" stroke-width="2.3"/><text x="10.5" y="23.5" font-size="9" font-weight="900" text-anchor="middle" fill="#16150f" font-family="system-ui">4</text><text x="29.5" y="23.5" font-size="9" font-weight="900" text-anchor="middle" fill="#16150f" font-family="system-ui">4</text><path d="M15 6c3-3 7-3 10 0" stroke="#16150f" stroke-width="2.3" fill="none" stroke-linecap="round"/><path d="M23 3.5l2 2.5-3 1" stroke="#16150f" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};
