const PATHS: Record<string, React.ReactNode> = {
  articles: <path d="M4 5.5C7 4.5 10 4.8 12 6.5c2-1.7 5-2 8-1v13c-3-1-6-.7-8 1-2-1.7-5-2-8-1zM12 6.5v13" />,
  learn: <path d="M3 9l9-5 9 5-9 5-9-5zm4 2.5V16c3 2 7 2 10 0v-4.5M21 9v6" />,
  practice: <path d="M12 21c-4-2-7-5-7-9a7 7 0 0114 0c0 4-3 7-7 9zm0-13v6m-3-3h6" />,
  map: <path d="M3 18h18M5 18V9m3.5 9V6m3.5 12V4m3.5 14V7m3.5 11v-6" />,
  widgets: <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zm9 3.5a3.5 3.5 0 107 0 3.5 3.5 0 00-7 0z" />,
  forum: <path d="M4 5h16v10H9l-5 4V5zm4 4h8m-8 3h5" />,
  suggest: <path d="M9 18h6m-5 3h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z" />,
  bug: <path d="M8 8a4 4 0 018 0v1H8zm-2 3h12v3a6 6 0 01-12 0zm6 0v9M3 12h3m12 0h3M4 7l3 2m13-2l-3 2M4 19l3-2m13 2l-3-2" />,
  viewer: <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9m0-9L4 7.5" />,
};

export default function AreaIcon({ name, className = 'h-6 w-6' }: { name: keyof typeof PATHS | string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {PATHS[name] ?? PATHS.articles}
    </svg>
  );
}
