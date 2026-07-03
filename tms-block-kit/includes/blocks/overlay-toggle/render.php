<?php
/**
 * Blocks -> Overlay toggle -> Render
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


require_once dirname( __FILE__ ) . '/assemble.php';


$tbkkt_overlay_toggle_block = ( isset( $block ) && $block instanceof WP_Block )
	? $block
	: null;
$tbkkt_overlay_toggle_attrs = isset( $attributes ) && is_array( $attributes )
	? $attributes
	: array();

$tbkkt_overlay_toggle_attrs = tbkkt_overlay_toggle_apply_layout_icon_attrs(
	$tbkkt_overlay_toggle_attrs,
	$tbkkt_overlay_toggle_block
);

$tbkkt_overlay_toggle_resolved   = tbkkt_icon_resolve_slug_and_image_id_from_attributes( $tbkkt_overlay_toggle_attrs );
$tbkkt_overlay_toggle_a11y_ctx   = tbkkt_icon_get_decorative_and_label_from_attributes( $tbkkt_overlay_toggle_attrs );
$tbkkt_overlay_toggle_decorative = $tbkkt_overlay_toggle_a11y_ctx['decorative'];
$tbkkt_overlay_toggle_label      = $tbkkt_overlay_toggle_a11y_ctx['label'];
$tbkkt_overlay_toggle_slug       = $tbkkt_overlay_toggle_resolved['slug'];
$tbkkt_overlay_toggle_image_id   = $tbkkt_overlay_toggle_resolved['image_id'];

$tbkkt_overlay_toggle_inner = '';
if ( $tbkkt_overlay_toggle_image_id > 0 ) :
	$tbkkt_overlay_toggle_inner = tbkkt_icon_render_inner_markup_image(
		$tbkkt_overlay_toggle_image_id,
		$tbkkt_overlay_toggle_decorative,
		$tbkkt_overlay_toggle_label
	);
else :
	$tbkkt_overlay_toggle_svg = tbkkt_icon_get_vector_svg_markup( $tbkkt_overlay_toggle_slug );
	if ( $tbkkt_overlay_toggle_svg !== '' ) :
		$tbkkt_overlay_toggle_svg = tbkkt_accessibility_prepare_inline_svg(
			$tbkkt_overlay_toggle_svg,
			$tbkkt_overlay_toggle_decorative,
			$tbkkt_overlay_toggle_label
		);
		$tbkkt_overlay_toggle_inner = tbkkt_icon_apply_root_class_to_vector_svg( $tbkkt_overlay_toggle_svg );
	endif;
	if ( '' === $tbkkt_overlay_toggle_inner ) :
		$tbkkt_overlay_toggle_svg = tbkkt_icon_get_vector_svg_markup( tbkkt_icon_get_default_slug() );
		if ( $tbkkt_overlay_toggle_svg !== '' ) :
			$tbkkt_overlay_toggle_svg = tbkkt_accessibility_prepare_inline_svg(
				$tbkkt_overlay_toggle_svg,
				$tbkkt_overlay_toggle_decorative,
				$tbkkt_overlay_toggle_label
			);
			$tbkkt_overlay_toggle_inner = tbkkt_icon_apply_root_class_to_vector_svg( $tbkkt_overlay_toggle_svg );
		endif;
	endif;
endif;

$tbkkt_overlay_toggle_inner_ready = tbkkt_appearance_merge_transform_into_graphic_markup(
	$tbkkt_overlay_toggle_inner,
	$tbkkt_overlay_toggle_attrs['rotationDeg'] ?? 0
);

$tbkkt_overlay_toggle_button_attributes = tbkkt_overlay_toggle_build_button_wrapper_attributes(
	$tbkkt_overlay_toggle_attrs,
	$tbkkt_overlay_toggle_block
);

printf(
	'<button %1$s>%2$s</button>',
	$tbkkt_overlay_toggle_button_attributes, // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	$tbkkt_overlay_toggle_inner_ready // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
);
