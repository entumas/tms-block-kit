<?php
/**
 * Blocks -> Icon -> Render
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


require_once dirname( __FILE__ ) . '/assemble.php';


$tbkkt_icon_block_instance = ( isset( $block ) && $block instanceof WP_Block )
	? $block
	: null;
$tbkkt_icon_attrs = isset( $attributes ) && is_array( $attributes )
	? $attributes
	: array();

$tbkkt_icon_resolved   = tbkkt_icon_resolve_slug_and_image_id_from_attributes( $tbkkt_icon_attrs );
$tbkkt_icon_a11y_ctx   = tbkkt_icon_get_decorative_and_label_from_attributes( $tbkkt_icon_attrs );
$tbkkt_icon_decorative = $tbkkt_icon_a11y_ctx['decorative'];
$tbkkt_icon_label      = $tbkkt_icon_a11y_ctx['label'];
$tbkkt_icon_slug       = $tbkkt_icon_resolved['slug'];
$tbkkt_icon_image_id   = $tbkkt_icon_resolved['image_id'];

$tbkkt_icon_inner = '';
if ( $tbkkt_icon_image_id > 0 ) :
	$tbkkt_icon_inner = tbkkt_icon_render_inner_markup_image(
		$tbkkt_icon_image_id,
		$tbkkt_icon_decorative,
		$tbkkt_icon_label
	);
else :
	$tbkkt_icon_svg = tbkkt_icon_get_vector_svg_markup( $tbkkt_icon_slug );
	if ( $tbkkt_icon_svg !== '' ) :
		$tbkkt_icon_svg = tbkkt_accessibility_prepare_inline_svg(
			$tbkkt_icon_svg,
			$tbkkt_icon_decorative,
			$tbkkt_icon_label
		);
		$tbkkt_icon_inner = tbkkt_icon_apply_root_class_to_vector_svg( $tbkkt_icon_svg );
	endif;
	if ( '' === $tbkkt_icon_inner ) :
		$tbkkt_icon_svg = tbkkt_icon_get_vector_svg_markup( tbkkt_icon_get_default_slug() );
		if ( $tbkkt_icon_svg !== '' ) :
			$tbkkt_icon_svg = tbkkt_accessibility_prepare_inline_svg(
				$tbkkt_icon_svg,
				$tbkkt_icon_decorative,
				$tbkkt_icon_label
			);
			$tbkkt_icon_inner = tbkkt_icon_apply_root_class_to_vector_svg( $tbkkt_icon_svg );
		endif;
	endif;
endif;

$tbkkt_icon_inner_ready = tbkkt_appearance_merge_transform_into_graphic_markup(
	$tbkkt_icon_inner,
	$tbkkt_icon_attrs['rotationDeg'] ?? 0
);

$tbkkt_icon_link_href_raw = isset( $tbkkt_icon_attrs['linkUrl'] )
	? trim( (string) $tbkkt_icon_attrs['linkUrl'] )
	: '';
$tbkkt_icon_new_tab       = ! empty( $tbkkt_icon_attrs['linkNewTab'] );
$tbkkt_icon_link_rel_raw  = isset( $tbkkt_icon_attrs['linkRel'] )
	? (string) $tbkkt_icon_attrs['linkRel']
	: '';

$tbkkt_icon_link_opening = tbkkt_link_opening_attributes_fragment(
	$tbkkt_icon_link_href_raw,
	$tbkkt_icon_new_tab,
	$tbkkt_icon_link_rel_raw,
	$tbkkt_icon_decorative,
	$tbkkt_icon_label
);

$tbkkt_icon_has_link = '' !== $tbkkt_icon_link_opening;
$tbkkt_icon_shell_attrs = tbkkt_icon_block_build_shell_wrapper_attributes(
	$tbkkt_icon_attrs,
	$tbkkt_icon_has_link,
	$tbkkt_icon_block_instance
);

tbkkt_icon_shell_print_markup(
	$tbkkt_icon_inner_ready,
	$tbkkt_icon_shell_attrs,
	$tbkkt_icon_link_opening
);
