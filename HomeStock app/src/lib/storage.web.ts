// En el navegador la sesión queda en localStorage, sin cifrar
export const storage = {
  getItem: async (name: string) => window.localStorage.getItem(name),
  setItem: async (name: string, value: string) => window.localStorage.setItem(name, value),
  removeItem: async (name: string) => {
    try { window.localStorage.removeItem(name); }
    // Si no se puede borrar, se vacía: una sesión vacía no se restaura
    catch { window.localStorage.setItem(name, ''); }
  },
};
