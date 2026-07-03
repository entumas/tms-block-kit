<?php
/**
 * Includes -> Infrastructure -> Block markup
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


/**
 * Sanitize a preset slug for safe use in HTML class names
 */
function tbkkt_block_markup_sanitize_class_slug( string $slug ): string {
	$slug = trim( strtolower( $slug ) );
	$slug = preg_replace( '/[^a-z0-9\-]+/', '', $slug );

	return $slug ?: '';
}


/**
 * Merge two inline style strings and drop duplicate property names (later wins)
 */
function tbkkt_block_markup_merge_inline_style_strings( string $existing, string $append ): string {
	$existing = trim( $existing );
	$append   = trim( $append );
	if ( $existing === '' && $append === '' ) return '';

	$by_prop = array();

	$ingest = static function ( string $blob ) use ( &$by_prop ): void {
		$blob = trim( $blob );
		if ( $blob === '' ) return;

		foreach ( preg_split( '/\s*;\s*/', $blob, -1, PREG_SPLIT_NO_EMPTY ) as $decl ) :
			$decl = trim( (string) $decl );
			if ( $decl === '' ) continue;
			if ( ! preg_match( '/^([\w\-]+)\s*:\s*(.+)$/i', $decl, $m ) ) continue;

			$prop = strtolower( trim( (string) $m[1] ) );
			if ( $prop === '' ) continue;

			$by_prop[ $prop ] = $decl;
		endforeach;
	};

	$ingest( $existing );
	$ingest( $append );

	if ( empty( $by_prop ) ) return '';

	return implode( ';', array_values( $by_prop ) ) . ';';
}


/**
 * Clamp a numeric value to the inclusive range 0..1 (e.g. overlay opacity)
 */
function tbkkt_block_markup_clamp_unit01( $value, float $fallback ): float {
	if ( ! is_numeric( $value ) ) return $fallback;

	$n = (float) $value;
	if ( $n < 0 ) return 0.0;
	if ( $n > 1 ) return 1.0;

	return $n;
}


/**
 * Core-style preset color class: has-{slug}-{suffix}
 */
function tbkkt_block_markup_color_slug_class( $raw_slug, string $suffix ): string {
	$slug = tbkkt_block_markup_sanitize_class_slug( (string) $raw_slug );
	if ( $slug === '' ) return '';

	return 'has-' . $slug . '-' . $suffix;
}


/**
 * Append CSS declarations to the style attribute inside a get_block_wrapper_attributes() string
 */
function tbkkt_block_markup_merge_style_into_wrapper_attributes( string $wrapper_attrs, string $append ): string {
	$append = trim( $append );
	if ( $append === '' ) return $wrapper_attrs;

	if ( preg_match( '/\bstyle=(["\'])([^"\']*)\1/', $wrapper_attrs, $m ) ) :
		$q        = $m[1];
		$existing = trim( (string) $m[2] );
		if ( $existing !== '' && substr( $existing, -1 ) !== ';' ) :
			$existing .= ';';
		endif;
		$new = $existing . $append;

		return (string) preg_replace( '/\bstyle=(["\'])([^"\']*)\1/', 'style=' . $q . $new . $q, $wrapper_attrs, 1 );
	endif;

	return $wrapper_attrs . ' style="' . esc_attr( $append ) . '"';
}


/**
 * Reorder space-separated class tokens: wp-block-tbkkt-{slug}, tbkkt-{slug}, then the rest (deduped)
 */
function tbkkt_block_markup_order_root_classes_string( string $class_string, string $block_slug ): string {
	$block_slug = tbkkt_block_markup_sanitize_class_slug( $block_slug );
	if ( $block_slug === '' ) return trim( $class_string );

	$wp_class    = 'wp-block-tbkkt-' . $block_slug;
	$root_tbkkt  = 'tbkkt-' . $block_slug;
	$normalized  = trim( preg_replace( '/\s+/', ' ', $class_string ) );
	$tokens      = $normalized === ''
		? array()
		: preg_split( '/\s+/', $normalized, -1, PREG_SPLIT_NO_EMPTY );
	if ( empty( $tokens ) ) return '';

	$seen = array();
	$out  = array();
	foreach ( $tokens as $t ) :
		if ( $t === $wp_class && ! isset( $seen[ $t ] ) ) :
			$seen[ $t ] = true;
			$out[]      = $t;
		endif;
	endforeach;
	foreach ( $tokens as $t ) :
		if ( $t === $root_tbkkt && ! isset( $seen[ $t ] ) ) :
			$seen[ $t ] = true;
			$out[]      = $t;
		endif;
	endforeach;
	foreach ( $tokens as $t ) :
		if ( $t === $wp_class || $t === $root_tbkkt ) continue;
		if ( ! isset( $seen[ $t ] ) ) :
			$seen[ $t ] = true;
			$out[]      = $t;
		endif;
	endforeach;

	return implode( ' ', $out );
}


/**
 * Reorder the first class="..." in a get_block_wrapper_attributes() fragment
 */
