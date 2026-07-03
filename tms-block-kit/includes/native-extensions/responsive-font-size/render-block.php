<?php
/**
 * Includes -> Native extensions -> Responsive font size -> Render block
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


/**
 * Resolve responsive font-size utility classes for the current block
 */
function tbkkt_responsive_font_size_get_classes( string $block_name, array $attrs ): array {
	if ( ! tbkkt_supported_blocks_has_feature( $block_name, TBKKT_FEATURE_RESPONSIVE_FONT_SIZE ) ) return array();

	$font_size_mobile_slug = (string) ( $attrs['fontSizeMobileSlug'] ?? '' );
	$font_size_tablet_slug = (string) ( $attrs['fontSizeTabletSlug'] ?? '' );
	$custom_mobile = tbkkt_style_value_sanitize_length( (string) ( $attrs['tbkktCustomFontSizeMobile'] ?? '' ) );
	$custom_tablet = tbkkt_style_value_sanitize_length( (string) ( $attrs['tbkktCustomFontSizeTablet'] ?? '' ) );

	$classes = array();
	if ( $font_size_mobile_slug !== '' && $custom_mobile === '' ) :
		$safe_slug = tbkkt_block_markup_sanitize_class_slug( $font_size_mobile_slug );
		if ( $safe_slug !== '' ) :
			$classes[] = 'tbkkt-has-' . $safe_slug . '-font-size-mobile';
		endif;
	endif;

	if ( $font_size_tablet_slug !== '' && $custom_tablet === '' ) :
		$safe_slug = tbkkt_block_markup_sanitize_class_slug( $font_size_tablet_slug );
		if ( $safe_slug !== '' ) :
			$classes[] = 'tbkkt-has-' . $safe_slug . '-font-size-tablet';
		endif;
	endif;

	return $classes;
}


/**
 * Build preset font-size CSS variables for tablet/mobile slug selections
 */
function tbkkt_responsive_font_size_get_preset_style( array $attrs ): string {
	$styles  = array();
	$devices = array(
		'tablet' => array(
			'slug_key'   => 'fontSizeTabletSlug',
			'custom_key' => 'tbkktCustomFontSizeTablet',
		),
		'mobile' => array(
			'slug_key'   => 'fontSizeMobileSlug',
			'custom_key' => 'tbkktCustomFontSizeMobile',
		),
	);

	foreach ( $devices as $device => $keys ) :
		$custom = tbkkt_style_value_sanitize_length( (string) ( $attrs[ $keys['custom_key'] ] ?? '' ) );
		if ( $custom !== '' ) continue;

		$slug = tbkkt_block_markup_sanitize_class_slug( (string) ( $attrs[ $keys['slug_key'] ] ?? '' ) );
		if ( $slug === '' ) continue;

		$styles[] = '--tbkkt--preset--font-size--' . $slug . '--' . $device . ':var(--wp--preset--font-size--' . $slug . ');';
	endforeach;

	return implode( '', $styles );
}


/**
 * Build custom responsive font-size classes and CSS variables (tablet/mobile only)
 */
function tbkkt_responsive_font_size_get_custom_render_payload( string $block_name, array $attrs ): array {
	if ( ! tbkkt_supported_blocks_has_feature( $block_name, TBKKT_FEATURE_RESPONSIVE_FONT_SIZE ) ) return array();

	$classes = array();
	$styles  = array();

	$preset_style = tbkkt_responsive_font_size_get_preset_style( $attrs );
	if ( $preset_style !== '' ) :
		$styles[] = $preset_style;
	endif;

	$tablet = tbkkt_style_value_sanitize_length( (string) ( $attrs['tbkktCustomFontSizeTablet'] ?? '' ) );
	$mobile = tbkkt_style_value_sanitize_length( (string) ( $attrs['tbkktCustomFontSizeMobile'] ?? '' ) );

	if ( $tablet !== '' ) :
		$styles[]  = '--tbkkt--font-size--tablet:' . $tablet . ';';
		$classes[] = 'tbkkt-has-custom-font-size-tablet';
	endif;
	if ( $mobile !== '' ) :
		$styles[]  = '--tbkkt--font-size--mobile:' . $mobile . ';';
		$classes[] = 'tbkkt-has-custom-font-size-mobile';
	endif;

	if ( empty( $classes ) && empty( $styles ) ) return array();

	$out_attrs = array();
	if ( ! empty( $styles ) ) $out_attrs['style'] = implode( '', $styles );

	return array(
		'classes' => $classes,
		'attrs'   => $out_attrs,
	);
}
