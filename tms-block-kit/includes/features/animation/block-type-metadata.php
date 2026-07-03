<?php
/**
 * Includes -> Features -> Animation -> Block type metadata
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


add_filter( 'block_type_metadata', function ( $metadata ) {
	if ( ! is_array( $metadata ) || ! isset( $metadata['name'] ) ) return $metadata;
	if ( ! tbkkt_supported_blocks_has_feature( $metadata['name'], TBKKT_FEATURE_SCROLL_ANIMATION ) ) return $metadata;

	$metadata['attributes']['tbkktAnimationScrollType'] = array(
		'type'    => 'string',
		'default' => '',
	);
	$metadata['attributes']['tbkktAnimationScrollDirection'] = array(
		'type'    => 'string',
		'default' => 'normal',
	);
	$metadata['attributes']['tbkktAnimationScrollDuration'] = array(
		'type'    => 'number',
		'default' => 400,
	);
	$metadata['attributes']['tbkktAnimationScrollDelay'] = array(
		'type'    => 'number',
		'default' => 0,
	);
	$metadata['attributes']['tbkktAnimationScrollEasing'] = array(
		'type'    => 'string',
		'default' => 'ease',
	);
	$metadata['attributes']['tbkktAnimationScrollDistance'] = array(
		'type'    => 'number',
		'default' => 200,
	);
	$metadata['attributes']['tbkktAnimationScrollDistanceUnit'] = array(
		'type'    => 'string',
		'default' => 'px',
	);
	$metadata['attributes']['tbkktAnimationScrollFlipReverse'] = array(
		'type'    => 'boolean',
		'default' => false,
	);
	$metadata['attributes']['tbkktAnimationScrollRepeatOnScroll'] = array(
		'type'    => 'boolean',
		'default' => false,
	);

	// Overlay Open
	$metadata['attributes']['tbkktAnimationOverlayOpenType'] = array(
		'type'    => 'string',
		'default' => '',
	);
	$metadata['attributes']['tbkktAnimationOverlayOpenDirection'] = array(
		'type'    => 'string',
		'default' => 'normal',
	);
	$metadata['attributes']['tbkktAnimationOverlayOpenDuration'] = array(
		'type'    => 'number',
		'default' => 400,
	);
	$metadata['attributes']['tbkktAnimationOverlayOpenDelay'] = array(
		'type'    => 'number',
		'default' => 0,
	);
	$metadata['attributes']['tbkktAnimationOverlayOpenEasing'] = array(
		'type'    => 'string',
		'default' => 'ease',
	);
	$metadata['attributes']['tbkktAnimationOverlayOpenDistance'] = array(
		'type'    => 'number',
		'default' => 200,
	);
	$metadata['attributes']['tbkktAnimationOverlayOpenDistanceUnit'] = array(
		'type'    => 'string',
		'default' => 'px',
	);
	$metadata['attributes']['tbkktAnimationOverlayOpenFlipReverse'] = array(
		'type'    => 'boolean',
		'default' => false,
	);

	// Overlay Close
	$metadata['attributes']['tbkktAnimationOverlayCloseType'] = array(
		'type'    => 'string',
		'default' => '',
	);
	$metadata['attributes']['tbkktAnimationOverlayCloseDirection'] = array(
		'type'    => 'string',
		'default' => 'normal',
	);
	$metadata['attributes']['tbkktAnimationOverlayCloseDuration'] = array(
		'type'    => 'number',
		'default' => 400,
	);
	$metadata['attributes']['tbkktAnimationOverlayCloseDelay'] = array(
		'type'    => 'number',
		'default' => 0,
	);
	$metadata['attributes']['tbkktAnimationOverlayCloseEasing'] = array(
		'type'    => 'string',
		'default' => 'ease',
	);
	$metadata['attributes']['tbkktAnimationOverlayCloseDistance'] = array(
		'type'    => 'number',
		'default' => 200,
	);
	$metadata['attributes']['tbkktAnimationOverlayCloseDistanceUnit'] = array(
		'type'    => 'string',
		'default' => 'px',
	);
	$metadata['attributes']['tbkktAnimationOverlayCloseFlipReverse'] = array(
		'type'    => 'boolean',
		'default' => false,
	);

	// Overlay Toggle
	$metadata['attributes']['tbkktAnimationOverlayTogglePostId'] = array(
		'type'    => 'number',
		'default' => 0,
	);
	$metadata['attributes']['tbkktAnimationOverlayToggleMode'] = array(
		'type'    => 'string',
		'default' => 'open',
	);

	return $metadata;
}, 10, 1 );
