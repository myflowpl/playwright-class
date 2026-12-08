// Usterki włączone dla tej przeglądarki: serwer wpisuje je do strony (window.USTERKI), zob. app/usterki.mjs.
declare global {
  interface Window {
    USTERKI?: string[];
  }
}

export const usterka = (nazwa: string) => (window.USTERKI ?? []).includes(nazwa);
