import JSZip from 'jszip';
import { rootAndSourceFiles } from './fileManifest';

const FILE_MANIFEST_SOURCE = `export const rootAndSourceFiles = import.meta.glob(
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
`;

const CLEAN_PACKAGE_JSON = `{
  "name": "formula-uml-calculator",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite --port=3000 --host=0.0.0.0",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "@tailwindcss/vite": "^4.3.3",
    "@vitejs/plugin-react": "^6.1.1",
    "jszip": "^3.10.2",
    "lucide-react": "^0.546.0",
    "react": "^19.0.1",
    "react-dom": "^19.0.1",
    "vite": "^8.3.0"
  },
  "devDependencies": {
    "@types/node": "^22.14.0",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "autoprefixer": "^10.4.21",
    "tailwindcss": "^4.3.3",
    "typescript": "^5.8.2"
  }
}
`;

const NPMRC_CONTENT = `legacy-peer-deps=true
`;

const INDEX_HTML_CONTENT = `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>ФормулаUML — UML-модель и прототип онлайн-калькулятора</title>
    <meta name="description" content="Курсовой проект: разработка UML-модели и интерактивного прототипа модуля онлайн-калькулятора с интеграцией формул, AST-парсером и построением графиков." />
    <meta property="og:title" content="ФормулаUML — UML-модель и прототип онлайн-калькулятора" />
    <meta property="og:description" content="Курсовой проект: разработка UML-модели и интерактивного прототипа модуля онлайн-калькулятора с интеграцией формул." />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&family=JetBrains+Mono:wght@400;500;600&family=Manrope:wght@500;600;700;800&display=swap" rel="stylesheet" />
  </head>
  <body class="bg-[#0B0D12] text-[#F1F5F9] antialiased selection:bg-[#FF5500]/25 selection:text-white">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;

const GITIGNORE_CONTENT = `node_modules/
build/
dist/
coverage/
.DS_Store
*.log
.env*
!.env.example
`;

const ENV_EXAMPLE_CONTENT = `# Optional environment variables
`;

export async function downloadProjectZip(): Promise<void> {
  const zip = new JSZip();

  for (const [rawPath, content] of Object.entries(rootAndSourceFiles)) {
    const cleanPath = rawPath.replace(/^\/+/, '');
    if (typeof content === 'string') {
      zip.file(cleanPath, content);
    }
  }

  zip.file('src/utils/fileManifest.ts', FILE_MANIFEST_SOURCE);
  zip.file('package.json', CLEAN_PACKAGE_JSON);
  zip.file('.npmrc', NPMRC_CONTENT);
  zip.file('index.html', INDEX_HTML_CONTENT);
  zip.file('.gitignore', GITIGNORE_CONTENT);
  zip.file('.env.example', ENV_EXAMPLE_CONTENT);

  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'formula-uml-project.zip';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
