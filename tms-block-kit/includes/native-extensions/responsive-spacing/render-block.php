<?php
/**
 * Includes -> Native extensions -> Responsive spacing -> Render block
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


/**
 * Resolve responsive utility classes for margin or padding using shared logic
 */
function tbkkt_responsive_spacing_get_classes_for_property( string $block_name, array $attrs, string $feature_key, string $property ): array {
	if ( ! tbkkt_supported_blocks_has_feature( $block_name, $feature_key ) ) return array();

	$classes = array();
	foreach ( tbkkt_responsive_spacing_get_devices() as $device ) :
		foreach ( tbkkt_responsive_spacing_get_sides() as $side ) :
			$custom_key = tbkkt_responsive_spacing_custom_attr_name( $property, $device, $side );
			$custom_val = tbkkt_style_value_sanitize_length( (string) ( $attrs[ $custom_key ] ?? '' ) );
			if ( $custom_val !== '' ) continue;

			$attr_key = tbkkt_responsive_spacing_slug_attr_name( $property, $device, $side );
			$slug     = (string) ( $attrs[ $attr_key ] ?? '' );
			if ( $slug === '' ) continue;

			$safe_slug = tbkkt_block_markup_sanitize_class_slug( $slug );
			if ( $safe_slug === '' ) continue;

			$classes[] = 'tbkkt-has-' . $safe_slug . '-' . $property . '-' . $side . '-' . $device;
		endforeach;
	endforeach;

	return $classes;
}


/**
 * Resolve responsive margin utility classes for the current block
 */
function tbkkt_responsive_margin_get_classes( string $block_name, array $attrs ): array {
	return tbkkt_responsive_spacing_get_classes_for_property(
		$block_name,
		$attrs,
		TBKKT_FEATURE_RESPONSIVE_MARGIN,
		'margin'
	);
}


/**
 * Resolve responsive padding utility classes for the current block
 */
function tbkkt_responsive_padding_get_classes( string $block_name, array $attrs ): array {
	return tbkkt_responsive_spacing_get_classes_for_property(
		$block_name,
		$attrs,
		TBKKT_FEATURE_RESPONSIVE_PADDING,
		'padding'
	);
}


/**
 * Build preset spacing CSS variables for unique slug/device pairs (tablet/mobile only)
 */
function tbkkt_responsive_spacing_get_preset_style_for_property( string $block_name, array $attrs, string $feature_key, string $property ): string {
	if ( ! tbkkt_supported_blocks_has_feature( $block_name, $feature_key ) ) return '';

	$seen   = array();
	$styles = array();

	foreach ( tbkkt_responsive_spacing_get_devices() as $device ) :
		foreach ( tbkkt_responsive_spacing_get_sides() as $side ) :
			$custom_key = tbkkt_responsive_spacing_custom_attr_name( $property, $device, $side );
			$custom_val = tbkkt_style_value_sanitize_length( (string) ( $attrs[ $custom_key ] ?? '' ) );
			if ( $custom_val !== '' ) continue;

			$attr_key = tbkkt_responsive_spacing_slug_attr_name( $property, $device, $side );
			$slug     = tbkkt_block_markup_sanitize_class_slug( (string) ( $attrs[ $attr_key ] ?? '' ) );
			if ( $slug === '' || $slug === '0' ) continue;

			$pair_key = $slug . '--' . $device;
			if ( isset( $seen[ $pair_key ] ) ) continue;
			$seen[ $pair_key ] = true;

			$styles[] = '--tbkkt--preset--spacing--' . $slug . '--' . $device . ':var(--wp--preset--spacing--' . $slug . ');';
		endforeach;
	endforeach;

	return implode( '', $styles );
}


/**
 * Build custom responsive spacing classes and inline CSS variables (tablet/mobile only)
 */
function tbkkt_responsive_spacing_get_custom_render_payload_for_property( string $block_name, array $attrs, string $feature_key, string $property ): array {
	if ( ! tbkkt_supported_blocks_has_feature( $block_name, $feature_key ) ) return array();

	$classes = array();
	$styles  = array();

	$preset_style = tbkkt_responsive_spacing_get_preset_style_for_property( $block_name, $attrs, $feature_key, $property );
	if ( $preset_style !== '' ) :
		$styles[] = $preset_style;
	endif;

	foreach ( tbkkt_responsive_spacing_get_devices() as $device ) :
		foreach ( tbkkt_responsive_spacing_get_sides() as $side ) :
			$attr_key = tbkkt_responsive_spacing_custom_attr_name( $property, $device, $side );
			$val      = tbkkt_style_value_sanitize_length( (string) ( $attrs[ $attr_key ] ?? '' ) );
			if ( $val === '' ) continue;

			$styles[]  = '--tbkkt--' . $property . '-' . $side . '--' . $device . ':' . $val . ';';
			$classes[] = 'tbkkt-has-custom-' . $property . '-' . $side . '-' . $device;
		endforeach;
	endforeach;

	if ( empty( $classes ) && empty( $styles ) ) return array();

	$out_attrs = array();
	if ( ! empty( $styles ) ) $out_attrs['style'] = implode( '', $styles );

	return array(
		'classes' => $classes,
		'attrs'   => $out_attrs,
	);
}


/**
 * Merge custom margin and padding render payloads for the current block
 */
function tbkkt_responsive_spacing_get_custom_render_payload( string $block_name, array $attrs ): array {
	$m = tbkkt_responsive_spacing_get_custom_render_payload_for_property(
		$block_name,
		$attrs,
		TBKKT_FEATURE_RESPONSIVE_MARGIN,
		'margin'
	);
	$p = tbkkt_responsive_spacing_get_custom_render_payload_for_property(
		$block_name,
		$attrs,
		TBKKT_FEATURE_RESPONSIVE_PADDING,
		'padding'
	);

	$classes = array_merge(
		isset( $m['classes'] ) && is_array( $m['classes'] ) ? $m['classes'] : array(),
		isset( $p['classes'] ) && is_array( $p['classes'] ) ? $p['classes'] : array()
	);
	$m_style = isset( $m['attrs']['style'] )
		? (string) $m['attrs']['style']
		: '';
	$p_style = isset( $p['attrs']['style'] )
		? (string) $p['attrs']['style']
		: '';
	$style   = $m_style . $p_style;

	$out_attrs = array();
	if ( $style !== '' ) $out_attrs['style'] = $style;

	if ( empty( $classes ) && empty( $out_attrs ) ) return array();

	return array(
		'classes' => $classes,
		'attrs'   => $out_attrs,
	);
}
