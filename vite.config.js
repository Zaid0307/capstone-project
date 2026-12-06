import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
  },
  build: {
    // Same output folder as Create React App, so the Vercel setup keeps working.
    outDir: 'build',
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',
    css: false,
    // Only app tests: design-handoff holds mockup scripts and browser profiles
    // whose bundled files would otherwise be collected as tests.
    include: ['src/**/*.test.{js,jsx}'],
    // Click-through tests take a few seconds; under parallel load they need more room.
    // 30 s: the longest click-through tests (diary, plan editing) passed alone
    // in 3-8 s but timed out at 15 s when another heavy process shared the CPU.
    testTimeout: 30000,
    // Half of the cores: the click-through files (App, plan editor) are CPU-bound
    // in jsdom; with a worker per core they starved each other and ran into the
    // time limit (E141). Fewer workers finish the whole run as fast and reliably.
    maxWorkers: '50%',
  },
});
