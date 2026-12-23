/** Kept for this visit when the browser won't store anything. */
const memory: Record<string, string> = {};

/** localStorage that carries on without saving when the browser blocks it. */
export const storage = {
  get(key: string): string | null {
    try {
      return memory[key] ?? localStorage.getItem(`mlang:${key}`);
    } catch {
      return null;
    }
  },
  set(key: string, value: string): void {
    try {
      localStorage.setItem(`mlang:${key}`, value);
      delete memory[key];
    } catch {
      // Private mode or full storage.
      memory[key] = value;
    }
  },
};
