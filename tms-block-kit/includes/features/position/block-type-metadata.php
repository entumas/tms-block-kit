<?php
/**
 * Includes -> Features -> Position -> Block type metadata
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


add_filter( 'block_type_metadata', function ( $metadata ) {
	if ( ! is_array( $metadata ) || ! isset( $metadata['name'] ) ) return $metadata;
	if ( ! tbkkt_supported_blocks_has_feature( $metadata['name'], TBKKT_FEATURE_POSITION ) ) return $metadata;

	$base = isset( $metadata['attributes'] ) && is_array( $metadata['attributes'] )
		? $metadata['attributes']
		: array();

	$defs = array(
		'tbkktPosition'              => array( 'type' => 'string', 'default' => '' ),
		'tbkktPositionTablet'        => array( 'type' => 'string', 'default' => '' ),
		'tbkktPositionMobile'        => array( 'type' => 'string', 'default' => '' ),
		'tbkktZIndex'                => array( 'type' => 'number' ),
		'tbkktZIndexTablet'          => array( 'type' => 'number' ),
		'tbkktZIndexMobile'          => array( 'type' => 'number' ),
		'tbkktOverflowMode'          => array( 'type' => 'string', 'default' => 'general' ),
		'tbkktOverflow'              => array( 'type' => 'string', 'default' => '' ),
		'tbkktOverflowX'             => array( 'type' => 'string', 'default' => '' ),
		'tbkktOverflowY'             => array( 'type' => 'string', 'default' => '' ),
		'tbkktOffsetTop'             => array( 'type' => 'number' ),
		'tbkktOffsetTopTablet'       => array( 'type' => 'number' ),
		'tbkktOffsetTopMobile'       => array( 'type' => 'number' ),
		'tbkktOffsetRight'           => array( 'type' => 'number' ),
		'tbkktOffsetRightTablet'     => array( 'type' => 'number' ),
		'tbkktOffsetRightMobile'     => array( 'type' => 'number' ),
		'tbkktOffsetBottom'          => array( 'type' => 'number' ),
		'tbkktOffsetBottomTablet'    => array( 'type' => 'number' ),
		'tbkktOffsetBottomMobile'    => array( 'type' => 'number' ),
		'tbkktOffsetLeft'            => array( 'type' => 'number' ),
		'tbkktOffsetLeftTablet'      => array( 'type' => 'number' ),
		'tbkktOffsetLeftMobile'      => array( 'type' => 'number' ),
		'tbkktOffsetTopUnit'         => array( 'type' => 'string', 'default' => 'px' ),
		'tbkktOffsetTopUnitTablet'   => array( 'type' => 'string', 'default' => 'px' ),
		'tbkktOffsetTopUnitMobile'   => array( 'type' => 'string', 'default' => 'px' ),
		'tbkktOffsetRightUnit'       => array( 'type' => 'string', 'default' => 'px' ),
		'tbkktOffsetRightUnitTablet' => array( 'type' => 'string', 'default' => 'px' ),
		'tbkktOffsetRightUnitMobile' => array( 'type' => 'string', 'default' => 'px' ),
		'tbkktOffsetBottomUnit'      => array( 'type' => 'string', 'default' => 'px' ),
		'tbkktOffsetBottomUnitTablet'=> array( 'type' => 'string', 'default' => 'px' ),
		'tbkktOffsetBottomUnitMobile'=> array( 'type' => 'string', 'default' => 'px' ),
		'tbkktOffsetLeftUnit'        => array( 'type' => 'string', 'default' => 'px' ),
		'tbkktOffsetLeftUnitTablet'  => array( 'type' => 'string', 'default' => 'px' ),
		'tbkktOffsetLeftUnitMobile'  => array( 'type' => 'string', 'default' => 'px' ),
	);

	foreach ( $defs as $key => $def ) :
		if ( ! isset( $base[ $key ] ) ) :
			$base[ $key ] = $def;
		endif;
	endforeach;

	$metadata['attributes'] = $base;

	return $metadata;
}, 10, 1 );
