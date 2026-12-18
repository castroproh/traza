/**
 * Spike acotado de aislamiento (Fase 0).
 *
 * Ejecuta sondas en Chromium real sobre:
 *   1. Un Worker normal sin CSP (control): qué permite el Worker por sí solo.
 *   2. Un Worker normal bajo CSP restrictiva en página de mismo origen.
 *   3. Un Worker creado dentro de un iframe con sandbox="allow-scripts" y CSP.
 *   4. Terminación de un Worker en bucle infinito y recuperación con uno nuevo.
 *
 * No modifica el producto ni instala dependencias. Usa `@playwright/test` ya
 * presente en el proyecto. Los resultados son evidencia acotada de este
 * navegador/versión, no una demostración de aislamiento absoluto.
 */

/**
 * Procedencia Fase 0:
 * [HECHO] Spike ejecutable con Playwright/Chromium sobre servidores locales;
 * resultados observados en `resultados-2026-12-18.json`.
 * [PROPUESTA] Evidencia acotada para revisar aislamiento; no integra cambios al producto.
 * [LÍMITE] No demuestra aislamiento absoluto, cuota de memoria ni bloqueo de importScripts.
 * [NO VERIFICADO] Otros navegadores, sistemas operativos, versiones o despliegues reales.
 */
import http from "node:http";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("@playwright/test");

/**
 * Código que corre DENTRO del Worker. Se serializa a texto para servir el
 * mismo cuerpo en el Worker normal, el Worker de control y el Worker blob.
 */
function workerMain(config) {
  const { origin, crossOrigin, wsOrigin } = config;
  self.onmessage = async (event) => {
    if (event.data === "spin") {
      // Bucle deliberadamente hostil para probar terminación desde el cliente.
      while (true) {}
    }
    if (event.data !== "go") return;
    const out = {
      kind: "probe",
      href: self.location.href,
      origin: self.origin,
    };
    const check = async (name, fn) => {
      try {
        out[name] = { ok: true, value: await fn() };
      } catch (error) {
        out[name] = { ok: false, error: String(error) };
      }
    };

    await check("document", () => typeof document);
    await check("window", () => typeof window);
    await check("localStorage", () => {
      localStorage.setItem("spike-probe", "1");
      return localStorage.getItem("spike-probe");
    });
    await check("sessionStorage", () => {
      sessionStorage.setItem("spike-probe", "1");
      return sessionStorage.getItem("spike-probe");
    });
    await check(
      "indexedDB",
      () =>
        new Promise((resolve, reject) => {
          if (typeof indexedDB === "undefined") {
            reject(new Error("undefined"));
            return;
          }
          let finished = false;
          const finish = (fn, value) => {
            if (finished) return;
            finished = true;
            fn(value);
          };
          const timer = setTimeout(() => finish(reject, new Error("timeout")), 1200);
          try {
            const request = indexedDB.open("spike-probe", 1);
            request.onerror = () => {
              clearTimeout(timer);
              finish(reject, request.error || new Error("idb error"));
            };
            request.onblocked = () => {
              clearTimeout(timer);
              finish(reject, new Error("blocked"));
            };
            request.onsuccess = () => {
              clearTimeout(timer);
              const db = request.result;
              try {
                db.close();
                indexedDB.deleteDatabase("spike-probe");
              } catch {
                // Solo es limpieza de la sonda.
              }
              finish(resolve, "opened");
            };
          } catch (error) {
            clearTimeout(timer);
            finish(reject, error);
          }
        }),
    );
    await check("caches", async () => {
      if (typeof caches === "undefined") throw new Error("undefined");
      const cache = await caches.open("spike-probe");
      const count = (await cache.keys()).length;
      try {
        await caches.delete("spike-probe");
      } catch {
        // Limpieza best-effort.
      }
      return count;
    });
    await check("fetchSelf", async () => {
      const response = await fetch(origin + "/probe?from=fetch");
      return response.status;
    });
    await check("fetchCrossOrigin", async () => {
      const response = await fetch(crossOrigin + "/cross-probe?from=fetch");
      return response.status;
    });
    await check(
      "xhrSelf",
      () =>
        new Promise((resolve, reject) => {
          try {
            const xhr = new XMLHttpRequest();
            xhr.open("GET", origin + "/probe?from=xhr");
            xhr.onload = () => resolve(xhr.status);
            xhr.onerror = () => reject(new Error("xhr error"));
            xhr.send();
          } catch (error) {
            reject(error);
          }
        }),
    );
    await check(
      "websocket",
      () =>
        new Promise((resolve, reject) => {
          let finished = false;
          const finish = (fn, value) => {
            if (finished) return;
            finished = true;
            fn(value);
          };
          try {
            const ws = new WebSocket(wsOrigin + "/ws");
            ws.onopen = () => {
              try {
                ws.close();
              } catch {
                // Ignorar.
              }
              finish(resolve, "opened");
            };
            ws.onerror = () => finish(reject, new Error("ws error"));
            setTimeout(() => finish(reject, new Error("timeout")), 1200);
          } catch (error) {
            finish(reject, error);
          }
        }),
    );
    await check("importScriptsSelf", () => {
      importScripts(origin + "/probe.js?from=import");
      return typeof self.__probeLoaded === "number" ? self.__probeLoaded : "unknown";
    });
    self.postMessage(out);
  };
}

