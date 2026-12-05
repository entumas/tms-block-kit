<?php
/**
 * Post types -> Overlay -> Render in front
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


add_action( 'wp_head', 'tbkkt_overlay_render_in_head', 999 );
add_action( 'wp_footer', 'tbkkt_overlay_render_in_footer', 999 );


/**
 * Overlay IDs referenced on the page that use header placement
 */
function tbkkt_overlay_get_referenced_ids_by_placement( string $placement ): array {
	if ( ! function_exists( 'tbkkt_overlay_detection_get_referenced_ids' ) ) return array();

	$placement = in_array( $placement, array( 'header', 'footer' ), true )
		? $placement
		: 'footer';

	$overlay_ids = tbkkt_overlay_detection_get_referenced_ids();
	if ( empty( $overlay_ids ) ) return array();

	$matched = array();
	foreach ( $overlay_ids as $overlay_id ) :
		$overlay_id = (int) $overlay_id;
		if ( $overlay_id <= 0 ) continue;

		$stored = function_exists( 'tbkkt_overlay_meta_get_placement' )
			? tbkkt_overlay_meta_get_placement( $overlay_id )
			: 'footer';

		if ( $stored === $placement ) :
			$matched[] = $overlay_id;
		endif;
	endforeach;

	return $matched;
}


function tbkkt_overlay_render_in_head(): void {
	$overlay_ids = tbkkt_overlay_get_referenced_ids_by_placement( 'header' );
	if ( empty( $overlay_ids ) ) return;

	foreach ( $overlay_ids as $overlay_id ) :
		tbkkt_overlay_render_single( $overlay_id );
	endforeach;
}


function tbkkt_overlay_render_in_footer(): void {
	$overlay_ids = tbkkt_overlay_get_referenced_ids_by_placement( 'footer' );
	if ( empty( $overlay_ids ) ) return;

	foreach ( $overlay_ids as $overlay_id ) :
		tbkkt_overlay_render_single( $overlay_id );
	endforeach;
}


/**
 * Render a single overlay: shell is the root markup (no extra wrapper with empty id)
 */
function tbkkt_overlay_render_single( int $overlay_id ): void {
	if ( $overlay_id <= 0 ) return;

	$overlay_post = get_post( $overlay_id );
	if ( ! $overlay_post || $overlay_post->post_type !== TBKKT_OVERLAY_POST_TYPE ) return;
	if ( $overlay_post->post_status !== 'publish' ) return;

	$content = $overlay_post->post_content;
	if ( '' === trim( $content ) ) return;

	tbkkt_overlay_set_rendering_post_id( $overlay_id );
	add_filter( 'render_block_context', 'tbkkt_overlay_filter_render_block_context', 10, 3 );

	// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- block HTML from do_blocks
	echo do_blocks( $content );

	remove_filter( 'render_block_context', 'tbkkt_overlay_filter_render_block_context', 10 );
	tbkkt_overlay_set_rendering_post_id( 0 );
}


/**
 * Pass overlay post ID into block context while rendering footer markup
 */
function tbkkt_overlay_filter_render_block_context( array $context, array $parsed_block, ?WP_Block $parent_block = null ): array {
	$overlay_id = tbkkt_overlay_get_rendering_post_id();
	if ( $overlay_id <= 0 ) return $context;

	$context['postId'] = $overlay_id;

	return $context;
}
