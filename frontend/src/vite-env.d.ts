/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL dell'API, comprensiva di `/api`. Se assente si usa il proxy Vite. */
  readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