const HOST_CSP =
  "default-src 'none'; script-src 'self' blob:; worker-src 'self' blob:; frame-src 'self'; connect-src 'none'; img-src 'none'; style-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";

function readBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", () => resolve(""));
  });
}

const counts = {
  probeHits: 0,
  probeJsHits: 0,
  crossHits: 0,
  wsUpgradeHits: 0,
};

let mainPort = 0;
let crossPort = 0;

const crossServer = http.createServer((req, res) => {
  const path = (req.url || "/").split("?")[0];
  if (path === "/cross-probe") {
    counts.crossHits += 1;
    res.writeHead(200, {
      "Content-Type": "text/plain",
      "Access-Control-Allow-Origin": "*",
    });
    res.end("cross-ok");
    return;
  }
  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("not found");
});

const mainServer = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "127.0.0.1"}`);
  const path = url.pathname;
  await readBody(req);

  const origin = `http://127.0.0.1:${mainPort}`;
  const crossOrigin = `http://127.0.0.1:${crossPort}`;
  const wsOrigin = `ws://127.0.0.1:${mainPort}`;
  const config = { origin, crossOrigin, wsOrigin };
  const workerSource = `(${workerMain.toString()})(${JSON.stringify(config)});`;

  if (path === "/probe" || path === "/probe.js") {
    if (path === "/probe") counts.probeHits += 1;
    else counts.probeJsHits += 1;
    res.writeHead(200, { "Content-Type": path === "/probe.js" ? "text/javascript" : "text/plain" });
    res.end(
      path === "/probe.js"
        ? "self.__probeLoaded = (self.__probeLoaded || 0) + 1;"
        : "probe-ok",
    );
    return;
  }

  if (path === "/control.html") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end('<!doctype html><meta charset="utf-8"><script src="/control.js"></script>');
    return;
  }
  if (path === "/control.js") {
    res.writeHead(200, { "Content-Type": "text/javascript" });
    res.end(`
      window.__result = new Promise((resolve) => {
        const worker = new Worker("/control-worker.js");
        worker.onmessage = (event) => {
          resolve(event.data);
          worker.terminate();
        };
        worker.onerror = (event) => {
          resolve({ kind: "error", message: String(event.message || "error") });
        };
        worker.postMessage("go");
      });
    `);
    return;
  }
  if (path === "/control-worker.js") {
    res.writeHead(200, { "Content-Type": "text/javascript" });
    res.end(workerSource);
    return;
  }

  const cspHeaders = {
    "Content-Type": "text/html; charset=utf-8",
    "Content-Security-Policy": HOST_CSP,
  };
  const cspScriptHeaders = {
    "Content-Type": "text/javascript",
    "Content-Security-Policy": HOST_CSP,
  };

  if (path === "/worker.js") {
    res.writeHead(200, cspScriptHeaders);
    res.end(workerSource);
    return;
  }
  if (path === "/host.js") {
    res.writeHead(200, cspScriptHeaders);
    res.end(`
      window.__hostResult = new Promise((resolve) => {
        const result = { normal: null, sandbox: null, iframeDomAccess: null, recovery: null };
        let normalDone = false;
        let sandboxDone = false;
        let recoveryDone = false;
        const finish = () => {
          if (normalDone && sandboxDone && recoveryDone) resolve(result);
        };
        const normal = new Worker("/worker.js");
        normal.onmessage = (event) => {
          result.normal = event.data;
          normalDone = true;
          normal.terminate();
          finish();
        };
        normal.onerror = (event) => {
          result.normal = { kind: "error", message: String(event.message || "error") };
          normalDone = true;
          finish();
        };
        normal.postMessage("go");

        const iframe = document.createElement("iframe");
        iframe.setAttribute("sandbox", "allow-scripts");
        iframe.src = "/sandbox.html";
        window.addEventListener("message", (event) => {
          if (event.data && event.data.kind === "spike-sandbox") {
            result.sandbox = event.data.payload;
            if (event.source && event.source === iframe.contentWindow) {
              try {
                result.iframeDomAccess = {
                  contentDocument: iframe.contentDocument === null ? "null" : "readable",
                  contentWindowDocument: typeof iframe.contentWindow.document,
                };
              } catch (error) {
                result.iframeDomAccess = { contentWindowDocument: String(error) };
              }
            }
            sandboxDone = true;
            finish();
          }
        });
        iframe.onload = () => {
          try {
            result.iframeDomAccess = {
              contentDocument: iframe.contentDocument === null ? "null" : "readable",
            };
          } catch (error) {
            result.iframeDomAccess = { contentDocument: String(error) };
          }
        };
        (document.body || document.documentElement).appendChild(iframe);

        // Terminación y recuperación con un Worker en bucle infinito.
        (async () => {
          const spin = new Worker("/worker.js");
          spin.postMessage("spin");
          await new Promise((r) => setTimeout(r, 120));
          const started = performance.now();
          spin.terminate();
          const terminatedInMs = Math.round(performance.now() - started);
          const fresh = new Worker("/worker.js");
          const freshResult = await new Promise((resolve) => {
            const timer = setTimeout(() => resolve({ ok: false, error: "timeout" }), 3000);
            fresh.onmessage = (event) => {
              clearTimeout(timer);
              resolve({ ok: true, kind: event.data.kind });
            };
            fresh.onerror = (event) => {
              clearTimeout(timer);
              resolve({ ok: false, error: String(event.message || "error") });
            };
            fresh.postMessage("go");
          });
          fresh.terminate();
          result.recovery = { terminatedInMs, freshWorker: freshResult };
          recoveryDone = true;
          finish();
        })();
      });
    `);
    return;
  }
  if (path === "/host.html") {
    res.writeHead(200, cspHeaders);
    res.end(
      '<!doctype html><meta charset="utf-8"><title>spike-host</title><script src="/host.js"></script>',
    );
    return;
  }
  if (path === "/sandbox.html") {
    res.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": HOST_CSP,
    });
    res.end(
      '<!doctype html><meta charset="utf-8"><title>spike-sandbox</title><script src="/sandbox.js"></script>',
    );
    return;
  }
  if (path === "/sandbox.js") {
    res.writeHead(200, {
      "Content-Type": "text/javascript",
      "Content-Security-Policy": HOST_CSP,
    });
    res.end(`
      (async () => {
        const CONFIG = ${JSON.stringify(config)};
        const WORKER_MAIN = ${JSON.stringify(workerMain.toString())};
        const payload = { iframe: {}, worker: null };
        const check = async (name, fn) => {
          try {
            payload.iframe[name] = { ok: true, value: await fn() };
          } catch (error) {
            payload.iframe[name] = { ok: false, error: String(error) };
          }
        };
        await check("document", () => typeof document);
        await check("origin", () => window.origin);
        await check("parentDocument", () => typeof window.parent.document);
        await check("parentStorage", () => {
          const value = window.parent.localStorage.getItem("traza:spike");
          return String(value);
        });
        await check("frameElement", () => typeof window.frameElement);

        const source = "(" + WORKER_MAIN + ")(" + JSON.stringify(CONFIG) + ");";
        let blobUrl = null;
        try {
          blobUrl = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
          payload.workerBlobUrl = blobUrl;
          const worker = new Worker(blobUrl);
          payload.worker = await new Promise((resolve) => {
            const timer = setTimeout(() => resolve({ kind: "timeout" }), 6000);
            worker.onmessage = (event) => {
              clearTimeout(timer);
              worker.terminate();
              resolve(event.data);
            };
            worker.onerror = (event) => {
              clearTimeout(timer);
              resolve({ kind: "error", message: String(event.message || "error") });
            };
            worker.postMessage("go");
          });
        } catch (error) {
          payload.worker = { kind: "error", message: String(error) };
        } finally {
          if (blobUrl) {
            try {
              URL.revokeObjectURL(blobUrl);
            } catch {
              // Ignorar.
            }
          }
        }
        window.parent.postMessage({ kind: "spike-sandbox", payload }, "*");
      })();
    `);
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("not found");
});

