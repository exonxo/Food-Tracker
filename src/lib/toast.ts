type Listener = (message: string) => void;

const listeners = new Set<Listener>();

export const toast = {
  emit(message: string) {
    listeners.forEach((l) => l(message));
  },
  subscribe(l: Listener): () => void {
    listeners.add(l);
    return () => listeners.delete(l);
  }
};
