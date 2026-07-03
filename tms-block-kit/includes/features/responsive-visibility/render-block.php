<?php
/**
 * Includes -> Features -> Responsive visibility -> Render block
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


function tbkkt_responsive_visibility_get_render_payload( string $block_name, array $attrs ): array {
	if ( ! tbkkt_supported_blocks_has_feature( $block_name, TBKKT_FEATURE_RESPONSIVE_VISIBILITY ) ) return array();

	$classes = array();
	if ( ! empty( $attrs['tbkktHideDesktop'] ) || ! empty( $attrs['tbkktHideTablet'] ) || ! empty( $attrs['tbkktHideMobile'] ) ) :
		$classes[] = 'tbkkt-responsive-visibility';
	endif;
	if ( ! empty( $attrs['tbkktHideDesktop'] ) ) $classes[] = 'is-hidden-desktop';
	if ( ! empty( $attrs['tbkktHideTablet'] ) ) $classes[] = 'is-hidden-tablet';
	if ( ! empty( $attrs['tbkktHideMobile'] ) ) $classes[] = 'is-hidden-mobile';

	return ! empty( $classes )
		? array(
			'classes' => $classes,
			'attrs'   => array(),
		)
		: array();
}
