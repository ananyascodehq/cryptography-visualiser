/* Drawn on a 24 by 24 grid with one line weight. */
const PATHS = {
  home: 'M4 11.2 12 4.5l8 6.7M6.2 9.6v9.9h11.6V9.6M10 19.5v-5.2h4v5.2',
  list: 'M9 6.5h11M9 12h11M9 17.5h11M4.4 6.5h.1M4.4 12h.1M4.4 17.5h.1',
  search: 'M10.8 17.1a6.3 6.3 0 1 0 0-12.6 6.3 6.3 0 0 0 0 12.6ZM15.4 15.4l4.6 4.6',
  notes: 'M6 4.5h8.6L18 8v11.5H6zM14.2 4.8v3.6h3.5M9 12.2h6M9 15.6h4',
  replay: 'M5.2 9.2a7.4 7.4 0 1 1-.6 4.6M5 4.8v4.6h4.6',
  back: 'M19 12H5.4M11 6l-6 6 6 6',
  next: 'M5 12h13.6M13 6l6 6-6 6',
  check: 'M5 12.8l4.6 4.6L19 7.4',
  close: 'M6.5 6.5l11 11M17.5 6.5l-11 11',
  book: 'M12 7.2C10.4 5.8 8 5.2 4.5 5.4v12.8c3.5-.2 5.9.4 7.5 1.8 1.600-1.400 4-2 7.500-1.800V5.400C16 5.200 13.600 5.800 12 7.200zM12 7.200V20',
  out: 'M13.500 4.800h5.700v5.700M19 5l-8.200 8.200M16.800 14v5.200H4.800v-12H10',
};
export type IconName = keyof typeof PATHS;
export const Icon = ({ name }: { name: IconName }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={PATHS[name]} />
  </svg>
);
