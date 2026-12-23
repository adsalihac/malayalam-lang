/** localStorage that quietly does nothing when the browser blocks it. */
export const storage = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(`mlang:${key}`);
    } catch {
      return null;
    }
  },
  set(key: string, value: string): void {
    try {
      localStorage.setItem(`mlang:${key}`, value);
    } catch {
      // Private mode or full storage: carry on without saving.
    }
  },
};
