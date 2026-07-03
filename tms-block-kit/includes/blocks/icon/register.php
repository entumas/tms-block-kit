<?php
/**
 * Blocks -> Icon -> Register
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


$tbkkt_icon_block_dir = __DIR__;
$tbkkt_icon_block_url = plugin_dir_url( __FILE__ );

$tbkkt_icon_editor_handle = 'tbkkt-icon-editor';
$tbkkt_icon_editor_path   = $tbkkt_icon_block_dir . '/editor.js';
$tbkkt_icon_editor_url    = $tbkkt_icon_block_url . 'editor.js';

wp_register_script(
	$tbkkt_icon_editor_handle,
	$tbkkt_icon_editor_url,
	array(
		'wp-blocks',
		'wp-element',
		'wp-components',
		'wp-block-editor',
		'wp-data',
		'wp-core-data',
		'wp-i18n',
		'wp-hooks',
	),
	file_exists( $tbkkt_icon_editor_path )
		? (int) filemtime( $tbkkt_icon_editor_path )
		: TBKKT_PLUGIN_VERSION,
	true
);

wp_localize_script(
	$tbkkt_icon_editor_handle,
	'tbkktIconsEditorData',
	tbkkt_icon_get_icons_editor_inline_script_payload()
);

wp_localize_script(
	$tbkkt_icon_editor_handle,
	'tbkktIconBlockEditorI18n',
	tbkkt_admin_components_get_i18n_strings()
);

register_block_type( $tbkkt_icon_block_dir );
