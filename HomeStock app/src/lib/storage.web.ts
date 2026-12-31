// En el navegador la sesión queda en localStorage, sin cifrar
export const storage = {
  getItem: async (name: string) => window.localStorage.getItem(name),
  setItem: async (name: string, value: string) => window.localStorage.setItem(name, value),
  removeItem: async (name: string) => window.localStorage.removeItem(name),
};
