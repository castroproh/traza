#!/bin/bash
# Screenshot 1: Pantalla principal
npx playwright screenshot "http://localhost:5175" /Users/castrohernandez/Developer/traza/docs/evidencias/entrega-visual/01-pantalla-principal.png --full-page

# Navigate to laboratorio
npx playwright screenshot "http://localhost:5175/text='Ver mi primera lección'" /Users/castrohernandez/Developer/traza/docs/evidencias/entrega-visual/02-laboratorio-experimento.png --full-page

# Navigate to editor
npx playwright screenshot "http://localhost:5175/text='Ver el recorrido'" /Users/castrohernandez/Developer/traza/docs/evidencias/entrega-visual/03-editor-python.png --full-page

# Wait for linea activa
sleep 1
npx playwright screenshot "http://localhost:5175" /Users/castrohernandez/Developer/traza/docs/evidencias/entrega-visual/04-editor-linea-activa.png --full-page

# Consola claro (default)
npx playwright screenshot "http://localhost:5175" /Users/castrohernandez/Developer/traza/docs/evidencias/entrega-visual/05-consola-claro.png --full-page

# Consola oscuro
document.body.setAttribute('data-theme', 'dark')
npx playwright screenshot "http://localhost:5175" /Users/castrohernandez/Developer/traza/docs/evidencias/entrega-visual/06-consola-oscuro.png --full-page

# Registro variables
sleep 1
npx playwright screenshot "http://localhost:5175" /Users/castrohernandez/Developer/traza/docs/evidencias/entrega-visual/07-registro-variables.png --full-page

# Controles reproducción
npx playwright screenshot "http://localhost:5175" /Users/castrohernandez/Developer/traza/docs/evidencias/entrega-visual/08-controles-reproduccion.png --full-page

# Recorrido PACT
sleep 1
npx playwright screenshot "http://localhost:5175" /Users/castrohernandez/Developer/traza/docs/evidencias/entrega-visual/09-recorrido-pact.png --full-page

# Diagnóstico transferencia
npx playwright screenshot "http://localhost:5175" /Users/castrohernandez/Developer/traza/docs/evidencias/entrega-visual/10-diagnostico-transferencia.png --full-page

# Resumen final
npx playwright screenshot "http://localhost:5175" /Users/castrohernandez/Developer/traza/docs/evidencias/entrega-visual/11-resum-final.png --full-page

# Móvil
npx playwright screenshot "http://localhost:5175" /Users/castrohernandez/Developer/traza/docs/evidencias/entrega-visual/12-diseno-mobile.png --full-page
viewport='390x844'
EOF