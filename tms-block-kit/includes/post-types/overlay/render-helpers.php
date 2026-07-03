<?php
/**
 * Post types -> Overlay -> Render helpers
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


/**
 * Overlay post ID while rendering referenced overlays in footer (do_blocks scope)
 */
function tbkkt_overlay_set_rendering_post_id( int $overlay_post_id ): void {
	$GLOBALS['tbkkt_overlay_rendering_post_id'] = max( 0, $overlay_post_id );
}


/**
 * @return int Active overlay post ID during footer render, or 0
 */
function tbkkt_overlay_get_rendering_post_id(): int {
	return isset( $GLOBALS['tbkkt_overlay_rendering_post_id'] )
		? (int) $GLOBALS['tbkkt_overlay_rendering_post_id']
		: 0;
}


/**
 * Resolve overlay CPT post ID from block context or current post
 */
function tbkkt_overlay_resolve_post_id( ?WP_Block $block_instance ): int {
	$rendering_id = tbkkt_overlay_get_rendering_post_id();
	if ( $rendering_id > 0 ) return $rendering_id;

	if ( $block_instance instanceof WP_Block && ! empty( $block_instance->context['postId'] ) ) :
		$candidate = (int) $block_instance->context['postId'];
		if ( $candidate > 0 && defined( 'TBKKT_OVERLAY_POST_TYPE' ) && get_post_type( $candidate ) === TBKKT_OVERLAY_POST_TYPE ) :
			return $candidate;
		endif;
	endif;

	$current_id = (int) get_the_ID();
	if ( $current_id > 0 && defined( 'TBKKT_OVERLAY_POST_TYPE' ) && get_post_type( $current_id ) === TBKKT_OVERLAY_POST_TYPE ) :
		return $current_id;
	endif;

	return 0;
}


/**
 * data-tbkkt-animation-id for shell, backdrop and panel layers
 */
function tbkkt_overlay_get_animation_id_data_attrs( int $overlay_post_id ): array {
	if ( $overlay_post_id <= 0 ) return array();

	return array(
		'data-tbkkt-animation-id' => (string) $overlay_post_id,
	);
}


/**
 * Backdrop wrapper classes: overlay backdrop + optional close trigger class
 * When post ID is unknown (preview outside overlay CPT), only tbkkt-overlay-backdrop is emitted
 */
function tbkkt_overlay_get_backdrop_wrapper_class_name( int $overlay_post_id ): string {
	$classes = array( 'tbkkt-overlay-backdrop' );
	if ( $overlay_post_id > 0 ) :
		$trigger_classes = tbkkt_overlay_get_trigger_classes( $overlay_post_id );
		$classes[]       = $trigger_classes['close'];
	endif;

	return implode( ' ', $classes );
}


/**
 * Force layout toggle icon when the block belongs to an overlay CPT resource
 */
function tbkkt_overlay_toggle_apply_layout_icon_attrs( array $attrs, ?WP_Block $block_instance ): array {
	$preset_role = isset( $attrs['tbkktOverlayTogglePresetRole'] )
		? (string) $attrs['tbkktOverlayTogglePresetRole']
		: '';
	if ( $preset_role !== 'layout' ) return $attrs;

	$overlay_post_id = tbkkt_overlay_resolve_post_id( $block_instance );
	if ( $overlay_post_id <= 0 ) return $attrs;

	$toggle_config = tbkkt_overlay_get_toggle_config();
	$layout_icon   = isset( $toggle_config['layout']['icon']['slug'] )
		? (string) $toggle_config['layout']['icon']['slug']
		: 'x';

	$attrs['iconSlug']       = $layout_icon;
	$attrs['imageId']        = 0;
	$attrs['iconSourceType'] = 'icon';

	return $attrs;
}


/**
 * Apply shell backdrop defaults from overlay config when attrs are missing
 */
