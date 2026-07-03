<?php
/**
 * Includes -> Native extensions -> Responsive spacing -> Helpers
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


/**
 * Breakpoint keys stored in block attributes (slug per side)
 */
function tbkkt_responsive_spacing_get_devices(): array {
	return array( 'mobile', 'tablet' );
}


/**
 * Physical sides for per-axis spacing controls
 */
function tbkkt_responsive_spacing_get_sides(): array {
	return array( 'top', 'right', 'bottom', 'left' );
}


/**
 * Block attribute name: e.g. margin + mobile + top + Slug → marginMobileTopSlug
 */
function tbkkt_responsive_spacing_slug_attr_name( string $property, string $device, string $side ): string {
	return $property . ucfirst( $device ) . ucfirst( $side ) . 'Slug';
}


/**
 * Block attribute for custom spacing on one side and breakpoint (e.g. tbkktCustomMarginTopTablet)
 */
function tbkkt_responsive_spacing_custom_attr_name( string $property, string $device, string $side ): string {
	return 'tbkktCustom' . ucfirst( $property ) . ucfirst( $side ) . ucfirst( $device );
}


/**
 * block.json-style attribute definitions for one spacing property (margin or padding)
 */
function tbkkt_responsive_spacing_metadata_attributes_schema( string $property ): array {
	$out = array();
	foreach ( tbkkt_responsive_spacing_get_devices() as $device ) :
		foreach ( tbkkt_responsive_spacing_get_sides() as $side ) :
			$key          = tbkkt_responsive_spacing_slug_attr_name( $property, $device, $side );
			$out[ $key ] = array(
				'type'    => 'string',
				'default' => '',
			);
		endforeach;
	endforeach;

	return $out;
}


/**
 * block.json-style attribute definitions for custom spacing (per side, tablet/mobile)
 */
function tbkkt_responsive_spacing_metadata_custom_attributes_schema( string $property ): array {
	$out = array();
	foreach ( tbkkt_responsive_spacing_get_devices() as $device ) :
		foreach ( tbkkt_responsive_spacing_get_sides() as $side ) :
			$key          = tbkkt_responsive_spacing_custom_attr_name( $property, $device, $side );
			$out[ $key ] = array(
				'type'    => 'string',
				'default' => '',
			);
		endforeach;
	endforeach;

	return $out;
}
