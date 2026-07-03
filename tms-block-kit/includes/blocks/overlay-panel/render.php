<?php
/**
 * Blocks -> Overlay panel -> Render
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


$tbkkt_overlay_panel_block = ( isset( $block ) && $block instanceof WP_Block )
	? $block
	: null;
$tbkkt_overlay_panel_attrs = isset( $attributes ) && is_array( $attributes )
	? $attributes
	: array();
$tbkkt_overlay_panel_content = isset( $content )
	? (string) $content
	: '';
$tbkkt_overlay_panel_inner_parts = tbkkt_overlay_panel_split_inner_blocks_markup( $tbkkt_overlay_panel_block );
$tbkkt_overlay_panel_toggle_html = $tbkkt_overlay_panel_inner_parts['toggle'];
$tbkkt_overlay_panel_inner_html  = $tbkkt_overlay_panel_inner_parts['inner'];

if ( '' === $tbkkt_overlay_panel_toggle_html && '' === $tbkkt_overlay_panel_inner_html && '' !== trim( $tbkkt_overlay_panel_content ) ) :
	$tbkkt_overlay_panel_fallback_parts = tbkkt_overlay_panel_split_saved_content_markup( $tbkkt_overlay_panel_content );
	$tbkkt_overlay_panel_toggle_html    = $tbkkt_overlay_panel_fallback_parts['toggle'];
	$tbkkt_overlay_panel_inner_html     = $tbkkt_overlay_panel_fallback_parts['inner'];
endif;

$tbkkt_overlay_panel_post_id = tbkkt_overlay_resolve_post_id( $tbkkt_overlay_panel_block );
$tbkkt_overlay_panel_id_attrs = tbkkt_overlay_get_animation_id_data_attrs( $tbkkt_overlay_panel_post_id );
$tbkkt_overlay_panel_phase_attrs = tbkkt_overlay_build_overlay_phase_data_attrs( $tbkkt_overlay_panel_attrs );
$tbkkt_overlay_panel_semantics_attrs = tbkkt_accessibility_build_semantics_attrs( $tbkkt_overlay_panel_attrs );

$tbkkt_overlay_panel_tag = tbkkt_container_sanitize_tag_name( (string) ( $tbkkt_overlay_panel_attrs['tagName'] ?? 'div' ) );

$tbkkt_overlay_panel_outer_classes = array_merge(
	array( 'tbkkt-overlay-panel' ),
	tbkkt_container_build_outer_class_names( $tbkkt_overlay_panel_attrs ),
	tbkkt_min_height_item_build_outer_classes( $tbkkt_overlay_panel_attrs )
);
$tbkkt_overlay_panel_inner_classes = array_merge(
	tbkkt_container_build_inner_class_names( $tbkkt_overlay_panel_attrs ),
	tbkkt_layout_build_class_names( $tbkkt_overlay_panel_attrs ),
	tbkkt_block_gap_item_build_inner_classes( $tbkkt_overlay_panel_attrs )
);

$tbkkt_overlay_panel_wrapper_attributes = get_block_wrapper_attributes(
	array_merge(
		array(
			'class' => implode( ' ', array_filter( $tbkkt_overlay_panel_outer_classes ) ),
		),
		$tbkkt_overlay_panel_id_attrs,
		$tbkkt_overlay_panel_phase_attrs,
		$tbkkt_overlay_panel_semantics_attrs
	),
	$tbkkt_overlay_panel_block
);

if ( '' === trim( (string) $tbkkt_overlay_panel_wrapper_attributes ) ) :
	$tbkkt_overlay_panel_wrapper_attributes = 'class="' . esc_attr( implode( ' ', array_filter( $tbkkt_overlay_panel_outer_classes ) ) ) . '"';
endif;

$tbkkt_overlay_panel_wrapper_attributes = tbkkt_block_markup_merge_style_into_wrapper_attributes(
	(string) $tbkkt_overlay_panel_wrapper_attributes,
	tbkkt_container_build_outer_style_declarations( $tbkkt_overlay_panel_attrs )
	. tbkkt_min_height_item_build_outer_style( $tbkkt_overlay_panel_attrs )
);

$tbkkt_overlay_panel_wrapper_attributes = tbkkt_block_markup_reorder_root_classes_in_wrapper_attributes(
	(string) $tbkkt_overlay_panel_wrapper_attributes,
	'overlay-panel'
);

$tbkkt_overlay_panel_inner_style = tbkkt_container_build_inner_style_declarations( $tbkkt_overlay_panel_attrs )
	. tbkkt_block_gap_item_build_inner_style( $tbkkt_overlay_panel_attrs );

$tbkkt_overlay_panel_inner_open = '<div class="' . esc_attr( implode( ' ', array_filter( $tbkkt_overlay_panel_inner_classes ) ) ) . '"'
	. ( $tbkkt_overlay_panel_inner_style !== '' ? ' style="' . esc_attr( $tbkkt_overlay_panel_inner_style ) . '"' : '' )
	. '>';

printf(
	'<%1$s %2$s>%3$s%4$s%5$s</%1$s>',
	esc_attr( $tbkkt_overlay_panel_tag ),
	$tbkkt_overlay_panel_wrapper_attributes, // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	$tbkkt_overlay_panel_toggle_html, // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- inner block markup from editor.
	$tbkkt_overlay_panel_inner_open, // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- class/style escaped via esc_attr().
	$tbkkt_overlay_panel_inner_html . '</div>' // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
);
