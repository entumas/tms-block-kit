<?php
/**
 * Blocks -> Container -> Register
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


$tbkkt_container_block_dir = __DIR__;
$tbkkt_container_block_url = plugin_dir_url( __FILE__ );

wp_register_script(
	'tbkkt-container-editor',
	$tbkkt_container_block_url . 'editor.js',
	array(
		'wp-blocks',
		'wp-element',
		'wp-components',
		'wp-block-editor',
		'wp-data',
		'wp-i18n',
	),
	file_exists( $tbkkt_container_block_dir . '/editor.js' )
		? (int) filemtime( $tbkkt_container_block_dir . '/editor.js' )
		: TBKKT_PLUGIN_VERSION,
	true
);
wp_localize_script(
	'tbkkt-container-editor',
	'tbkktContainerEditorI18n',
	tbkkt_admin_components_get_i18n_strings()
);

register_block_type( $tbkkt_container_block_dir );
