// >>> fileTransfer:begin — subpath support
// Build-time basepath injected via VITE_BASEPATH on the server; defaults to '/'.
export const BASE_PATH = (import.meta.env.VITE_BASEPATH || '/').replace(/\/$/, '')
// <<< fileTransfer:end
