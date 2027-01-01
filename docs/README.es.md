<p align="center">
  <img src="../icons/icon-128.png" width="80" height="80" alt="Tuck icon">
</p>

<h1 align="center">Tuck — Barra lateral de marcadores</h1>

<p align="center">
  Lleva la barra nativa de marcadores de Chrome / Brave / Edge al borde de la pantalla.<br>
  Sin compilación, 100% sin conexión, privacidad aislada, nitidez 1x/2x y animaciones fluidas.
</p>

<p align="center">
  <a href="../LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/Manifest-V3-informational.svg" alt="Manifest V3">
  <img src="https://img.shields.io/badge/network-0%20requests%20(offline)-success.svg" alt="100% Offline">
  <img src="https://img.shields.io/badge/locales-132%20regions%20%7C%2019%20packs-slate.svg" alt="132 Locales">
</p>

<p align="center">
  <a href="../README.md">English</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.zh-Hant.md">繁體中文</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <strong>Español</strong> ·
  <a href="README.fr.md">Français</a>
</p>

---

## Capturas de pantalla

Las capturas muestran la interfaz en inglés.

| Barra lateral de marcadores | Nueva pestaña |
| --- | --- |
| <a href="screenshots/01-sidebar-cascade.png"><img src="screenshots/01-sidebar-cascade.png" width="400" alt="Barra lateral en inglés con menús de marcadores en cascada"></a> | <a href="screenshots/02-newtab-home.png"><img src="screenshots/02-newtab-home.png" width="400" alt="Nueva pestaña en inglés con accesos directos, reloj y fecha"></a> |
| **Personalización de inicio** | **Vista previa en Ajustes** |
| <a href="screenshots/03-newtab-customize.png"><img src="screenshots/03-newtab-customize.png" width="400" alt="Panel de personalización de inicio en inglés"></a> | <a href="screenshots/04-options-live-preview.png"><img src="screenshots/04-options-live-preview.png" width="400" alt="Página de ajustes en inglés con vista previa interactiva de la barra lateral"></a> |

## Características principales

- **Funciona en todas partes**: en páginas web mediante Shadow DOM cerrado e `iframe` aislado (`use_dynamic_url: true`); nueva pestaña minimalista sin conexión al estilo Chrome (buscador con `chrome.search.query`, accesos directos, fondos locales en `IndexedDB`, reloj y fecha unificados e interruptor real para restaurar la página nativa); en páginas restringidas pulsa el icono o **`Alt + Shift + B`** para abrir el `sidePanel` nativo.
- **Misma lógica que la barra nativa**: nivel 1 y *Otros marcadores* (si no está vacío), menús en cascada al hacer clic/pasar el ratón, menús contextuales completos, arrastrar y soltar, y navegación con teclado.
- **Vista previa en vivo y personalización**: lado izquierdo o derecho (al cambiar de lado en ocultación automática permanece abierta **2 segundos**), ocultación automática o barra fija (`46px` o iconos + títulos), ajuste de ancho arrastrando (**`160–480px`**, doble clic para `216px`), colores adaptativos del sistema y selector de color personalizado.
- **132 regiones y 19 idiomas (100% sin conexión)**: prefijo de país en variantes regionales, soporte RTL, buscador integrado dentro del desplegable y negociación automática BCP 47.
- **Rendimiento y privacidad**: sin frameworks, carga diferida en pestañas en segundo plano, sin `backdrop-filter` ni `will-change` permanente, CSP `connect-src 'none'`, cero `innerHTML` / `eval` y bloqueo de ejecución directa de bookmarklets `javascript:`.

<p align="center">
  <img src="icon-preview-sheet.png" width="520" alt="Vista previa del icono de Tuck">
</p>

## Instalación

La [versión más reciente en GitHub](https://github.com/Ruaridh1014/tuck/releases/latest) incluye un archivo `.crx` firmado para navegadores que admiten la instalación local de CRX. En Chrome para macOS o Windows, carga el código fuente con los pasos siguientes.

1. Ejecuta `git clone https://github.com/Ruaridh1014/tuck.git`.
2. Abre `chrome://extensions` (o `brave://extensions`) y activa el **Modo de desarrollador**.
3. Haz clic en **Cargar descomprimida** y elige la carpeta que contiene `manifest.json`.
4. *(Opcional)* Pulsa **`Cmd + Shift + B`** (`Ctrl + Shift + B` en Windows/Linux) para ocultar la barra superior del navegador.

## Empaquetado

```bash
bash scripts/package.sh
```

## Privacidad y licencia

[Política de privacidad](privacy.md) · [CONTRIBUTING.md](../CONTRIBUTING.md) · [MIT License](../LICENSE) © 2027 Ruaridh1014
