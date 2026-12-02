export const rootAndSourceFiles = import.meta.glob(
  [
    '/src/**/*.{ts,tsx,css}',
    '/tsconfig.json',
    '/vercel.json',
    '/vite.config.ts',
    '/README.md',
    '/metadata.json',
  ],
  { query: '?raw', import: 'default', eager: true }
) as Record<string, string>;
