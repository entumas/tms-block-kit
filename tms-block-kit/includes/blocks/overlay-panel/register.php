<?php
/**
 * Blocks -> Overlay panel -> Register
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


$tbkkt_overlay_panel_block_dir = __DIR__;
$tbkkt_overlay_panel_block_url = plugin_dir_url( __FILE__ );

$tbkkt_overlay_panel_editor_deps = array(
	'wp-blocks',
	'wp-element',
	'wp-components',
	'wp-block-editor',
	'wp-data',
	'wp-i18n',
	'wp-hooks',
);
if ( function_exists( 'tbkkt_settings_feature_is_enabled' ) && tbkkt_settings_feature_is_enabled( 'scroll_animation' ) ) :
	$tbkkt_overlay_panel_editor_deps[] = 'tbkkt-editor-features';
endif;
if ( function_exists( 'tbkkt_settings_feature_is_enabled' ) && tbkkt_settings_feature_is_enabled( 'position' ) ) :
	$tbkkt_overlay_panel_editor_deps[] = 'tbkkt-editor-features';
endif;

wp_register_script(
	'tbkkt-overlay-panel-editor',
	$tbkkt_overlay_panel_block_url . 'editor.js',
	$tbkkt_overlay_panel_editor_deps,
	file_exists( $tbkkt_overlay_panel_block_dir . '/editor.js' )
		? (int) filemtime( $tbkkt_overlay_panel_block_dir . '/editor.js' )
		: TBKKT_PLUGIN_VERSION,
	true
);
wp_localize_script(
	'tbkkt-overlay-panel-editor',
	'tbkktOverlayPanelEditorI18n',
	tbkkt_admin_components_get_i18n_strings()
);

register_block_type( $tbkkt_overlay_panel_block_dir );
