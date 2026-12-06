import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.rackedfitness.app',
  appName: 'Racked',
  webDir: 'www',
  server: {
    url: 'https://racked-xyao.vercel.app',
    cleartext: false,
    // Bundled page shown instead of a blank screen when the site can't load
    // (offline, or the server is down) — App Review guideline 2.1.
    errorPath: 'offline.html',
  },
};

export default config;