function tbkkt_overlay_shell_apply_default_background_attrs( array $attrs ): array {
	$shell_config = tbkkt_overlay_get_shell_config();
	$background   = isset( $shell_config['background'] ) && is_array( $shell_config['background'] )
		? $shell_config['background']
		: array();

	$background_type = isset( $attrs['backgroundType'] )
		? sanitize_key( (string) $attrs['backgroundType'] )
		: '';

	if ( $background_type === '' || $background_type === 'none' ) :
		$attrs['backgroundType'] = 'image';
	endif;

	$preset_background = tbkkt_overlay_preset_shell_background_to_attrs( $background );

	if ( empty( $attrs['backgroundOverlayColorSlug'] ) && ! empty( $preset_background['backgroundOverlayColorSlug'] ) ) :
		$attrs['backgroundOverlayColorSlug'] = $preset_background['backgroundOverlayColorSlug'];
	endif;

	if ( ! isset( $attrs['backgroundOverlayOpacity'] ) && isset( $preset_background['backgroundOverlayOpacity'] ) ) :
		$attrs['backgroundOverlayOpacity'] = $preset_background['backgroundOverlayOpacity'];
	endif;

	if ( isset( $attrs['backgroundOverlayOpacity'] ) && is_numeric( $attrs['backgroundOverlayOpacity'] ) ) :
		$opacity_raw = (float) $attrs['backgroundOverlayOpacity'];
		if ( $opacity_raw > 1.0 ) :
			$attrs['backgroundOverlayOpacity'] = max( 0.0, min( 1.0, $opacity_raw / 100.0 ) );
		endif;
	endif;

	return $attrs;
}


/**
 * Render panel inner blocks split: toggle(s) outside inner wrapper, rest inside
 */
function tbkkt_overlay_panel_split_inner_blocks_markup( ?WP_Block $block_instance ): array {
	$parts = array(
		'toggle' => '',
		'inner'  => '',
	);
	if ( ! $block_instance instanceof WP_Block || empty( $block_instance->inner_blocks ) ) return $parts;

	foreach ( $block_instance->inner_blocks as $inner_block ) :
		if ( ! $inner_block instanceof WP_Block ) continue;

		$rendered = $inner_block->render();
		if ( 'tbkkt/overlay-toggle' === $inner_block->name ) :
			$parts['toggle'] .= $rendered;
			continue;
		endif;

		$parts['inner'] .= $rendered;
	endforeach;

	return $parts;
}


/**
 * Split saved inner block markup when WP_Block inner_blocks are unavailable
 */
function tbkkt_overlay_panel_split_saved_content_markup( string $markup ): array {
	$parts = array(
		'toggle' => '',
		'inner'  => '',
	);

	$markup = trim( $markup );
	if ( $markup === '' ) return $parts;

	$parsed_blocks = parse_blocks( $markup );
	if ( empty( $parsed_blocks ) ) :
		$parts['inner'] = $markup;
		return $parts;
	endif;

	foreach ( $parsed_blocks as $parsed_block ) :
		if ( ! is_array( $parsed_block ) ) continue;

		$block_name = isset( $parsed_block['blockName'] )
			? (string) $parsed_block['blockName']
			: '';
		if ( $block_name === '' ) :
			$inner_html = isset( $parsed_block['innerHTML'] )
				? (string) $parsed_block['innerHTML']
				: '';
			if ( $inner_html !== '' ) :
				$parts['inner'] .= $inner_html;
			endif;
			continue;
		endif;

		$rendered = render_block( $parsed_block );
		if ( $block_name === 'tbkkt/overlay-toggle' ) :
			$parts['toggle'] .= $rendered;
			continue;
		endif;

		$parts['inner'] .= $rendered;
	endforeach;

	return $parts;
}


/**
 * Open/close overlay animation data attributes from block attrs
 */
function tbkkt_overlay_build_overlay_phase_data_attrs( array $attrs ): array {
	if ( ! function_exists( 'tbkkt_animation_overlay_get_payload_for_phase' ) ) return array();

	$open  = tbkkt_animation_overlay_get_payload_for_phase( $attrs, 'open' );
	$close = tbkkt_animation_overlay_get_payload_for_phase( $attrs, 'close' );

	return array_merge( $open, $close );
}
