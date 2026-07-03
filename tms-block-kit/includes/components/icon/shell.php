<?php
/**
 * Includes -> Components -> Icon -> Shell
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


if ( ! function_exists( 'tbkkt_icon_shell_class_names' ) ) :
	function tbkkt_icon_shell_class_names( string $base, bool $has_link ): array {
		$classes = array( $base, 'tbkkt-has-size' );
		if ( $has_link ) :
			$classes[] = 'has-link';
		endif;

		return $classes;
	}
endif;


if ( ! function_exists( 'tbkkt_icon_shell_print_markup' ) ) :
	function tbkkt_icon_shell_print_markup(
		string $inner_html_ready,
		string $wrapper_attributes_fragment,
		string $link_opening_attrs_fragment
	): void {
		if ( $inner_html_ready === '' ) return;

		$has_link = $link_opening_attrs_fragment !== '';
		if ( $has_link ) :
			printf(
				'<div %1$s><a%2$s>%3$s</a></div>',
				$wrapper_attributes_fragment, // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
				$link_opening_attrs_fragment, // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
				$inner_html_ready // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			);
		else :
			printf(
				'<div %1$s>%2$s</div>',
				$wrapper_attributes_fragment, // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
				$inner_html_ready // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			);
		endif;
	}
endif;
