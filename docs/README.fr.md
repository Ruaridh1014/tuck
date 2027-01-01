<p align="center">
  <img src="../icons/icon-128.png" width="80" height="80" alt="Tuck icon">
</p>

<h1 align="center">Tuck — Barre de favoris latérale</h1>

<p align="center">
  Déplacez la barre de favoris native de Chrome / Brave / Edge sur le bord de l'écran.<br>
  Sans compilation, 100 % hors ligne, confidentialité isolée, netteté 1x/2x et animations fluides.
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
  <a href="README.es.md">Español</a> ·
  <strong>Français</strong>
</p>

---

## Captures d’écran

Les captures présentent l’interface en anglais.

| Barre latérale de favoris | Nouvel onglet |
| --- | --- |
| <a href="screenshots/01-sidebar-cascade.png"><img src="screenshots/01-sidebar-cascade.png" width="400" alt="Barre latérale en anglais avec menus de favoris en cascade"></a> | <a href="screenshots/02-newtab-home.png"><img src="screenshots/02-newtab-home.png" width="400" alt="Nouvel onglet en anglais avec raccourcis, horloge et date"></a> |
| **Personnalisation de l’accueil** | **Aperçu en direct dans les réglages** |
| <a href="screenshots/03-newtab-customize.png"><img src="screenshots/03-newtab-customize.png" width="400" alt="Panneau de personnalisation de l’accueil en anglais"></a> | <a href="screenshots/04-options-live-preview.png"><img src="screenshots/04-options-live-preview.png" width="400" alt="Page de réglages en anglais avec aperçu interactif de la barre latérale"></a> |

## Fonctionnalités principales

- **Partout dans le navigateur** : sur les sites web via Shadow DOM fermé et `iframe` isolé (`use_dynamic_url: true`) ; nouvel onglet minimaliste hors ligne façon Chrome (recherche via `chrome.search.query`, raccourcis, fonds locaux dans `IndexedDB`, horloge et date unifiées, interrupteur pour restaurer la page par défaut) ; sur les pages restreintes, cliquez sur l'icône ou appuyez sur **`Alt + Shift + B`** pour ouvrir le `sidePanel` natif.
- **Logique identique à la barre native** : niveau 1 et *Autres favoris* (si non vide), sous-menus en cascade au clic/survol, menu contextuel complet, glisser-déposer et navigation au clavier.
- **Aperçu en direct et personnalisation** : côté gauche ou droit (en masquage auto, le changement de côté laisse la barre ouverte **2 secondes**), mode auto-hide ou barre fixe (`46px` ou icônes + titres), redimensionnement par glissement (**`160–480px`**, double-clic pour `216px`), couleurs système adaptatives et sélecteur de couleur personnalisé.
- **132 régions et 19 langues (100 % hors ligne)** : nom de pays systématique pour les variantes régionales, support RTL, recherche intégrée dans la liste déroulante et détection automatique BCP 47.
- **Performance et vie privée** : sans framework, chargement paresseux dans les onglets d'arrière-plan, sans `backdrop-filter` ni `will-change` permanent, CSP `connect-src 'none'`, zéro `innerHTML` / `eval` et blocage des bookmarklets `javascript:`.

<p align="center">
  <img src="icon-preview-sheet.png" width="520" alt="Aperçu de l'icône Tuck">
</p>

## Installation

La [dernière version sur GitHub](https://github.com/Ruaridh1014/tuck/releases/latest) fournit un fichier `.crx` signé pour les navigateurs qui autorisent l’installation locale de fichiers CRX. Dans Chrome sous macOS ou Windows, chargez le code source en suivant les étapes ci-dessous.

1. Exécutez `git clone https://github.com/Ruaridh1014/tuck.git`.
2. Ouvrez `chrome://extensions` (ou `brave://extensions`) et activez le **Mode développeur**.
3. Cliquez sur **Charger l'extension non empaquetée** et sélectionnez le dossier contenant `manifest.json`.
4. *(Optionnel)* Appuyez sur **`Cmd + Shift + B`** (`Ctrl + Shift + B` sous Windows/Linux) pour masquer la barre supérieure du navigateur.

## Empaquetage

```bash
bash scripts/package.sh
```

## Confidentialité et licence

[Politique de confidentialité](privacy.md) · [CONTRIBUTING.md](../CONTRIBUTING.md) · [Licence MIT](../LICENSE) © 2027 Ruaridh1014
