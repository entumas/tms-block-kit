<?php
/**
 * Includes -> Infrastructure -> Style values
 * Typed sanitization for CSS custom properties and inline style tokens
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


define( 'TBKKT_STYLE_VALUE_LENGTH_UNITS', array( 'px', 'em', 'rem', '%', 'vw', 'vh' ) );


/**
 * Allowed units for CSS length tokens
 */
function tbkkt_style_value_get_length_units(): array {
	return TBKKT_STYLE_VALUE_LENGTH_UNITS;
}


/**
 * Sanitize a CSS length token (number + unit only)
 */
function tbkkt_style_value_sanitize_length( string $raw ): string {
	$value = trim( $raw );
	if ( $value === '' ) return '';
	if ( ! preg_match( '/^-?\d+(?:\.\d+)?(?:px|em|rem|%|vw|vh)$/i', $value ) ) return '';

	return strtolower( $value );
}


/**
 * Parse a CSS length token into number and unit
 */
function tbkkt_style_value_parse_length( string $raw ): ?array {
	$value = trim( $raw );
	if ( $value === '' ) return null;
	if ( ! preg_match( '/^(-?\d+(?:\.\d+)?)(px|em|rem|%|vw|vh)$/i', $value, $matches ) ) return null;

	$number = (float) $matches[1];
	if ( ! is_finite( $number ) ) return null;

	$unit = strtolower( $matches[2] );
	if ( ! in_array( $unit, tbkkt_style_value_get_length_units(), true ) ) return null;

	return array(
		'number' => $number,
		'unit'   => $unit,
	);
}


/**
 * Build a sanitized CSS length token from number and unit
 */
function tbkkt_style_value_format_length( float $number, string $unit ): string {
	if ( ! is_finite( $number ) ) return '';

	return tbkkt_style_value_sanitize_length( (string) $number . $unit );
}


/**
 * Clamp a numeric value to an integer range; null when not numeric
 */
function tbkkt_style_value_clamp_int( $raw, int $min, int $max ): ?int {
	if ( $raw === null || $raw === '' ) return null;
	if ( ! is_numeric( $raw ) ) return null;

	$value = (int) round( (float) $raw );
	if ( $value < $min ) $value = $min;
	if ( $value > $max ) $value = $max;

	return $value;
}


/**
 * Sanitize a CSS unit slug against an allowed list
 */
function tbkkt_style_value_sanitize_unit( string $raw, ?array $allowed = null ): string {
	$allowed = $allowed ?? tbkkt_style_value_get_length_units();
	$unit    = strtolower( trim( $raw ) );
	if ( $unit === '%' ) return '%';

	$unit = preg_replace( '/[^a-z0-9\-]+/', '', $unit );

	return in_array( $unit, $allowed, true )
		? $unit
		: 'px';
}
