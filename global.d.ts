// src/global.d.ts
// Fix: Removed `export {};` and declared directly in the global ambient context
// to resolve potential conflicts with how 'window.aistudio' might be implicitly declared elsewhere,
// which can cause "All declarations of 'aistudio' must have identical modifiers" errors.
interface AIStudio {
  hasSelectedApiKey: () => Promise<boolean>;
  openSelectKey: () => Promise<void>;
}

// Fix: Wrapped the Window interface extension in declare global { ... }
// to correctly declare properties on the global Window object.
declare global {
  interface Window {
    aistudio: AIStudio;
  }
}