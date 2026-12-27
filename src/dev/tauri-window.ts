export function getCurrentWindow() {
  return {
    close: async () => window.close(),
  };
}
