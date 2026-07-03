<?php
/**
 * Includes -> Components -> Icon -> Markup
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


function tbkkt_icon_get_svg_allowed_kses(): array {
	return array(
		'svg'      => array(
			'xmlns'               => true,
			'viewbox'             => true,
			'preserveaspectratio' => true,
			'class'               => true,
			'style'               => true,
			'width'               => true,
			'height'              => true,
			'fill'                => true,
			'stroke'              => true,
			'stroke-width'        => true,
			'stroke-linecap'      => true,
			'stroke-linejoin'     => true,
			'opacity'             => true,
			'aria-hidden'         => true,
			'focusable'           => true,
			'role'                => true,
			'aria-label'          => true,
		),
		'path'     => array(
			'd'                => true,
			'fill'             => true,
			'stroke'           => true,
			'stroke-width'     => true,
			'stroke-linecap'   => true,
			'stroke-linejoin'  => true,
			'opacity'          => true,
			'fill-rule'        => true,
			'clip-rule'        => true,
			'transform'        => true,
		),
		'circle'   => array(
			'cx'               => true,
			'cy'               => true,
			'r'                => true,
			'fill'             => true,
			'stroke'           => true,
			'stroke-width'     => true,
			'opacity'          => true,
		),
		'rect'     => array(
			'x'                => true,
			'y'                => true,
			'width'            => true,
			'height'           => true,
			'rx'               => true,
			'ry'               => true,
			'fill'             => true,
			'stroke'           => true,
			'stroke-width'     => true,
			'opacity'          => true,
			'transform'        => true,
		),
		'line'     => array(
			'x1'               => true,
			'y1'               => true,
			'x2'               => true,
			'y2'               => true,
			'stroke'           => true,
			'stroke-width'     => true,
			'opacity'          => true,
		),
		'polyline' => array(
			'points'           => true,
			'fill'             => true,
			'stroke'           => true,
			'stroke-width'     => true,
			'opacity'          => true,
		),
		'polygon'  => array(
			'points'           => true,
			'fill'             => true,
			'stroke'           => true,
			'stroke-width'     => true,
			'opacity'          => true,
		),
		'g'        => array(
			'fill'             => true,
			'stroke'           => true,
			'stroke-width'     => true,
			'opacity'          => true,
			'transform'        => true,
		),
		'defs'     => array(),
		'clipPath' => array( 'id' => true ),
		'use'      => array(
			'href'             => true,
			'xlink:href'       => true,
			'x'                => true,
			'y'                => true,
			'width'            => true,
			'height'           => true,
		),
	);
}


function tbkkt_icon_sanitize_svg_markup( string $svg ): string {
	$svg = trim( $svg );
	if ( $svg === '' ) return '';

	return wp_kses( $svg, tbkkt_icon_get_svg_allowed_kses() );
}


/**
 * Load raw SVG from shipped assets; returns sanitized markup or empty string
 */
function tbkkt_icon_get_vector_svg_markup( string $slug ): string {
	$slug = tbkkt_icon_sanitize_slug( $slug );

	$path = TBKKT_PLUGIN_PATH . 'assets/icons/' . $slug . '.svg';
	if ( ! is_readable( $path ) ) return '';

	$raw = file_get_contents( $path );
	if ( ! is_string( $raw ) || $raw === '' ) return '';

	return tbkkt_icon_sanitize_svg_markup( $raw );
}


function tbkkt_icon_apply_root_class_to_vector_svg( string $svg ): string {
	$svg = trim( $svg );
	if ( $svg === '' || ! preg_match( '/<svg\b/i', $svg ) ) :
		return $svg;
	endif;

	$done = false;
	$out  = preg_replace_callback(
		'/<svg(\s[^>]*)?>/i',
		static function ( array $m ) use ( &$done ): string {
			if ( $done ) :
				return $m[0];
			endif;
			$done = true;
			$rest = isset( $m[1] )
				? $m[1]
				: '';
			if ( preg_match( '/\bclass\s*=\s*(["\'])(.*?)\1/s', $rest, $cm ) ) :
				$rest = preg_replace(
					'/\bclass\s*=\s*(["\'])(.*?)\1/s',
					'class=' . $cm[1] . $cm[2] . ' tbkkt-icon-graphic tbkkt-icon-svg' . $cm[1],
					$rest,
					1
				);
			else :
				$rest = ' class="tbkkt-icon-graphic tbkkt-icon-svg"' . $rest;
			endif;

			return '<svg' . $rest . '>';
		},
		$svg,
		1
	);

	return is_string( $out )
		? $out
		: $svg;
}


function tbkkt_icon_render_inner_markup_image( int $image_id, bool $decorative, string $label ): string {
	if ( $image_id <= 0 ) return '';

	$img = wp_get_attachment_image(
		$image_id,
		'full',
		false,
		array(
			'class'    => 'tbkkt-icon-graphic tbkkt-icon-img',
			'loading'  => 'lazy',
			'decoding' => 'async',
		)
	);
	if ( ! is_string( $img ) || $img === '' ) return '';

	if ( $decorative ) :
		$img = preg_replace( '/\salt="[^"]*"/i', ' alt=""', $img, 1 );
		if ( stripos( $img, ' alt=' ) === false ) :
			$img = preg_replace( '/<img\b/i', '<img alt=""', $img, 1 );
		endif;
	else :
		$label = trim( $label );
		if ( $label !== '' ) :
			$img = preg_replace( '/\salt="[^"]*"/i', ' alt="' . esc_attr( $label ) . '"', $img, 1 );
			if ( stripos( $img, ' alt=' ) === false ) :
				$img = preg_replace( '/<img\b/i', '<img alt="' . esc_attr( $label ) . '"', $img, 1 );
			endif;
		endif;
	endif;

	return $img;
}
