# TMS Block Kit

Development monorepo for [TMS Block Kit](https://wordpress.org/plugins/tms-block-kit): Gutenberg blocks, responsive extensions, scroll animations, and floating overlays for modern WordPress layouts.

**Requirements:** WordPress **6.0+** and PHP **8.0+**. No other plugins required.

**Install:** Copy **only** the folder `tms-block-kit/` from this repository into `wp-content/plugins/` (do not place the whole monorepo root there). The folder name under `plugins/` becomes the plugin directory name in WordPress. Activate **TMS Block Kit** in the admin.

After activation, configure extensions and blocks under **Settings → TMS Block Kit**. Floating overlays are managed under **Appearance → Floating overlays**.

**License:** GPLv2 or later (same as declared in the plugin header and `readme.txt`).

End-user documentation, FAQ, and changelog live in [`tms-block-kit/readme.txt`](tms-block-kit/readme.txt) (WordPress.org format).

---

## Features (overview)

- **Custom blocks:** Container, Icon (with Tabler Icons library, 6000+ SVGs)
- **Floating overlays:** Reusable modals, slide-in panels, and floating elements
- **Core block extensions:** Responsive spacing, font size, visibility, position, scroll animation
- **Settings:** Modular enable/disable per extension and block; custom breakpoints

---

## Repository layout

tms--tms-blockkit/
 ├── _src/ # Source SCSS and JS (authoring)
 ├── prepros.config # Prepros compile configuration
 ├── tms-block-kit/ # Installable WordPress plugin (deploy this folder)
 │ ├── assets/ # Compiled global CSS/JS
 │ ├── includes/ # PHP modules, blocks, features
 │ ├── languages/ # Translations
 │ └── readme.txt # WordPress.org readme
 └── README.md

---

## Development

Monorepo layout: installable plugin under `tms-extensions-polylang/`; block editor/front assets are authored under `_src/` and compiled with **[Prepros](https://prepros.io/)** using `prepros.config` at the repo root (open that folder in Prepros and use watch or manual compile). No Prepros needed to run a release or directory copy—compiled files are already in the plugin tree.