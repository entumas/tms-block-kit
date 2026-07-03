<?php
/**
 * Post types -> Overlay -> Detection
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


/**
 * Resolve a block theme template or template part by slug
 */
function tbkkt_overlay_detection_get_block_template_object( string $slug, string $template_type = 'wp_template' ) {
	if ( ! function_exists( 'get_block_template' ) || '' === trim( $slug ) ) return null;

	$theme      = get_stylesheet();
	$candidates = strpos( $slug, '//' ) !== false
		? array( $slug )
		: array( $theme . '//' . $slug, $slug );

	foreach ( $candidates as $candidate ) :
		$template = get_block_template( $candidate, $template_type );
		if ( is_object( $template ) && ! empty( $template->content ) ) :
			return $template;
		endif;
	endforeach;

	return null;
}


/**
 * Collect overlay IDs from saved block markup (tree + HTML signals)
 */
function tbkkt_overlay_detection_collect_ids_from_content( string $content, array &$visited_template_parts = array() ): array {
	if ( '' === trim( $content ) ) return array();

	$blocks    = parse_blocks( $content );
	$block_ids = tbkkt_overlay_detection_extract_ids_from_blocks( $blocks, $visited_template_parts );
	$html_ids  = tbkkt_overlay_detection_extract_ids_from_html( $content );

	return array_merge( $block_ids, $html_ids );
}


/**
 * Extract overlay IDs from toggle blocks in parsed block tree (incl. FSE template parts)
 */
function tbkkt_overlay_detection_extract_ids_from_blocks( array $blocks, array &$visited_template_parts = array() ): array {
	$ids = array();

	foreach ( $blocks as $block ) :
		$block_name = isset( $block['blockName'] )
			? (string) $block['blockName']
			: '';

		if ( $block_name === 'tbkkt/overlay-toggle' ) :
			if ( isset( $block['attrs']['tbkktAnimationOverlayTogglePostId'] ) ) :
				$candidate = (int) $block['attrs']['tbkktAnimationOverlayTogglePostId'];
				if ( $candidate > 0 ) :
					$ids[] = $candidate;
				endif;
			endif;
		endif;

		if ( $block_name === 'core/template-part' ) :
			$part_slug  = isset( $block['attrs']['slug'] )
				? (string) $block['attrs']['slug']
				: '';
			$part_theme = isset( $block['attrs']['theme'] )
				? (string) $block['attrs']['theme']
				: get_stylesheet();
			if ( $part_slug !== '' ) :
				$part_key = $part_theme . '//' . $part_slug;
				if ( ! isset( $visited_template_parts[ $part_key ] ) ) :
					$visited_template_parts[ $part_key ] = true;
					$template_part = tbkkt_overlay_detection_get_block_template_object( $part_key, 'wp_template_part' );
					if ( is_object( $template_part ) && ! empty( $template_part->content ) ) :
						$part_ids = tbkkt_overlay_detection_collect_ids_from_content(
							(string) $template_part->content,
							$visited_template_parts
						);
						$ids      = array_merge( $ids, $part_ids );
					endif;
				endif;
			endif;
		endif;

		if ( $block_name === 'core/pattern' ) :
			$pattern_slug = isset( $block['attrs']['slug'] )
				? (string) $block['attrs']['slug']
				: '';
			if ( $pattern_slug !== '' && class_exists( 'WP_Block_Patterns_Registry' ) ) :
				$pattern_registry = WP_Block_Patterns_Registry::get_instance();
				$pattern          = $pattern_registry->get_registered( $pattern_slug );
				if ( is_array( $pattern ) && ! empty( $pattern['content'] ) ) :
					$pattern_ids = tbkkt_overlay_detection_collect_ids_from_content(
						(string) $pattern['content'],
						$visited_template_parts
					);
					$ids = array_merge( $ids, $pattern_ids );
				endif;
			endif;
		endif;

		if ( $block_name === 'core/block' && isset( $block['attrs']['ref'] ) ) :
			$ref_id = (int) $block['attrs']['ref'];
			if ( $ref_id > 0 ) :
				$ref_post = get_post( $ref_id );
				if ( $ref_post && $ref_post->post_type === 'wp_block' && ! empty( $ref_post->post_content ) ) :
					$ref_ids = tbkkt_overlay_detection_collect_ids_from_content(
						(string) $ref_post->post_content,
						$visited_template_parts
					);
					$ids = array_merge( $ids, $ref_ids );
				endif;
			endif;
		endif;

		if ( ! empty( $block['innerBlocks'] ) && is_array( $block['innerBlocks'] ) ) :
			$inner_ids = tbkkt_overlay_detection_extract_ids_from_blocks( $block['innerBlocks'], $visited_template_parts );
			$ids       = array_merge( $ids, $inner_ids );
		endif;
	endforeach;

	return $ids;
}


