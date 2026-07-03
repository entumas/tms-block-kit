<?php
/**
 * Blocks -> Icon -> Assemble
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


function tbkkt_icon_block_build_shell_wrapper_attributes( array $attrs, bool $has_link, ?WP_Block $block_instance ): string {
	$icon_size_tablet_raw = isset( $attrs['sizeTablet'] )
		? (string) $attrs['sizeTablet']
		: '';
	$icon_size_mobile_raw = isset( $attrs['sizeMobile'] )
		? (string) $attrs['sizeMobile']
		: '';
	$icon_size_raw = isset( $attrs['size'] )
		? (string) $attrs['size']
		: '';

	$icon_size_tablet = tbkkt_style_value_sanitize_length( $icon_size_tablet_raw );
	$icon_size_mobile = tbkkt_style_value_sanitize_length( $icon_size_mobile_raw );

	$hover_text_raw = isset( $attrs['hoverColor'] )
		? (string) $attrs['hoverColor']
		: '';
	$hover_bg_raw   = isset( $attrs['hoverBackground'] )
		? (string) $attrs['hoverBackground']
		: '';
	$hover_text  = tbkkt_hover_color_normalize_token( $hover_text_raw );
	$hover_bg    = tbkkt_hover_color_normalize_token( $hover_bg_raw );
	$has_hover_t = tbkkt_hover_color_is_valid_token( $hover_text );
	$has_hover_b = tbkkt_hover_color_is_valid_token( $hover_bg );

	$outer_classes = array_merge(
		tbkkt_icon_shell_class_names( 'tbkkt-icon', $has_link ),
		tbkkt_hover_color_class_names( $has_hover_t, $has_hover_b )
	);
	if ( $icon_size_tablet !== '' ) $outer_classes[] = 'tbkkt-has-size-tablet';
	if ( $icon_size_mobile !== '' ) $outer_classes[] = 'tbkkt-has-size-mobile';

	$wrapper_style = tbkkt_appearance_build_style_fragment(
		array(
			'size'          => $icon_size_raw,
			'omit_rotation' => true,
		)
	) . tbkkt_hover_color_build_style_fragment( $hover_text_raw, $hover_bg_raw );
	if ( $icon_size_tablet !== '' ) :
		$wrapper_style .= '--tbkkt--appearance--size--tablet:' . esc_attr( $icon_size_tablet ) . ';';
	endif;
	if ( $icon_size_mobile !== '' ) :
		$wrapper_style .= '--tbkkt--appearance--size--mobile:' . esc_attr( $icon_size_mobile ) . ';';
	endif;

	$wrapper_attributes = function_exists( 'get_block_wrapper_attributes' )
		? get_block_wrapper_attributes(
			array(
				'class' => implode( ' ', $outer_classes ),
				'style' => $wrapper_style,
			),
			$block_instance
		)
		: '';

	if ( '' === trim( (string) $wrapper_attributes ) ) :
		$wrapper_attributes = 'class="' . esc_attr( implode( ' ', $outer_classes ) ) . '"'
			. ( $wrapper_style !== '' ? ' style="' . esc_attr( $wrapper_style ) . '"' : '' );
	endif;

	return tbkkt_block_markup_reorder_root_classes_in_wrapper_attributes(
		(string) $wrapper_attributes,
		'icon'
	);
}
