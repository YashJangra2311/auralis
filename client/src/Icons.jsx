const S = {
  home: <><path d="M3 11l9-8 9 8" /><path d="M5 10v10h5v-6h4v6h5V10" /></>,
  lib: <><rect x="4" y="4" width="4" height="16" rx="1" /><rect x="10" y="4" width="4" height="16" rx="1" /><path d="M16 6l4 14" /></>,
  admin: <><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>,
  logout: <><path d="M9 4H5v16h4" /><path d="M16 8l4 4-4 4M20 12H9" /></>,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  down: <path d="M6 9l6 6 6-6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  heart: <path d="M12 20s-8-5-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 9c0 6-8 11-8 11z" />,
  shuffle: <><path d="M3 7h3c5 0 5 10 10 10h5M3 17h3c1.5 0 2.5-.7 3.4-1.7M14.6 8.7C15.5 7.7 16 7 17 7h4" /><path d="M18 4l3 3-3 3M18 14l3 3-3 3" /></>,
  volume: <><path d="M4 9v6h4l5 4V5L8 9z" /><path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11" /></>,
};
const F = { play: 'M7 4l13 8-13 8z', pause: 'M6 4h4v16H6zm8 0h4v16h-4z', prev: 'M6 5h2v14H6zm14 0v14L9 12z', next: 'M16 5h2v14h-2zM4 5v14l11-7z' };
export function Icon({ n, size = 20, on }) {
  if (F[n]) return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={F[n]} /></svg>;
  return <svg width={size} height={size} viewBox="0 0 24 24" fill={n === 'heart' && on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{S[n]}</svg>;
}
