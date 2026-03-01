const STORAGE_KEY = "cekitungan-game";

export const saveToStorage = (data: unknown) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const loadFromStorage = <T>(): T | null => {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : null;
};

export const clearStorage = () => {
  localStorage.removeItem(STORAGE_KEY);
};
