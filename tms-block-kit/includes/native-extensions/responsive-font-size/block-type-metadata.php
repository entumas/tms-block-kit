<?php
/**
 * Includes -> Native extensions -> Responsive font size -> Block type metadata
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


add_filter( 'block_type_metadata', function ( $metadata ) {
	if ( ! is_array( $metadata ) || ! isset( $metadata['name'] ) ) return $metadata;
	if ( ! tbkkt_supported_blocks_has_feature( $metadata['name'], TBKKT_FEATURE_RESPONSIVE_FONT_SIZE ) ) return $metadata;

	$metadata['attributes']['fontSizeMobile'] = array(
		'type'    => 'string',
		'default' => '',
	);
	$metadata['attributes']['fontSizeMobileSlug'] = array(
		'type'    => 'string',
		'default' => '',
	);
	$metadata['attributes']['fontSizeTablet'] = array(
		'type'    => 'string',
		'default' => '',
	);
	$metadata['attributes']['fontSizeTabletSlug'] = array(
		'type'    => 'string',
		'default' => '',
	);
	$metadata['attributes']['tbkktCustomFontSizeTablet'] = array(
		'type'    => 'string',
		'default' => '',
	);
	$metadata['attributes']['tbkktCustomFontSizeMobile'] = array(
		'type'    => 'string',
		'default' => '',
	);

	return $metadata;
}, 10, 1 );
