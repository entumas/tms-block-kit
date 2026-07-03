<?php
/**
 * Includes -> Features -> Animation -> Render block
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


function tbkkt_animation_get_render_payload( string $block_name, array $attrs ): array {
	if ( ! tbkkt_supported_blocks_has_feature( $block_name, TBKKT_FEATURE_SCROLL_ANIMATION ) ) return array();

	$classes   = array();
	$out_attrs = array();

	$animation_type      = tbkkt_block_markup_sanitize_class_slug( (string) ( $attrs['tbkktAnimationScrollType'] ?? '' ) );
	$animation_direction = tbkkt_block_markup_sanitize_class_slug( (string) ( $attrs['tbkktAnimationScrollDirection'] ?? 'normal' ) );
	$allowed_types       = array( 'fade', 'flip-x', 'flip-y', 'slide', 'zoom-in', 'zoom-out' );
	$allowed_directions  = array( 'normal', 'top', 'bottom', 'left', 'right' );

	if ( ! in_array( $animation_direction, $allowed_directions, true ) ) $animation_direction = 'normal';
	if ( $animation_type === 'slide' && $animation_direction === 'normal' ) $animation_direction = 'top';

	if ( ! in_array( $animation_type, $allowed_types, true ) ) return array();

	$direction_to_suffix = array(
		'normal' => '',
		'top'    => 'down',
		'bottom' => 'up',
		'left'   => 'left',
		'right'  => 'right',
	);
	$suffix  = $direction_to_suffix[ $animation_direction ] ?? '';
	$variant = $suffix !== ''
		? $animation_type . '-' . $suffix
		: $animation_type;

	$duration = isset( $attrs['tbkktAnimationScrollDuration'] )
		? (int) $attrs['tbkktAnimationScrollDuration']
		: 400;
	$delay = isset( $attrs['tbkktAnimationScrollDelay'] )
		? (int) $attrs['tbkktAnimationScrollDelay']
		: 0;
	$distance = isset( $attrs['tbkktAnimationScrollDistance'] )
		? (int) $attrs['tbkktAnimationScrollDistance']
		: 200;
	$distance_unit = isset( $attrs['tbkktAnimationScrollDistanceUnit'] )
		? strtolower( trim( (string) $attrs['tbkktAnimationScrollDistanceUnit'] ) )
		: 'px';
	$flip_reverse = ! empty( $attrs['tbkktAnimationScrollFlipReverse'] );
	if ( $duration < 0 ) $duration = 0;
	if ( $delay < 0 ) $delay = 0;
	if ( $distance < 0 ) $distance = 0;
	if ( $distance > 3000 ) $distance = 3000;

	$allowed_distance_units = array( 'px', '%', 'em', 'rem', 'vw', 'vh' );
	if ( ! in_array( $distance_unit, $allowed_distance_units, true ) ) $distance_unit = 'px';

	$easing = (string) ( $attrs['tbkktAnimationScrollEasing'] ?? 'ease' );
	$allowed_easing = array( 'linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out' );
	if ( ! in_array( $easing, $allowed_easing, true ) ) :
		$easing = 'ease';
	endif;

	$repeat_on_scroll = ! empty( $attrs['tbkktAnimationScrollRepeatOnScroll'] );

	$classes[]                                              = 'tbkkt-animation';
	$out_attrs['data-tbkkt-animation-scroll-variant']       = $variant;
	$out_attrs['data-tbkkt-animation-scroll-repeat']        = $repeat_on_scroll
		? '1'
		: '0';
	$out_attrs['data-tbkkt-animation-scroll-duration']      = (string) $duration;
	$out_attrs['data-tbkkt-animation-scroll-delay']         = (string) $delay;
	$out_attrs['data-tbkkt-animation-scroll-easing']        = esc_attr( $easing );
	$out_attrs['data-tbkkt-animation-scroll-distance']      = (string) $distance;
	$out_attrs['data-tbkkt-animation-scroll-distance-unit'] = $distance_unit;
	$out_attrs['data-tbkkt-animation-scroll-flip-reverse']  = $flip_reverse
		? '1'
		: '0';

	return array(
		'classes' => $classes,
		'attrs' => $out_attrs,
	);
}


/**
 * Build variant from type + direction (shared logic)
 */
