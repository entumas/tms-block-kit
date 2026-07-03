<?php
/**
 * Includes -> Responsive breakpoints CSS -> Config
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


/**
 * Bundled plugin CSS source (under plugin root) -> output filename in uploads / TBKKT_GENERATED_CSS_UPLOADS_DIRNAME
 */
function tbkkt_responsive_breakpoints_css_get_generated_file_pairs(): array {
	return array(
		// Globales frontend
		array(
			'source'      => 'assets/css/style.css',
			'output_name' => 'style.css',
		),
		array(
			'source'      => 'assets/css/responsive-spacing.css',
			'output_name' => 'responsive-spacing.css',
		),
		array(
			'source'      => 'assets/css/responsive-font-size.css',
			'output_name' => 'responsive-font-size.css',
		),
		array(
			'source'      => 'assets/css/scroll-animation.css',
			'output_name' => 'scroll-animation.css',
		),
		array(
			'source'      => 'assets/css/position.css',
			'output_name' => 'position.css',
		),
		array(
			'source'      => 'assets/css/responsive-visibility.css',
			'output_name' => 'responsive-visibility.css',
		),
		array(
			'source'      => 'assets/css/overlays.css',
			'output_name' => 'overlays.css',
		),
		// Globales editor
		array(
			'source'      => 'assets/css/editor.css',
			'output_name' => 'editor.css',
		),
		array(
			'source'      => 'assets/css/editor-responsive-spacing.css',
			'output_name' => 'editor-responsive-spacing.css',
		),
		array(
			'source'      => 'assets/css/editor-responsive-font-size.css',
			'output_name' => 'editor-responsive-font-size.css',
		),
		array(
			'source'      => 'assets/css/editor-scroll-animation.css',
			'output_name' => 'editor-scroll-animation.css',
		),
		array(
			'source'      => 'assets/css/editor-position.css',
			'output_name' => 'editor-position.css',
		),
		array(
			'source'      => 'assets/css/editor-responsive-visibility.css',
			'output_name' => 'editor-responsive-visibility.css',
		),
		array(
			'source'      => 'assets/css/editor-overlays.css',
			'output_name' => 'editor-overlays.css',
		),
		// Bloques
		array(
			'source'      => 'includes/blocks/container/style.css',
			'output_name' => 'container/style.css',
		),
		array(
			'source'      => 'includes/blocks/container/editor.css',
			'output_name' => 'container/editor.css',
		),
		array(
			'source'      => 'includes/blocks/icon/style.css',
			'output_name' => 'icon/style.css',
		),
		array(
			'source'      => 'includes/blocks/icon/editor.css',
			'output_name' => 'icon/editor.css',
		),
	);
}
