<?php
/**
 * Includes -> Features -> Responsive visibility -> Block type metadata
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


add_filter( 'block_type_metadata', function ( $metadata ) {
	if ( ! is_array( $metadata ) || ! isset( $metadata['name'] ) ) return $metadata;
	if ( ! tbkkt_supported_blocks_has_feature( $metadata['name'], TBKKT_FEATURE_RESPONSIVE_VISIBILITY ) ) return $metadata;

	$metadata['attributes']['tbkktHideDesktop'] = array(
		'type'    => 'boolean',
		'default' => false,
	);
	$metadata['attributes']['tbkktHideTablet'] = array(
		'type'    => 'boolean',
		'default' => false,
	);
	$metadata['attributes']['tbkktHideMobile'] = array(
		'type'    => 'boolean',
		'default' => false,
	);

	return $metadata;
}, 10, 1 );
