<?php
/**
 * Post types -> Overlay -> Editor allowed blocks
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


add_filter( 'allowed_block_types_all', 'tbkkt_overlay_filter_allowed_block_types', 10, 2 );


/**
 * Filter allowed block types when editing overlay CPT
 * Prevents overlay-shell, overlay-panel, overlay-toggle from inserter
 * These blocks are already present via template and locked
 */
function tbkkt_overlay_filter_allowed_block_types( $allowed_block_types, $block_editor_context ) {
	if ( ! isset( $block_editor_context ) || ! is_object( $block_editor_context ) ) return $allowed_block_types;
	if ( ! isset( $block_editor_context->post ) || ! ( $block_editor_context->post instanceof WP_Post ) ) return $allowed_block_types;

	$post_type = get_post_type( $block_editor_context->post );
	if ( $post_type !== TBKKT_OVERLAY_POST_TYPE ) return $allowed_block_types;

	$blocks_to_exclude = array(
		'tbkkt/overlay-shell',
		'tbkkt/overlay-panel',
		'tbkkt/overlay-toggle',
	);

	if ( is_array( $allowed_block_types ) ) :
		return array_values( array_diff( $allowed_block_types, $blocks_to_exclude ) );
	endif;

	if ( true === $allowed_block_types || ! is_array( $allowed_block_types ) ) :
		$all_block_types = WP_Block_Type_Registry::get_instance()->get_all_registered();
		$allowed_list = array();
		foreach ( $all_block_types as $block_name => $block_type ) :
			if ( ! in_array( $block_name, $blocks_to_exclude, true ) ) :
				$allowed_list[] = $block_name;
			endif;
		endforeach;
		return $allowed_list;
	endif;

	return $allowed_block_types;
}
