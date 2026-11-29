# Estado operativo integral — Burbujas Nails (1 noviembre 2026)

## Alcance y evidencias
- Proyecto: `medinacaj/burbujasnails`, GitHub Pages; catálogo original estático de 27 servicios, 10 fotografías WebP, dirección Maipú 1020, oficina 4, Concepción.
- Los controles `tests/site-integrity.mjs` y `tests/browser-smoke.mjs` se ejecutan en PR y `master`. La auditoría automática de accesibilidad comprueba errores de impacto grave/crítico WCAG 2.2 AA en páginas públicas; **no certifica conformidad WCAG**.
- Se ha reforzado el contraste de textos, etiquetas accesibles y el aviso de privacidad sin alterar precios, servicios, fotografías, ubicación ni cuentas externas.
- Se configuró `tests/production-health.mjs` mediante `.github/workflows/availability.yml` para comprobar producción diariamente y tras cada fusión. Su ejecución efectiva solo se da por verificada con el resultado de GitHub Actions.

## Pendientes que requieren acceso a cuentas o aprobación comercial

| Acción | Responsable / ubicación | Aceptación requerida |
|---|---|---|
| Proteger `master` | GitHub → Settings → Branches/Rulesets | PR obligatorio, CI `static-security` y `browser-smoke` obligatorios, bloquear `force push`/borrados; mantener un proceso de recuperación autorizado |
| Autenticación de gestión de precios | Supabase proyecto **nuevo exclusivo** | Alta de proyecto con costo validado, usuario Auth autorizado, OTP, migración de `bn_prices_schema.sql`, políticas RLS probadas con usuarios anon/no admin/admin, respaldo y recuperación |
| Activar protección CDN | Cloudflare → DNS/Security/SSL | Comprobar primero que proxy no interfiera con GitHub Pages, certificados, MX/TXT y redirecciones; probar SSL/TLS; habilitar WAF/limitación según tráfico real, sin forzar HSTS ni CSP HTTP sin prueba |
| Search Console | Google Search Console + DNS | Validar TXT real de la propiedad, enviar sitemap y comprobar indexación sin inventar token ni acceso |
| Perfil de Empresa | Google Business Profile | Reclamación/verificación legítima de la ficha, horarios reales, fotografías y NAP; no duplicar la ficha |
| Medición digital | Google Analytics / Search Console | Decidir si se necesita medición; inventariar cookies, IP y bases legales antes de activar etiquetas |
| Conformidad comercial y privacidad | Responsable del negocio | Validar nombre/RUT legal aplicable, condiciones de pago/reserva/cancelación, retención de mensajes y autorizaciones fotográficas |
| Credenciales históricas | Propietario de cuentas | Rotar credenciales antiguas reutilizadas y activar MFA; sin exponer secretos en Issues públicos |

## Comprobación tras fusión
1. CI verde en el SHA fusionado, **no solo en la rama del PR**.
2. GitHub Pages finaliza correctamente en el mismo SHA.
3. Comprobar con navegador real `https://burbujasnails.cl` y `https://www.burbujasnails.cl` (TLS, redirecciones, DNS, HTML).
4. Medir PageSpeed Insights móvil/escritorio y distinguir datos de campo (CrUX p75) de laboratorio. No establecer LCP/INP/CLS reales sin mediciones.
5. Para restaurar: revertir PR o volver al commit estable previo mediante un PR controlado, comprobando integridad y despliegue.

## Límites de seguridad
- GitHub Pages no permite configurar por estos archivos las cabeceras HTTP `frame-ancestors`/HSTS. La meta-CSP no las sustituye; revisarlas en la infraestructura compatible tras autorización.
- Ninguna medida evita al 100% la copia de recursos públicos.
- No instalar scripts de rastreo, popups de cookies o servicios de pago sin necesidades verificadas.

