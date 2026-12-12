// Sprawdzenie na żywo kroku „strona” według wzoru startera Factory: z PORT (przed publikacją, na commicie gałęzi)
// starter uruchamia instancję testową Workera na HOST (domyślnie 127.0.0.1) i PORT w swoim procesie; bez PORT
// (wersja bez włączenia pod jej adresem i produkcja po publikacji) niczego nie uruchamia. Potem zwykły GET adresu
// z NA_ZYWO_ADRES, bez dodatkowych nagłówków, i plik wyniku pod NA_ZYWO_WYNIK.
import { writeFileSync } from "node:fs";
import { instancja } from "./lokalnie.js";
import { TRENINGI } from "../src/index.js";

const serwer = process.env.PORT
  ? await instancja(process.env.PORT, process.env.HOST || "127.0.0.1")
  : null;
const adres = process.env.NA_ZYWO_ADRES;
let wynik;
let dowod = "strona: brak odpowiedzi";
try {
  const odpowiedz = await fetch(new URL("/", adres));
  const tekst = await odpowiedz.text();
  dowod = `strona: HTTP ${odpowiedz.status}`;
  const brakuje = TRENINGI.filter((t) => !tekst.includes(`${t.data} · ${t.rodzaj} · ${t.minuty} min`));
  wynik = odpowiedz.status === 200 && brakuje.length === 0
    ? { wynik: "przeszło", powod: "strona odpowiada 200 z listą treningów" }
    : { wynik: "nie przeszło", powod: odpowiedz.status !== 200
      ? `strona odpowiada HTTP ${odpowiedz.status}`
      : `na stronie brakuje treningów: ${brakuje.map((t) => t.data).join(", ")}` };
} catch (blad) {
  wynik = { wynik: "nie przeszło", powod: `brak odpowiedzi: ${blad.message}` };
}
writeFileSync(process.env.NA_ZYWO_WYNIK, JSON.stringify({
  ...wynik, ustawienia: "docelowe", atrapy: [], uslugi: [], dowod,
  sprzatanie: { usuniete: [], wynik: "nic nie tworzy" },
}));
if (serwer) serwer.close();
