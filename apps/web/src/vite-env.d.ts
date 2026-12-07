interface ImportMetaEnv {
  // Base URL of the API, e.g. http://localhost:8080/api
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
