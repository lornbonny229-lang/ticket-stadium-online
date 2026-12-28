// Event images are either full URLs or paths under /uploads on the backend.
export const imageUrl = (path) => {
  if (path.startsWith('http')) return path;
  const backend = import.meta.env.VITE_BACKEND_URL || (import.meta.env.DEV ? 'http://localhost:8000' : '');
  return `${backend}${path}`;
};