function tbkkt_animation_get_variant( string $type, string $direction ): string {
	$allowed_types = array( 'fade', 'flip-x', 'flip-y', 'slide', 'zoom-in', 'zoom-out' );
	$allowed_directions = array( 'normal', 'top', 'bottom', 'left', 'right' );

	$type = tbkkt_block_markup_sanitize_class_slug( $type );
	$direction = tbkkt_block_markup_sanitize_class_slug( $direction );

	if ( ! in_array( $type, $allowed_types, true ) ) return '';
	if ( ! in_array( $direction, $allowed_directions, true ) ) $direction = 'normal';
	if ( $type === 'slide' && $direction === 'normal' ) $direction = 'top';

	$direction_to_suffix = array(
		'normal' => '',
		'top'    => 'down',
		'bottom' => 'up',
		'left'   => 'left',
		'right'  => 'right',
	);
	$suffix = $direction_to_suffix[ $direction ] ?? '';

	return $suffix !== '' ? $type . '-' . $suffix : $type;
}


/**
 * Build overlay phase (open or close) payload
 */
function tbkkt_animation_overlay_get_payload_for_phase( array $attrs, string $phase ): array {
	$prefix = 'tbkktAnimationOverlay' . ucfirst( strtolower( $phase ) );
	$data_prefix = 'data-tbkkt-animation-overlay-' . strtolower( $phase );

	$type = tbkkt_block_markup_sanitize_class_slug( (string) ( $attrs[ $prefix . 'Type' ] ?? '' ) );
	$direction = tbkkt_block_markup_sanitize_class_slug( (string) ( $attrs[ $prefix . 'Direction' ] ?? 'normal' ) );
	$variant = tbkkt_animation_get_variant( $type, $direction );

	if ( $variant === '' ) return array();

	$duration      = isset( $attrs[ $prefix . 'Duration' ] )
		? (int) $attrs[ $prefix . 'Duration' ]
		: 400;
	$delay         = isset( $attrs[ $prefix . 'Delay' ] )
		? (int) $attrs[ $prefix . 'Delay' ]
		: 0;
	$distance      = isset( $attrs[ $prefix . 'Distance' ] )
		? (int) $attrs[ $prefix . 'Distance' ]
		: 200;
	$distance_unit = isset( $attrs[ $prefix . 'DistanceUnit' ] )
		? strtolower( trim( (string) $attrs[ $prefix . 'DistanceUnit' ] ) )
		: 'px';
	$flip_reverse  = ! empty( $attrs[ $prefix . 'FlipReverse' ] );

	if ( $duration < 0 ) $duration = 0;
	if ( $delay < 0 ) $delay = 0;
	if ( $distance < 0 ) $distance = 0;
	if ( $distance > 3000 ) $distance = 3000;

	$allowed_distance_units = array( 'px', '%', 'em', 'rem', 'vw', 'vh' );
	if ( ! in_array( $distance_unit, $allowed_distance_units, true ) ) $distance_unit = 'px';

	$easing = (string) ( $attrs[ $prefix . 'Easing' ] ?? 'ease' );
	$allowed_easing = array( 'linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out' );
	if ( ! in_array( $easing, $allowed_easing, true ) ) $easing = 'ease';

	return array(
		$data_prefix . '-variant'       => $variant,
		$data_prefix . '-duration'      => (string) $duration,
		$data_prefix . '-delay'         => (string) $delay,
		$data_prefix . '-distance'      => (string) $distance,
		$data_prefix . '-distance-unit' => $distance_unit,
		$data_prefix . '-easing'        => esc_attr( $easing ),
		$data_prefix . '-flip-reverse'  => $flip_reverse ? '1' : '0',
	);
}


/**
 * Build overlay toggle attrs
 */
function tbkkt_animation_overlay_get_toggle_attrs( array $attrs, ?WP_Block $block_instance = null ): array {
	$post_id = isset( $attrs['tbkktAnimationOverlayTogglePostId'] )
		? (int) $attrs['tbkktAnimationOverlayTogglePostId']
		: 0;
	$mode = isset( $attrs['tbkktAnimationOverlayToggleMode'] )
		? strtolower( trim( (string) $attrs['tbkktAnimationOverlayToggleMode'] ) )
		: 'open';

	if ( ! in_array( $mode, array( 'open', 'close' ), true ) ) $mode = 'open';

	$preset_role = isset( $attrs['tbkktOverlayTogglePresetRole'] )
		? (string) $attrs['tbkktOverlayTogglePresetRole']
		: '';

	$overlay_post_id = tbkkt_overlay_resolve_post_id( $block_instance );
	if ( $overlay_post_id > 0 && $preset_role === 'layout' ) :
		$post_id = $overlay_post_id;
		$mode = 'close';
	endif;

	return array(
		'data-tbkkt-animation-overlay-target' => (string) $post_id,
		'data-tbkkt-animation-overlay-mode'   => $mode,
	);
}
