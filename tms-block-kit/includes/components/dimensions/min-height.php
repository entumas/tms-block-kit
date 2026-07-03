<?php
/**
 * Components -> Dimensions -> Minimum Height
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


/**
 * Default attribute map
 */
function tbkkt_min_height_get_default_attr_map(): array {
	return array(
		'minHeight'       => 'minHeight',
		'minHeightTablet' => 'minHeightTablet',
		'minHeightMobile' => 'minHeightMobile',
	);
}


/**
 * Build outer CSS classes for the minimum height item
 */
function tbkkt_min_height_item_build_outer_classes( array $attrs, array $attr_map = array() ): array {
	$map     = array_merge( tbkkt_min_height_get_default_attr_map(), $attr_map );
	$classes = array();

	$desktop = tbkkt_style_value_sanitize_length( (string) ( $attrs[ $map['minHeight'] ] ?? '' ) );
	$tablet  = tbkkt_style_value_sanitize_length( (string) ( $attrs[ $map['minHeightTablet'] ] ?? '' ) );
	$mobile  = tbkkt_style_value_sanitize_length( (string) ( $attrs[ $map['minHeightMobile'] ] ?? '' ) );

	if ( '' !== $desktop ) $classes[] = 'tbkkt-has-min-height';
	if ( '' !== $tablet )  $classes[] = 'tbkkt-has-min-height-tablet';
	if ( '' !== $mobile )  $classes[] = 'tbkkt-has-min-height-mobile';

	return $classes;
}


/**
 * Build outer inline style declarations for the minimum height item
 */
function tbkkt_min_height_item_build_outer_style( array $attrs, array $attr_map = array() ): string {
	$map   = array_merge( tbkkt_min_height_get_default_attr_map(), $attr_map );
	$parts = array();

	$desktop = tbkkt_style_value_sanitize_length( (string) ( $attrs[ $map['minHeight'] ] ?? '' ) );
	$tablet  = tbkkt_style_value_sanitize_length( (string) ( $attrs[ $map['minHeightTablet'] ] ?? '' ) );
	$mobile  = tbkkt_style_value_sanitize_length( (string) ( $attrs[ $map['minHeightMobile'] ] ?? '' ) );

	if ( '' !== $desktop ) $parts[] = '--tbkkt--min-height:' . esc_attr( $desktop ) . ';';
	if ( '' !== $tablet )  $parts[] = '--tbkkt--min-height--tablet:' . esc_attr( $tablet ) . ';';
	if ( '' !== $mobile )  $parts[] = '--tbkkt--min-height--mobile:' . esc_attr( $mobile ) . ';';

	return implode( '', $parts );
}