/**
 * Extract overlay IDs from HTML content by scanning for trigger class patterns
 */
function tbkkt_overlay_detection_extract_ids_from_html( string $html ): array {
	$ids = array();
	if ( '' === trim( $html ) ) return $ids;

	$cpt_config    = tbkkt_overlay_get_cpt_config();
	$trigger_base  = preg_quote( $cpt_config['triggers']['class_base'], '/' );
	$open_mode     = preg_quote( $cpt_config['triggers']['modes']['open'], '/' );
	$close_mode    = preg_quote( $cpt_config['triggers']['modes']['close'], '/' );
	$pattern_open  = '/\b' . $trigger_base . '-' . $open_mode . '-(\d+)\b/';
	$pattern_close = '/\b' . $trigger_base . '-' . $close_mode . '-(\d+)\b/';

	if ( preg_match_all( $pattern_open, $html, $matches_open ) ) :
		foreach ( $matches_open[1] as $id_str ) :
			$id = (int) $id_str;
			if ( $id > 0 ) :
				$ids[] = $id;
			endif;
		endforeach;
	endif;

	if ( preg_match_all( $pattern_close, $html, $matches_close ) ) :
		foreach ( $matches_close[1] as $id_str ) :
			$id = (int) $id_str;
			if ( $id > 0 ) :
				$ids[] = $id;
			endif;
		endforeach;
	endif;

	if ( preg_match_all( '/data-tbkkt-animation-overlay-target=["\'](\d+)["\']/', $html, $matches_toggle ) ) :
		foreach ( $matches_toggle[1] as $id_str ) :
			$id = (int) $id_str;
			if ( $id > 0 ) :
				$ids[] = $id;
			endif;
		endforeach;
	endif;

	return $ids;
}


/**
 * Scan header/footer template parts (menu toggles often live in header patterns)
 */
function tbkkt_overlay_detection_scan_template_part_areas( array &$visited_template_parts = array() ): array {
	if ( ! function_exists( 'get_block_templates' ) ) :
		$fallback_slugs = array( 'header', 'footer' );
		$ids            = array();
		foreach ( $fallback_slugs as $slug ) :
			$part_key = get_stylesheet() . '//' . $slug;
			if ( isset( $visited_template_parts[ $part_key ] ) ) continue;

			$visited_template_parts[ $part_key ] = true;
			$template_part = tbkkt_overlay_detection_get_block_template_object( $part_key, 'wp_template_part' );
			if ( ! is_object( $template_part ) || empty( $template_part->content ) ) continue;

			$ids = array_merge(
				$ids,
				tbkkt_overlay_detection_collect_ids_from_content(
					(string) $template_part->content,
					$visited_template_parts
				)
			);
		endforeach;
		return $ids;
	endif;

	$ids   = array();
	$areas = array( 'header', 'footer' );

	foreach ( $areas as $area ) :
		$parts = get_block_templates(
			array(
				'area' => $area,
			),
			'wp_template_part'
		);
		if ( ! is_array( $parts ) ) continue;

		foreach ( $parts as $template_part ) :
			if ( ! is_object( $template_part ) || empty( $template_part->content ) ) :
				continue;
			endif;
			$part_theme = isset( $template_part->theme )
				? (string) $template_part->theme
				: get_stylesheet();
			$part_slug  = isset( $template_part->slug )
				? (string) $template_part->slug
				: '';
			if ( $part_slug === '' ) continue;

			$part_key = $part_theme . '//' . $part_slug;
			if ( isset( $visited_template_parts[ $part_key ] ) ) continue;

			$visited_template_parts[ $part_key ] = true;
			$ids = array_merge(
				$ids,
				tbkkt_overlay_detection_collect_ids_from_content(
					(string) $template_part->content,
					$visited_template_parts
				)
			);
		endforeach;
	endforeach;

	return $ids;
}


