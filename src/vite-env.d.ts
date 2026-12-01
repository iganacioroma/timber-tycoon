/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "crazygames" sólo en la versión para CrazyGames (ver .env.crazygames). */
  readonly VITE_PLATFORM?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
