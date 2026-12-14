import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
  test: {
    environment: 'jsdom',
    setupFiles: './tests/setup.ts',
    globals: true,
    css: true,
    coverage: {
      include: [
        'src/api/**/*.ts',
        'src/components/auth/**/*.tsx',
        'src/components/events/EventCard.tsx',
        'src/components/home/SearchBar.tsx',
        'src/hooks/useAuth*.ts*',
        'src/lib/**/*.ts',
        'src/pages/**/*.tsx',
        'src/utils/**/*.ts',
      ],
      exclude: ['src/pages/AuthCallbackPage.tsx', 'src/pages/PlaceholderPage.tsx'],
    },
  },
});