/**
 * Scan FSE template and template parts for overlay references
 */
function tbkkt_overlay_detection_scan_fse_template( array &$visited_template_parts = array() ): array {
	if ( ! function_exists( 'wp_is_block_theme' ) || ! wp_is_block_theme() ) return array();

	$slug_candidates = array();

	if ( is_singular() ) :
		$post_type = get_post_type();
		if ( is_string( $post_type ) && $post_type !== '' ) :
			$slug_candidates[] = 'single-' . $post_type;
		endif;
		$slug_candidates[] = 'single';
	endif;

	if ( is_archive() ) :
		$slug_candidates[] = 'archive';
	endif;

	if ( is_front_page() ) :
		$slug_candidates[] = 'front-page';
	endif;

	if ( is_home() ) :
		$slug_candidates[] = 'home';
	endif;

	$page_template = get_page_template_slug();
	if ( is_string( $page_template ) && $page_template !== '' ) :
		$slug_candidates[] = basename( $page_template, '.php' );
	endif;

	$slug_candidates[] = 'index';
	$slug_candidates   = array_values( array_unique( array_filter( $slug_candidates ) ) );

	$template = null;
	foreach ( $slug_candidates as $slug ) :
		$template = tbkkt_overlay_detection_get_block_template_object( $slug, 'wp_template' );
		if ( is_object( $template ) && ! empty( $template->content ) ) :
			break;
		endif;
	endforeach;

	if ( ! is_object( $template ) || empty( $template->content ) ) return array();

	return tbkkt_overlay_detection_collect_ids_from_content(
		(string) $template->content,
		$visited_template_parts
	);
}


/**
 * Scan current post content for overlay references
 */
function tbkkt_overlay_detection_scan_post_content( array &$visited_template_parts = array() ): array {
	$ids = array();
	if ( ! is_singular() ) return $ids;

	$post = get_post();
	if ( ! $post || empty( $post->post_content ) ) return $ids;

	return tbkkt_overlay_detection_collect_ids_from_content(
		(string) $post->post_content,
		$visited_template_parts
	);
}


/**
 * Get all overlay IDs referenced in current request
 */
function tbkkt_overlay_detection_get_referenced_ids(): array {
	static $cached = null;
	if ( null !== $cached ) return $cached;

	$ids                    = array();
	$visited_template_parts = array();

	$fse_ids  = tbkkt_overlay_detection_scan_fse_template( $visited_template_parts );
	$area_ids = tbkkt_overlay_detection_scan_template_part_areas( $visited_template_parts );
	$post_ids = tbkkt_overlay_detection_scan_post_content( $visited_template_parts );

	$ids = array_merge( $ids, $fse_ids, $area_ids, $post_ids );
	$ids = apply_filters( 'tbkkt_overlay_detection_referenced_ids', $ids );
	$ids = array_unique( array_filter( array_map( 'intval', $ids ) ) );

	$valid_ids = array();
	foreach ( $ids as $id ) :
		$overlay_post = get_post( $id );
		if ( $overlay_post && $overlay_post->post_type === TBKKT_OVERLAY_POST_TYPE && $overlay_post->post_status === 'publish' ) :
			$valid_ids[] = $id;
		endif;
	endforeach;

	$cached = $valid_ids;

	return $cached;
}


/**
 * Check if there are any overlays referenced in current request
 */
function tbkkt_overlay_detection_has_overlays_in_use(): bool {
	$ids = tbkkt_overlay_detection_get_referenced_ids();
	return count( $ids ) > 0;
}
