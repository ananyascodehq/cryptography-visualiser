/* Drawn on a 24 by 24 grid with one line weight. */
const PATHS = {
  home: 'M4 11.2 12 4.5l8 6.7M6.2 9.6v9.9h11.6V9.6M10 19.5v-5.2h4v5.2',
  list: 'M9 6.5h11M9 12h11M9 17.5h11M4.4 6.5h.1M4.4 12h.1M4.4 17.5h.1',
  search: 'M10.8 17.1a6.3 6.3 0 1 0 0-12.6 6.3 6.3 0 0 0 0 12.6ZM15.4 15.4l4.6 4.6',
  zoomIn: 'M10.8 17.1a6.3 6.3 0 1 0 0-12.6 6.3 6.3 0 0 0 0 12.6ZM15.4 15.4l4.6 4.6M8.2 10.8h5.2M10.8 8.2v5.2',
  zoomOut: 'M10.8 17.1a6.3 6.3 0 1 0 0-12.6 6.3 6.3 0 0 0 0 12.6ZM15.4 15.4l4.6 4.6M8.2 10.8h5.2',
  notes: 'M6 4.5h8.6L18 8v11.5H6zM14.2 4.8v3.6h3.5M9 12.2h6M9 15.6h4',
  replay: 'M5.2 9.2a7.4 7.4 0 1 1-.6 4.6M5 4.8v4.6h4.6',
  back: 'M19 12H5.4M11 6l-6 6 6 6',
  next: 'M5 12h13.6M13 6l6 6-6 6',
  pencil: 'M5 19l1-4.5L16 4.5a1.8 1.8 0 0 1 2.6 0l.9.9a1.8 1.8 0 0 1 0 2.6L9.5 18zM13.8 6.8l3.4 3.4',
  print: 'M7.5 9V4.5h9V9M7.5 16.5H4.5V9h15v7.5h-3M7.5 13.5h9v6h-9z',
  check: 'M5 12.8l4.6 4.6L19 7.4',
  close: 'M6.5 6.5l11 11M17.5 6.5l-11 11',
  book: 'M12 7.2C10.4 5.8 8 5.2 4.5 5.4v12.8c3.5-.2 5.9.4 7.5 1.8 1.6-1.4 4-2 7.5-1.8V5.4C16 5.2 13.6 5.8 12 7.2zM12 7.2V20',
  moon: 'M19.5 14.2A8 8 0 0 1 9.8 4.5a8 8 0 1 0 9.7 9.7z',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 3v1.6M12 19.4V21M3 12h1.6M19.4 12H21M5.6 5.6l1.2 1.2M17.2 17.2l1.2 1.2M5.6 18.4l1.2-1.2M17.2 6.8l1.2-1.2',
  out: 'M13.5 4.8h5.7v5.7M19 5l-8.2 8.2M16.8 14v5.2H4.8v-12H10',
};
export type IconName = keyof typeof PATHS;
export const Icon = ({ name }: { name: IconName }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={PATHS[name]} />
  </svg>
);
