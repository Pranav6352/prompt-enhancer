import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.aipromptenhancer.app',
  appName: 'AI Prompt Enhancer',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