mainServer.on("upgrade", (_req, socket) => {
  counts.wsUpgradeHits += 1;
  socket.destroy();
});

await new Promise((resolve) => crossServer.listen(0, "127.0.0.1", resolve));
crossPort = crossServer.address().port;
await new Promise((resolve) => mainServer.listen(0, "127.0.0.1", resolve));
mainPort = mainServer.address().port;

const browser = await chromium.launch({ headless: true });
const consoleErrors = [];
try {
  const context = await browser.newContext();
  const controlPage = await context.newPage();
  controlPage.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(`control: ${message.text()}`);
  });

  const controlCountsBefore = { ...counts };
  await controlPage.goto(`http://127.0.0.1:${mainPort}/control.html`);
  await controlPage.waitForFunction(() => Boolean(window.__result), null, { timeout: 15000 });
  const controlResult = await controlPage.evaluate(() => window.__result);
  const controlCountsAfter = { ...counts };
  const controlDelta = {
    probeHits: controlCountsAfter.probeHits - controlCountsBefore.probeHits,
    probeJsHits: controlCountsAfter.probeJsHits - controlCountsBefore.probeJsHits,
    crossHits: controlCountsAfter.crossHits - controlCountsBefore.crossHits,
    wsUpgradeHits: controlCountsAfter.wsUpgradeHits - controlCountsBefore.wsUpgradeHits,
  };

  const hostPage = await context.newPage();
  hostPage.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(`host: ${message.text()}`);
  });
  const hostCountsBefore = { ...counts };
  await hostPage.goto(`http://127.0.0.1:${mainPort}/host.html`);
  await hostPage.waitForFunction(() => Boolean(window.__hostResult), null, { timeout: 15000 });
  const hostResult = await hostPage.evaluate(() => window.__hostResult);
  const hostCountsAfter = { ...counts };
  const hostDelta = {
    probeHits: hostCountsAfter.probeHits - hostCountsBefore.probeHits,
    probeJsHits: hostCountsAfter.probeJsHits - hostCountsBefore.probeJsHits,
    crossHits: hostCountsAfter.crossHits - hostCountsBefore.crossHits,
    wsUpgradeHits: hostCountsAfter.wsUpgradeHits - hostCountsBefore.wsUpgradeHits,
  };

  const browserVersion = browser.version();
  console.log(
    JSON.stringify(
      {
        date: new Date().toISOString(),
        browser: `Chromium ${browserVersion}`,
        csp: HOST_CSP,
        controlWithoutCsp: controlResult,
        controlNetworkHits: controlDelta,
        hostWithCspAndSandboxIframe: hostResult,
        hostNetworkHits: hostDelta,
        cspErrorsObserved: consoleErrors.filter((line) =>
          /Content Security Policy|CSP|Refused to/i.test(line),
        ),
        totalCspErrorLines: consoleErrors.length,
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
  await new Promise((resolve) => mainServer.close(resolve));
  await new Promise((resolve) => crossServer.close(resolve));
}
