<?php
/**
 * Components -> Dimensions -> Block Gap
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


/**
 * Default attribute map
 */
function tbkkt_block_gap_get_default_attr_map(): array {
	return array(
		'blockGap'             => 'blockGap',
		'blockGapTablet'       => 'blockGapTablet',
		'blockGapMobile'       => 'blockGapMobile',
		'blockGapRow'          => 'blockGapRow',
		'blockGapRowTablet'    => 'blockGapRowTablet',
		'blockGapRowMobile'    => 'blockGapRowMobile',
		'blockGapColumn'       => 'blockGapColumn',
		'blockGapColumnTablet' => 'blockGapColumnTablet',
		'blockGapColumnMobile' => 'blockGapColumnMobile',
	);
}


/**
 * Normalize a raw size value (preset ref or CSS value)
 */
function tbkkt_block_gap_normalize_size_value( $raw ): string {
	$value = trim( (string) $raw );
	if ( '' === $value ) return '';

	// Preset reference: var:preset|spacing|slug → var(--wp--preset--spacing--slug)
	if ( preg_match( '/^var:preset\|spacing\|([a-z0-9-]+)$/i', $value, $m ) ) :
		return 'var(--wp--preset--spacing--' . sanitize_key( $m[1] ) . ')';
	endif;

	// CSS value
	return tbkkt_style_value_sanitize_length( $value );
}


/**
 * Build inner CSS classes for the block gap item
 */
function tbkkt_block_gap_item_build_inner_classes( array $attrs, array $attr_map = array() ): array {
	$map     = array_merge( tbkkt_block_gap_get_default_attr_map(), $attr_map );
	$classes = array();

	$devices = array(
		array( 'attr_suffix' => '', 'class_suffix' => '' ),
		array( 'attr_suffix' => 'Tablet', 'class_suffix' => '-tablet' ),
		array( 'attr_suffix' => 'Mobile', 'class_suffix' => '-mobile' ),
	);

	foreach ( $devices as $d ) :
		$sa      = $d['attr_suffix'];
		$sc      = $d['class_suffix'];
		$has_row = '' !== tbkkt_block_gap_normalize_size_value( $attrs[ $map[ 'blockGapRow' . $sa ] ] ?? '' );
		$has_col = '' !== tbkkt_block_gap_normalize_size_value( $attrs[ $map[ 'blockGapColumn' . $sa ] ] ?? '' );

		if ( $has_row || $has_col ) :
			// Axes mode: row/column take priority; gap is ignored
			if ( $has_row ) :
				$classes[] = 'tbkkt-has-block-row-gap' . $sc;
			endif;
			if ( $has_col ) :
				$classes[] = 'tbkkt-has-block-column-gap' . $sc;
			endif;
		elseif ( '' !== tbkkt_block_gap_normalize_size_value( $attrs[ $map[ 'blockGap' . $sa ] ] ?? '' ) ) :
			// Linked mode
			$classes[] = 'tbkkt-has-block-gap' . $sc;
		endif;
	endforeach;

	return $classes;
}


/**
 * Build inner inline style declarations for the block gap item
 */
function tbkkt_block_gap_item_build_inner_style( array $attrs, array $attr_map = array() ): string {
	$map   = array_merge( tbkkt_block_gap_get_default_attr_map(), $attr_map );
	$parts = array();

	$devices = array(
		array( 'attr_suffix' => '', 'var_suffix' => '' ),
		array( 'attr_suffix' => 'Tablet', 'var_suffix' => '--tablet' ),
		array( 'attr_suffix' => 'Mobile', 'var_suffix' => '--mobile' ),
	);

	foreach ( $devices as $d ) :
		$sa  = $d['attr_suffix'];
		$vs  = $d['var_suffix'];
		$row = tbkkt_block_gap_normalize_size_value( $attrs[ $map[ 'blockGapRow' . $sa ] ] ?? '' );
		$col = tbkkt_block_gap_normalize_size_value( $attrs[ $map[ 'blockGapColumn' . $sa ] ] ?? '' );

		if ( '' !== $row || '' !== $col ) :
			// Axes mode: row/column take priority; gap variable is not emitted
			if ( '' !== $row ) :
				$parts[] = '--tbkkt--block-gap--row-gap' . $vs . ':' . esc_attr( $row ) . ';';
			endif;
			if ( '' !== $col ) :
				$parts[] = '--tbkkt--block-gap--column-gap' . $vs . ':' . esc_attr( $col ) . ';';
			endif;
		else :
			$gap = tbkkt_block_gap_normalize_size_value( $attrs[ $map[ 'blockGap' . $sa ] ] ?? '' );
			if ( '' !== $gap ) :
				$parts[] = '--tbkkt--block-gap--gap' . $vs . ':' . esc_attr( $gap ) . ';';
			endif;
		endif;
	endforeach;

	return implode( '', $parts );
}
