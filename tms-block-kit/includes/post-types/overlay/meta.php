<?php
/**
 * Includes -> Post types -> Overlay -> Meta
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


add_action( 'init', 'tbkkt_overlay_register_post_meta', 10 );


function tbkkt_overlay_register_post_meta(): void {
	$cpt_config = tbkkt_overlay_get_cpt_config();

	register_post_meta(
		TBKKT_OVERLAY_POST_TYPE,
		TBKKT_OVERLAY_META_PLACEMENT,
		array(
			'single'            => true,
			'type'              => 'string',
			'default'           => $cpt_config['placement']['default'],
			'show_in_rest'      => true,
			'auth_callback'     => 'tbkkt_overlay_meta_auth_callback',
			'sanitize_callback' => 'tbkkt_overlay_meta_sanitize_placement',
		)
	);

	register_post_meta(
		TBKKT_OVERLAY_POST_TYPE,
		TBKKT_OVERLAY_META_PRESET,
		array(
			'single'            => true,
			'type'              => 'string',
			'default'           => $cpt_config['preset']['default'],
			'show_in_rest'      => true,
			'auth_callback'     => 'tbkkt_overlay_meta_auth_callback',
			'sanitize_callback' => 'tbkkt_overlay_meta_sanitize_preset',
		)
	);
}


function tbkkt_overlay_meta_auth_callback( bool $allowed, string $meta_key, int $post_id ): bool {
	unset( $meta_key, $allowed );

	if ( $post_id > 0 ) :
		return current_user_can( 'edit_post', $post_id );
	endif;

	return current_user_can( 'edit_posts' );
}


function tbkkt_overlay_meta_sanitize_placement( mixed $value ): string {
	$cpt_config = tbkkt_overlay_get_cpt_config();
	$value      = is_string( $value ) ? sanitize_key( $value ) : '';

	if ( ! in_array( $value, $cpt_config['placement']['allowed'], true ) ) :
		return $cpt_config['placement']['default'];
	endif;

	return $value;
}


function tbkkt_overlay_meta_sanitize_preset( mixed $value ): string {
	$cpt_config = tbkkt_overlay_get_cpt_config();
	$value      = is_string( $value ) ? sanitize_key( $value ) : '';

	if ( ! in_array( $value, $cpt_config['preset']['allowed'], true ) ) :
		return $cpt_config['preset']['default'];
	endif;

	return $value;
}


/**
 * Get overlay placement value for a post (read + sanitize)
 */
function tbkkt_overlay_meta_get_placement( int $post_id ): string {
	$raw = tbkkt_storage_post_meta_get( $post_id, TBKKT_OVERLAY_META_PLACEMENT, '' );
	return tbkkt_overlay_meta_sanitize_placement( $raw );
}
