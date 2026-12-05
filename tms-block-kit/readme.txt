=== TMS Block Kit ===
Contributors: entumas
Tags: gutenberg, blocks, responsive, layout, animation
Requires at least: 6.0
Tested up to: 7.0
Requires PHP: 8.0
Stable tag: 1.0.1
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Advanced Gutenberg blocks and responsive design controls for modern layouts.


== Description ==

TMS Block Kit enhances the WordPress block editor by extending supported core blocks with advanced responsive controls, layout options, and scroll animations, while also introducing custom blocks for building flexible and modern layouts.

It is designed to reduce the need for custom CSS and external page builders by bringing essential design tools directly into Gutenberg.


= Custom Blocks =

**Container Block (`tbkkt/container`)**
* Advanced layout container with inner blocks support
* Flexible layout modes (including flex-based structures)
* Independent control of block width and inner content width
* Enhanced backgrounds (color, image, video)
* Decorative shape separators (top/bottom) with multiple presets

**Icon Block (`tbkkt/icon`)**
* Vector icons from the built-in Tabler Icons library (6000+ SVGs), or custom images
* Size, rotation, and alignment controls
* Optional link support
* Accessibility-friendly
* Hover styles (color and background)

**Floating Overlays**
* Build reusable modals, slide-in panels, and floating elements
* Open on demand from anywhere on your site
* Open and close animations for a polished user experience


= Core Block Extensions =

TMS Block Kit extends supported core text blocks (and selected custom blocks) by adding advanced design controls directly in the block inspector.

**Responsive Spacing**
* Margin and padding per device (desktop / tablet / mobile)
* Presets and custom values

**Responsive Font Size**
* Typography scaling per device
* Presets or custom sizes

**Responsive Visibility**
* Show or hide blocks depending on device (desktop, tablet, mobile)

**Position Controls**
* CSS position (static, relative, absolute, fixed, sticky)
* Z-index, overflow, and inset/offset controls

**Scroll Animation**
* Entrance and motion effects (fade, slide, zoom, flip, etc.)
* Direction, distance, duration, delay, easing
* Optional repeat on scroll


= Advanced Features =

**Modular System**
* Enable or disable extensions and blocks individually from the plugin settings page
* Keep your installation lightweight and optimized

**Editor Toolbar — Device Preview Selector**
* When enabled, restores the device preview selector in the block editor toolbar
* Works when editing patterns and template parts in the Site Editor

**Custom Breakpoints**
* Define your own mobile and tablet breakpoints
* Automatically regenerate plugin CSS to match your theme or project


= Icon library =

The kit includes 6092 ready-to-use SVG icons from **Tabler Icons**: https://tabler.io/icons


= How It Works =

All features are seamlessly integrated into the Gutenberg editor interface.
* Controls are added to the block inspector for supported blocks
* Front-end rendering is handled via the `render_block` filter
* Dynamic classes and attributes are generated automatically


== Installation ==

1. Upload the plugin to the `/wp-content/plugins/` directory.
2. Activate it from the Plugins section in WordPress.
3. Open **Appearance → TMS Block Kit** to enable or disable extensions and blocks as needed.


== Source Code ==

JavaScript and CSS shipped in this plugin are compiled from human-readable source files.

* **Public repository:** https://github.com/entumas/tms-block-kit
* **Source authoring:** `_src/` at the repository root (JavaScript modules and SCSS)
* **Build tool:** [Prepros](https://prepros.io/) using `prepros.config` at the repository root
* **Compiled output in this plugin:** `assets/js/`, `assets/css/`, and block editor bundles under `includes/blocks/`
* **PHP:** included as readable source under `includes/`

To build from source: clone the repository, open the project root in Prepros, then compile the configured `_src/` entry files. The installable plugin directory is `tms-block-kit/`.


== Frequently Asked Questions ==

= Which core blocks support the extensions? =

Responsive spacing, font size, visibility, position, and scroll animation apply to supported core text blocks (paragraphs, headings, lists, quotes, and similar) and selected custom blocks. Media and layout blocks (columns, groups, galleries, etc.) are not extended at this time.

= Can I disable features I do not need? =

Yes. Go to **Appearance → TMS Block Kit** and use the Extensions and Blocks tabs to turn individual features on or off.

= What are floating overlays? =

Floating overlays let you create reusable modals, slide-in panels, and floating UI elements that you design in the editor and trigger from buttons, links, or other blocks anywhere on your site.

= Does the plugin require other plugins? =

No. TMS Block Kit has no external dependencies.


## Changelog

= 1.0.1 =
* FIX: Declare the overlay block context parent block as explicitly nullable for PHP 8.4
* FIX: Reset horizontal margins on containers nested inside another container
* FIX: Make shape divider SVGs fill the divider height
* FIX: Register the settings page after other Settings submenu items

= 1.0.0 =
* NEW: Responsive font size for supported core blocks
* NEW: Responsive margin and padding controls
* NEW: Responsive visibility per device
* NEW: Position controls (CSS position, z-index, overflow, offsets)
* NEW: Scroll animation system with multiple effects and fine-tuned settings
* NEW: Container block with advanced layout, backgrounds, and shape separators
* NEW: Icon block (with Tabler Icons library) with styling and interaction controls
* NEW: Floating overlays to build reusable modals, slide-in panels, and floating elements
* NEW: Custom breakpoints for responsive behavior
* NEW: Optional device preview selector for patterns and template parts in the Site Editor
* NEW: Modular settings to enable/disable extensions and blocks individually
* NEW: Translations for Catalan, German, Spanish, French, Italian, Portuguese, and English (US)