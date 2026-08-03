/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly BASE_URL: string;
  readonly DEV: boolean;
  readonly PROD: boolean;
  readonly VITE_WP_API: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