function tbkkt_block_markup_reorder_root_classes_in_wrapper_attributes( string $wrapper_attrs, string $block_slug ): string {
	if ( $wrapper_attrs === '' || ! preg_match( '/\bclass\s*=\s*(["\'])(.*?)\1/s', $wrapper_attrs, $m ) ) return $wrapper_attrs;

	$q       = $m[1];
	$ordered = tbkkt_block_markup_order_root_classes_string( (string) $m[2], $block_slug );

	return (string) preg_replace( '/\bclass\s*=\s*(["\']).*?\1/s', 'class=' . $q . $ordered . $q, $wrapper_attrs, 1 );
}


/**
 * Merge CSS class tokens into the first opening tag of block HTML output
 */
function tbkkt_block_markup_merge_classes( string $block_content, array $classes ): string {
	$classes = array_values(
		array_filter(
			array_map( 'strval', $classes ),
			static function ( string $c ): bool {
				return $c !== '';
			}
		)
	);
	if ( empty( $classes ) ) return $block_content;

	$classes_str = implode( ' ', $classes );
	if ( preg_match( '/\bclass=(["\'])([^"\']*)\1/', $block_content, $matches ) ) :
		$quote           = $matches[1];
		$existing        = trim( (string) $matches[2] );
		$existing_tokens = preg_split( '/\s+/', $existing, -1, PREG_SPLIT_NO_EMPTY );
		$new_tokens      = preg_split( '/\s+/', $classes_str, -1, PREG_SPLIT_NO_EMPTY );
		$merged          = array_unique( array_values( array_merge( $existing_tokens, $new_tokens ) ) );
		$new             = trim( implode( ' ', $merged ) );

		return (string) preg_replace(
			'/\bclass=(["\'])([^"\']*)\1/',
			'class=' . $quote . $new . $quote,
			$block_content,
			1
		);
	endif;

	$fallback_class = esc_attr( $classes_str );
	if ( preg_match( '/<p(\s)/', $block_content ) ) :
		return (string) preg_replace(
			'/<p(\s)/',
			'<p$1 class="' . $fallback_class . '" ',
			$block_content,
			1
		);
	endif;
	if ( preg_match( '/<p>/', $block_content ) ) :
		return (string) preg_replace(
			'/<p>/',
			'<p class="' . $fallback_class . '">',
			$block_content,
			1
		);
	endif;
	if ( preg_match( '/<h([1-6])(\s)/', $block_content ) ) :
		return (string) preg_replace(
			'/<h([1-6])(\s)/',
			'<h$1$2 class="' . $fallback_class . '" ',
			$block_content,
			1
		);
	endif;
	if ( preg_match( '/<h([1-6])>/', $block_content ) ) :
		return (string) preg_replace(
			'/<h([1-6])>/',
			'<h$1 class="' . $fallback_class . '">',
			$block_content,
			1
		);
	endif;

	return $block_content;
}


/**
 * Merge generic attributes (class/style/data-*) into first opening tag (class first, then remaining attrs)
 */
function tbkkt_block_markup_merge_attributes( string $block_content, array $attrs ): string {
	$attrs = array_filter(
		$attrs,
		static function ( $value ): bool {
			return $value !== null && (string) $value !== '';
		}
	);
	if ( empty( $attrs ) ) return $block_content;

	$class_attr = isset( $attrs['class'] )
		? (string) $attrs['class']
		: '';
	unset( $attrs['class'] );
	if ( $class_attr !== '' ) :
		$block_content = tbkkt_block_markup_merge_classes( $block_content, preg_split( '/\s+/', $class_attr, -1, PREG_SPLIT_NO_EMPTY ) ?: array() );
	endif;
	if ( empty( $attrs ) ) return $block_content;

	if ( class_exists( 'WP_HTML_Tag_Processor' ) ) :
		$processor = new WP_HTML_Tag_Processor( $block_content );
		if ( $processor->next_tag() ) :
			foreach ( $attrs as $name => $value ) :
				$attr_name = trim( (string) $name );
				if ( $attr_name === '' ) continue;

				$attr_value = (string) $value;
				if ( $attr_name === 'style' ) :
					$existing_style = (string) $processor->get_attribute( 'style' );
					$merged_style   = tbkkt_block_markup_merge_inline_style_strings( $existing_style, $attr_value );
					$processor->set_attribute( 'style', $merged_style );
					continue;
				endif;

				$processor->set_attribute( $attr_name, $attr_value );
			endforeach;

			return $processor->get_updated_html();
		endif;
	endif;

	$pairs = array();
	foreach ( $attrs as $name => $value ) :
		$attr_name = trim( (string) $name );
		if ( $attr_name === '' ) continue;

		$pairs[] = $attr_name . '="' . esc_attr( (string) $value ) . '"';
	endforeach;

	if ( empty( $pairs ) ) return $block_content;
	$insert = ' ' . implode( ' ', $pairs );

	return (string) preg_replace( '/<([a-z][^>\s]*)([^>]*)>/i', '<$1$2' . $insert . '>', $block_content, 1 );
}
