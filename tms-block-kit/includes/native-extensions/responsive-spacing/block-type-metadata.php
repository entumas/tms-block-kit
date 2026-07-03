<?php
/**
 * Includes -> Native extensions -> Responsive spacing -> Block type metadata
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


add_filter( 'block_type_metadata', function ( $metadata ) {
	if ( ! is_array( $metadata ) || ! isset( $metadata['name'] ) ) return $metadata;

	$name = $metadata['name'];
	$base = isset( $metadata['attributes'] ) && is_array( $metadata['attributes'] )
		? $metadata['attributes']
		: array();

	if ( tbkkt_supported_blocks_has_feature( $name, TBKKT_FEATURE_RESPONSIVE_MARGIN ) ) :
		$base = array_merge(
			$base,
			tbkkt_responsive_spacing_metadata_attributes_schema( 'margin' ),
			tbkkt_responsive_spacing_metadata_custom_attributes_schema( 'margin' )
		);
	endif;
	if ( tbkkt_supported_blocks_has_feature( $name, TBKKT_FEATURE_RESPONSIVE_PADDING ) ) :
		$base = array_merge(
			$base,
			tbkkt_responsive_spacing_metadata_attributes_schema( 'padding' ),
			tbkkt_responsive_spacing_metadata_custom_attributes_schema( 'padding' )
		);
	endif;

	$metadata['attributes'] = $base;

	return $metadata;
}, 10, 1 );
