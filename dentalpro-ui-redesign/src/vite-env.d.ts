/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DENTALPRO_SERVER_MODE?: 'lan' | 'preview';
  readonly VITE_DENTALPRO_API_BASE?: string;
  readonly VITE_SOCKUDO_APP_KEY?: string;
  readonly VITE_SOCKUDO_HOST?: string;
  readonly VITE_SOCKUDO_PORT?: string;
  readonly VITE_SOCKUDO_SCHEME?: 'http' | 'https';
}
