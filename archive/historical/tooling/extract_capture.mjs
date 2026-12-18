import { chromium } from '/Users/castrohernandez/Developer/traza/node_modules/playwright/lib/esm/chromium.js';

async function main() {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  await page.goto('http://localhost:5175');
  await page.waitForLoadState('networkidle');

  // 01 - Pantalla principal
  await page.screenshot({ path: '/Users/castrohernandez/Developer/traza/docs/evidencias/entrega-visual/01-pantalla-principal.png', fullPage: true });
  console.log('01 done');

  // 02 - Laboratorio
  await page.click('text=Ver mi primera lección');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: '/Users/castrohernandez/Developer/traza/docs/evidencias/entrega-visual/02-laboratorio-experimento.png', fullPage: true });
  console.log('02 done');

  // 03 - Editor Python
  await page.click('text=Ver el recorrido');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: '/Users/castrohernandez/Developer/traza/docs/evidencias/entrega-visual/03-editor-python.png', fullPage: true });
  console.log('03 done');

  // 04 - Línea activa
  await page.waitForTimeout(1000);
  await page.screenshot({ path: '/Users/castrohernandez/Developer/traza/docs/evidencias/entrega-visual/04-editor-linea-activa.png', fullPage: true });
  console.log('04 done');

  // 05 - Consola claro
  await page.screenshot({ path: '/Users/castrohernandez/Developer/traza/docs/evidencias/entrega-visual/05-consola-claro.png', fullPage: true });
  console.log('05 done');

  // 06 - Consola oscuro
  await page.evaluate(() => document.body.setAttribute('data-theme', 'dark'));
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: '/Users/castrohernandez/Developer/traza/docs/evidencias/entrega-visual/06-consola-oscuro.png', fullPage: true });
  console.log('06 done');

  // 07 - Registro variables
  await page.waitForTimeout(1000);
  await page.screenshot({ path: '/Users/castrohernandez/Developer/traza/docs/evidencias/entrega-visual/07-registro-variables.png', fullPage: true });
  console.log('07 done');

  // 08 - Controles reproducción
  await page.screenshot({ path: '/Users/castrohernandez/Developer/traza/docs/evidencias/entrega-visual/08-controles-reproduccion.png', fullPage: true });
  console.log('08 done');

  // 09 - Recorrido PACT
  await page.waitForTimeout(1000);
  await page.screenshot({ path: '/Users/castrohernandez/Developer/traza/docs/evidencias/entrega-visual/09-recorrido-pact.png', fullPage: true });
  console.log('09 done');

  // 10 - Diagnóstico transferencia
  await page.screenshot({ path: '/Users/castrohernandez/Developer/traza/docs/evidencias/entrega-visual/10-diagnostico-transferencia.png', fullPage: true });
  console.log('10 done');

  // 11 - Resumen final
  await page.screenshot({ path: '/Users/castrohernandez/Developer/traza/docs/evidencias/entrega-visual/11-resum-final.png', fullPage: true });
  console.log('11 done');

  // 10 - Móvil
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: '/Users/castrohernandez/Developer/traza/docs/evidencias/entrega-visual/12-diseno-mobile.png', fullPage: true });
  console.log('12 done');

  await browser.close();
}

main().catch(err => { console.error(err); process.exit(1); });