## Arquitectura OnePage — decisión 2026-11-01
Se retiran las páginas promocionales `/servicios.html` y `/cejas-concepcion.html` y se concentra catálogo y precios en `/#servicios`. Enlaces, sitemap, pruebas y empaquetado se ajustan. Quedan pendientes redirecciones HTTP 301 desde Cloudflare u otro proveedor con permisos y verificación de indexación; GitHub Pages no las proporciona por sí mismo. El panel Supabase sigue desconectado.

## 29-11-2026 — recuperación parcial y verificable del PR #35

Se conserva #35 y su rama. Se recuperan únicamente la seguridad de sesión del panel de precios y sus pruebas en `codex/recuperar-gestion-precios-35-20261129`: cierre local remoto de sesión, bloqueo al recibir 401/403, protección de guardado y descarte de respuestas de otra sesión. `gestion.js`, `gestion.html` y `tests/gestion-precios.mjs` coincidían por blob con la base original y se recuperaron byte a byte de #35 (incluida versión de caché). Se aisló `smokeGestion` de las pruebas de navegador y se exigió realmente una respuesta de logout local, evitando la aserción vacía. Último commit de código `9cff766503bcaba2db52b3e63685905911491817`. No se activa Supabase ni se cambia catálogo, tarifas o fotos. El backend de navegador es sintético; CI de la nueva rama pendiente; sin pruebas locales ni despliegue. Siguiente: revisar CI de esta rama y después recuperar los cambios de catálogo/WhatsApp de #35 sobre el HTML/JS actual, sin restaurar archivos obsoletos ni publicar credenciales.

### 29-11-2026 — integración confirmada de seguridad del panel

#41 fusionado en `master` como `3470a3dfd5a85f542dac94e5423ab54fd0325628`, HEAD `084d026ce6f001a04cc5fe2c67d6cd65a853f6ba`. Primer run 46235710816: estático success, navegador failure por contar solo un logout; una cuenta sin rol ya revoca su sesión y 401 fuerza una segunda revocación. El test espera ambos POST y CI 46235869758 success (static-security y Chromium/Firefox/WebKit). Sin verificación del hosting ni activación Supabase. #35 permanece abierto: catálogo, WhatsApp, estilos y workflows aún divergentes. Siguiente: reconciliar esos cambios contra master actual y verificar CI. El formulario Codex se reubica sobre esta base.

## 29-11-2026 — recuperación de filtros y consulta WhatsApp (#35)

Sobre master `8ead6e0cbf9b637fadd7259cfd8eb8fe6017f4ef`: recuperar limpieza de filtros, categorías móviles y enlace alternativo de consulta (fecha es-CL; se invalida al editar campos; acceso flotante no tapa formulario). Se conserva galería, catálogo de 27 servicios, precios actuales, CSP y Supabase deshabilitado. Se incorporan aserciones de regresión a la suite existente y se actualizan versiones de recursos por blob Git. Rama `codex/recuperar-catalogo-whatsapp-35-20261129`; CI y navegador pendientes, sin despliegue. Siguiente: validar suites completas, revisar el cambio de catálogo remoto y workflows de #35 por separado sin deshacer controles actuales.

### 29-11-2026 — catálogo activo y veracidad de sincronización (#35, #44)

CI del candidato anterior `ffe4c73a4264788c69ee1b79af088095cef8e653`: run 46238157080 success (seguridad estática y los tres motores). En el nuevo commit se recupera la validación del catálogo activo de #35: identidades originales fijas (27), respuestas válidas de 0–27 activas, sin duplicados ni campos fuera de límites; estado de sincronización no anuncia precios vigentes si hay identidad inválida. Selector, contador y formulario se sincronizan; respuesta vacía no vende servicios inactivos. El último catálogo válido permanece si se recibe un evento inválido. Se añaden pruebas unitarias y Chromium con datos sintéticos. Precios estáticos, datos estructurados y Supabase deshabilitado intactos. No se activa backend. CI del nuevo SHA y revisión pendientes; comprobar la paridad estática/SEO antes de una eventual activación real. No desplegado por esta intervención.
