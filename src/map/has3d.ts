// Whether the 3D map can be shown (it needs the LINZ key for its tiles).
// A file of its own: the 2D map imports this, not terrain3d.ts, so MapLibre
// (~1.3 MB with its worker) is only downloaded when 3D is opened.
export const HAS_3D = Boolean(import.meta.env.VITE_LINZ_API_KEY);
