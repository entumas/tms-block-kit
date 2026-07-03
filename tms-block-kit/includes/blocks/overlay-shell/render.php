<?php
/**
 * Blocks -> Overlay shell -> Render
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


$tbkkt_overlay_shell_block = ( isset( $block ) && $block instanceof WP_Block )
	? $block
	: null;
$tbkkt_overlay_shell_attrs = isset( $attributes ) && is_array( $attributes )
	? $attributes
	: array();

$tbkkt_overlay_shell_attrs = tbkkt_overlay_shell_apply_default_background_attrs( $tbkkt_overlay_shell_attrs );
$tbkkt_overlay_shell_content = isset( $content )
	? (string) $content
	: '';

$tbkkt_overlay_shell_post_id        = tbkkt_overlay_resolve_post_id( $tbkkt_overlay_shell_block );
$tbkkt_overlay_shell_id_attrs       = tbkkt_overlay_get_animation_id_data_attrs( $tbkkt_overlay_shell_post_id );
$tbkkt_overlay_shell_layout_classes = function_exists( 'tbkkt_layout_build_class_names' )
	? tbkkt_layout_build_class_names( $tbkkt_overlay_shell_attrs )
	: array();
$tbkkt_overlay_shell_root_classes = implode(
	' ',
	array_filter(
		array_merge(
			array(
				'tbkkt-overlay-shell',
				'is-overlay-closed',
			),
			$tbkkt_overlay_shell_layout_classes
		)
	)
);

$tbkkt_overlay_shell_wrapper_attributes = get_block_wrapper_attributes(
	array_merge(
		array(
			'class' => $tbkkt_overlay_shell_root_classes,
		),
		$tbkkt_overlay_shell_id_attrs
	),
	$tbkkt_overlay_shell_block
);

if ( '' === trim( (string) $tbkkt_overlay_shell_wrapper_attributes ) ) :
	$tbkkt_overlay_shell_wrapper_attributes = 'class="' . esc_attr( $tbkkt_overlay_shell_root_classes ) . '"';
endif;

$tbkkt_overlay_shell_wrapper_attributes = tbkkt_block_markup_reorder_root_classes_in_wrapper_attributes(
	(string) $tbkkt_overlay_shell_wrapper_attributes,
	'overlay-shell'
);

$tbkkt_overlay_shell_backdrop_html = tbkkt_background_render_from_attrs(
	$tbkkt_overlay_shell_attrs,
	array(
		'background_always_render'      => true,
		'background_wrapper_class_name' => tbkkt_overlay_get_backdrop_wrapper_class_name( $tbkkt_overlay_shell_post_id ),
	)
);

$tbkkt_overlay_shell_backdrop_data_attrs = array_merge(
	$tbkkt_overlay_shell_id_attrs,
	tbkkt_overlay_build_overlay_phase_data_attrs( $tbkkt_overlay_shell_attrs )
);
if ( ! empty( $tbkkt_overlay_shell_backdrop_data_attrs ) ) :
	$tbkkt_overlay_shell_backdrop_html = tbkkt_block_markup_merge_attributes(
		$tbkkt_overlay_shell_backdrop_html,
		$tbkkt_overlay_shell_backdrop_data_attrs
	);
endif;

printf(
	'<div %1$s>%2$s%3$s</div>',
	$tbkkt_overlay_shell_wrapper_attributes, // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	$tbkkt_overlay_shell_backdrop_html, // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	$tbkkt_overlay_shell_content // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
);
