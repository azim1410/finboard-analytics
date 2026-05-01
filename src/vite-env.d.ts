/// <reference types="vite/client" />

declare interface ImportMetaEnv {
  readonly VITE_FINNHUB_KEY: string
  readonly [key: string]: string | boolean | undefined
}

declare interface ImportMeta {
  readonly env: ImportMetaEnv
}
