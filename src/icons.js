const paths={
  book:'<path d="M3 4.5c4-1 6-.6 9 1.35 3-1.95 5-2.35 9-1.35v15c-4-1-6-.6-9 1.35-3-1.95-5-2.35-9-1.35zM12 6v14"/>',
  layers:'<path d="m2 7 10-5 10 5-10 5zm0 5 10 5 10-5M2 17l10 5 10-5"/>',
  box:'<path d="m12 2 9 5v10l-9 5-9-5V7zm0 20V12l9-5m-9 5L3 7"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
  help:'<circle cx="12" cy="12" r="9.4"/><path d="M9.2 9a2.8 2.8 0 1 1 4.2 2.4c-1 .5-1.4 1-1.4 2.1m0 3.2v.1"/>',
  github:'<path fill="currentColor" stroke="none" d="M12 .7C5.7.7.6 5.9.6 12.2c0 5 3.3 9.3 7.9 10.8.6.1.8-.2.8-.5v-2.1c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.6 1.3 3.3 1 .1-.7.4-1.2.8-1.5-2.6-.3-5.2-1.3-5.2-5.7 0-1.2.4-2.2 1.2-3.1-.2-.3-.6-1.5.1-3 0 0 .9-.3 3.1 1.2a11.3 11.3 0 0 1 5.5 0c2.2-1.5 3.1-1.2 3.1-1.2.7 1.5.3 2.7.1 3 .8.9 1.2 1.9 1.2 3.1 0 4.4-2.6 5.4-5.2 5.7.4.4.8 1.1.8 2.1v3.1c0 .3.2.6.8.5 4.6-1.5 7.9-5.8 7.9-10.8C23.4 5.9 18.3.7 12 .7Z"/>',
  chev:'<path d="m6 9 6 6 6-6"/>',tag:'<path d="M3 3h9l9 9a2 2 0 0 1 0 2.8L14.8 21a2 2 0 0 1-2.8 0l-9-9Z"/><circle cx="8.3" cy="8.3" r="1.4"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
  zoom:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M6.7 10h6.6M10 6.7v6.6"/>',
  fit:'<path d="M8.5 3H5a2 2 0 0 0-2 2v3.5m13-5.5h3a2 2 0 0 1 2 2v3.5m0 7V19a2 2 0 0 1-2 2h-3.5m-7 0H5a2 2 0 0 1-2-2v-3.5"/><circle cx="12" cy="12" r="3.6"/>',
  full:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5"/>',
  exit:'<path d="M3 8h5V3m13 5h-5V3M3 16h5v5m13-5h-5v5"/>',
  play:'<path stroke="none" fill="currentColor" d="M6 4.8c0-1.3 1.3-1.9 2.4-1.2l11.4 7.1c1 .7 1 1.9 0 2.6L8.4 20.4C7.3 21.1 6 20.5 6 19.2Z"/>',
  pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
  rotate:'<path d="m8 4 3.4 3L8 10m3.4-3C6.2 7.2 2 9.3 2 12.5s4.5 5.7 10 5.7 10-2.5 10-5.7c0-2.6-2.8-4.6-6.7-5.2"/><path d="M12 11v3"/>',
  left:'<path d="m14 5-7 7 7 7"/>',right:'<path d="m10 5 7 7-7 7"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',external:'<path d="M6 18 18 6H7m11 0v11"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
};
export const icon=name=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>';
export function setupIcons(){document.querySelectorAll('i[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon))}
