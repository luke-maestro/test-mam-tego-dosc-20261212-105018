import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { TRENINGI } from "../src/index.js";

const SEKRET = "sekret-testowy";

test("strona pokazuje każdy trening", async () => {
  const odpowiedz = await worker.fetch(
    new Request("https://przyklad.invalid/", { headers: { "x-obejscie": SEKRET } }),
    { OBEJSCIE: SEKRET },
  );
  assert.equal(odpowiedz.status, 200);
  const tekst = await odpowiedz.text();
  for (const t of TRENINGI) assert.ok(tekst.includes(`${t.data} · ${t.rodzaj} · ${t.minuty} min`), `brak: ${t.data}`);
});

test("punkt zdrowia odpowiada ok", async () => {
  const odpowiedz = await worker.fetch(new Request("https://przyklad.invalid/zdrowie"));
  assert.equal(odpowiedz.status, 200);
  assert.equal(await odpowiedz.text(), "ok");
});
