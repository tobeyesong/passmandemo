import assert from "node:assert/strict";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { createApp } from "./app.js";

test("serves the tour while the shared database is unavailable", async (t) => {
  let ready = false;
  const app = createApp({ serveFrontend: true, databaseReady: () => ready });
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const root = "http://127.0.0.1:" + server.address().port;

  const page = await fetch(root + "/tour");
  assert.equal(page.status, 200);
  assert.equal(
    await page.text(),
    await readFile("frontend/build/index.html", "utf8")
  );

  for (const route of ["/api/passwords", "/api/notes"]) {
    const response = await fetch(root + route);
    assert.equal(response.status, 503);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.match((await response.json()).message, /sample vault/);
  }

  ready = true;
  const missing = await fetch(root + "/api/unknown");
  assert.equal(missing.status, 404);
  assert.match(missing.headers.get("content-type"), /application\/json/);
});
