<?php
/**
 * Includes -> Infrastructure -> Render blocks
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


add_filter( 'render_block', function ( string $block_content, array $block ): string {

	$block_name = $block['blockName'] ?? null;
	if ( ! is_string( $block_name ) || $block_name === '' ) return $block_content;

	$attrs = $block['attrs'] ?? array();
	if ( ! is_array( $attrs ) ) $attrs = array();

	$classes = array();
	if ( function_exists( 'tbkkt_responsive_font_size_get_classes' ) ) :
		$classes = array_merge( $classes, tbkkt_responsive_font_size_get_classes( $block_name, $attrs ) );
	endif;
	if ( function_exists( 'tbkkt_responsive_margin_get_classes' ) ) :
		$classes = array_merge( $classes, tbkkt_responsive_margin_get_classes( $block_name, $attrs ) );
	endif;
	if ( function_exists( 'tbkkt_responsive_padding_get_classes' ) ) :
		$classes = array_merge( $classes, tbkkt_responsive_padding_get_classes( $block_name, $attrs ) );
	endif;

	$animation_render_payload = function_exists( 'tbkkt_animation_get_render_payload' )
		? tbkkt_animation_get_render_payload( $block_name, $attrs )
		: array();
	$responsive_visibility_render_payload = function_exists( 'tbkkt_responsive_visibility_get_render_payload' )
		? tbkkt_responsive_visibility_get_render_payload( $block_name, $attrs )
		: array();
	$position_render_payload = function_exists( 'tbkkt_position_get_render_payload' )
		? tbkkt_position_get_render_payload( $block_name, $attrs )
		: array();
	$font_custom_render_payload = function_exists( 'tbkkt_responsive_font_size_get_custom_render_payload' )
		? tbkkt_responsive_font_size_get_custom_render_payload( $block_name, $attrs )
		: array();
	$spacing_custom_render_payload = function_exists( 'tbkkt_responsive_spacing_get_custom_render_payload' )
		? tbkkt_responsive_spacing_get_custom_render_payload( $block_name, $attrs )
		: array();
	$animation_classes = isset( $animation_render_payload['classes'] ) && is_array( $animation_render_payload['classes'] )
		? $animation_render_payload['classes']
		: array();
	$responsive_visibility_classes = isset( $responsive_visibility_render_payload['classes'] ) && is_array( $responsive_visibility_render_payload['classes'] )
		? $responsive_visibility_render_payload['classes']
		: array();
	$position_classes = isset( $position_render_payload['classes'] ) && is_array( $position_render_payload['classes'] )
		? $position_render_payload['classes']
		: array();
	$font_custom_classes = isset( $font_custom_render_payload['classes'] ) && is_array( $font_custom_render_payload['classes'] )
		? $font_custom_render_payload['classes']
		: array();
	$spacing_custom_classes = isset( $spacing_custom_render_payload['classes'] ) && is_array( $spacing_custom_render_payload['classes'] )
		? $spacing_custom_render_payload['classes']
		: array();
	$animation_attrs = isset( $animation_render_payload['attrs'] ) && is_array( $animation_render_payload['attrs'] )
		? $animation_render_payload['attrs']
		: array();
	$responsive_visibility_attrs = isset( $responsive_visibility_render_payload['attrs'] ) && is_array( $responsive_visibility_render_payload['attrs'] )
		? $responsive_visibility_render_payload['attrs']
		: array();
	$position_attrs = isset( $position_render_payload['attrs'] ) && is_array( $position_render_payload['attrs'] )
		? $position_render_payload['attrs']
		: array();
	$font_custom_attrs = isset( $font_custom_render_payload['attrs'] ) && is_array( $font_custom_render_payload['attrs'] )
		? $font_custom_render_payload['attrs']
		: array();
	$spacing_custom_attrs = isset( $spacing_custom_render_payload['attrs'] ) && is_array( $spacing_custom_render_payload['attrs'] )
		? $spacing_custom_render_payload['attrs']
		: array();

	$classes = array_merge(
		$classes,
		$animation_classes,
		$responsive_visibility_classes,
		$position_classes,
		$font_custom_classes,
		$spacing_custom_classes
	);

	$style_fragments = array();
	foreach (
		array(
			$animation_attrs,
			$responsive_visibility_attrs,
			$position_attrs,
			$font_custom_attrs,
			$spacing_custom_attrs,
		) as $attr_batch
	) :
		if ( empty( $attr_batch['style'] ) ) continue;

		$fragment = trim( (string) $attr_batch['style'] );
		if ( $fragment === '' ) continue;
		$style_fragments[] = $fragment;
	endforeach;

	$extra_attrs = array_merge(
		$animation_attrs,
		$responsive_visibility_attrs,
		$position_attrs,
		$font_custom_attrs,
		$spacing_custom_attrs
	);
	unset( $extra_attrs['style'] );

	if ( ! empty( $style_fragments ) ) :
		$extra_attrs['style'] = implode( '', $style_fragments );
	endif;

	if ( empty( $classes ) && empty( $extra_attrs ) ) return $block_content;

	return tbkkt_block_markup_merge_attributes(
		$block_content,
		array_merge( $extra_attrs, array( 'class' => implode( ' ', $classes ) ) )
	);
}, 10, 2 );
