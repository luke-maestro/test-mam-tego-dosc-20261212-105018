// Dziennik treningów: strona z listą treningów Ani i punkt zdrowia. Worker na Cloudflare Workers.
// Pierwsza publikacja za flagą (pole „ochrona: flaga /wejscie” w ## Wdrożenie): treść widzi robot z nagłówkiem
// X-Obejscie równym sekretowi OBEJSCIE i właściciel z ciasteczkiem z krótkotrwałego linku, który /wejscie daje tylko
// z tym nagłówkiem. Mała zmiana po „tak” właściciela usuwa ten kod i pole „ochrona”.
import { html } from "./odpowiedz.js";

export const TRENINGI = [
  { data: "2026-12-08", rodzaj: "bieg", minuty: 32 },
  { data: "2026-12-10", rodzaj: "rower", minuty: 55 },
];

export function strona(treningi) {
  const wiersze = treningi.map((t) => `<li>${t.data} · ${t.rodzaj} · ${t.minuty} min</li>`).join("");
  return `<!doctype html><html lang="pl"><meta charset="utf-8"><title>Dziennik treningów</title>` +
    `<h1>Dziennik treningów</h1><ul id="treningi">${wiersze}</ul></html>`;
}

const WAZNOSC_S = 600;
const BRAK = () => new Response("nie ma takiej strony", { status: 404 });

async function podpis(sekret, tekst) {
  const kodowanie = new TextEncoder();
  const klucz = await crypto.subtle.importKey("raw", kodowanie.encode(sekret), { name: "HMAC", hash: "SHA-256" },
    false, ["sign"]);
  const bajty = new Uint8Array(await crypto.subtle.sign("HMAC", klucz, kodowanie.encode(tekst)));
  return Array.from(bajty, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function wazny(sekret, znak) {
  const [termin, podpisany] = String(znak || "").split(".");
  return Boolean(sekret && termin && Number(termin) > Date.now() / 1000 && podpisany === await podpis(sekret, termin));
}

function ciasteczko(request) {
  const para = (request.headers.get("cookie") || "").split(";").map((c) => c.trim()).find((c) => c.startsWith("flaga="));
  return para ? para.slice("flaga=".length) : "";
}

export default {
  async fetch(request, env = {}) {
    const url = new URL(request.url);
    if (url.pathname === "/zdrowie") {
      return new Response("ok", { headers: { "content-type": "text/plain; charset=utf-8" } });
    }
    const sekret = env.OBEJSCIE || "";
    const robot = Boolean(sekret) && request.headers.get("x-obejscie") === sekret;
    if (url.pathname === "/wejscie") {
      if (!robot) return BRAK();
      const termin = String(Math.floor(Date.now() / 1000) + WAZNOSC_S);
      return new Response(`${url.origin}/wejscie/${termin}.${await podpis(sekret, termin)}`);
    }
    if (url.pathname.startsWith("/wejscie/")) {
      const znak = url.pathname.slice("/wejscie/".length);
      if (!(await wazny(sekret, znak))) return BRAK();
      return new Response(null, { status: 302, headers: {
        location: "/", "set-cookie": `flaga=${znak}; Path=/; Max-Age=${WAZNOSC_S}; HttpOnly; Secure; SameSite=Lax`,
      } });
    }
    if (!robot && !(await wazny(sekret, ciasteczko(request)))) return BRAK();
    if (url.pathname === "/") {
      return html(strona(TRENINGI));
    }
    return BRAK();
  },
};
