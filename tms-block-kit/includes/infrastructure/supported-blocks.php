<?php
/**
 * Includes -> Infrastructure -> Supported blocks
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


/**
 * Feature keys used with tbkkt_supported_blocks_get_list()
 */
define( 'TBKKT_FEATURE_SCROLL_ANIMATION', 'scroll_animation' );
define( 'TBKKT_FEATURE_POSITION', 'position' );
define( 'TBKKT_FEATURE_RESPONSIVE_FONT_SIZE', 'responsive_font_size' );
define( 'TBKKT_FEATURE_RESPONSIVE_MARGIN', 'responsive_margin' );
define( 'TBKKT_FEATURE_RESPONSIVE_PADDING', 'responsive_padding' );
define( 'TBKKT_FEATURE_RESPONSIVE_VISIBILITY', 'responsive_visibility' );


/**
 * Named lists of core block names (high level taxonomy)
 */
function tbkkt_supported_blocks_groups(): array {
	return array(
		'library' => array(
			'tbkkt/container',
			'tbkkt/icon',
			'tbkkt/overlay-toggle',
		),
		'text' => array(
			'core/paragraph',
			'core/heading',
			'core/list',
			'core/list-item',
			'core/quote',
			'core/pullquote',
			'core/code',
			'core/preformatted',
			'core/verse',
			'core/table',
			'core/details',
		),
		'media' => array(
			'core/image',
			'core/gallery',
			'core/audio',
			'core/video',
			'core/file',
			'core/cover',
		),
		'layout' => array(
			'core/group',
			'core/columns',
			'core/column',
			'core/row',
			'core/stack',
			'core/grid',
			'core/spacer',
			'core/separator',
		),
		'elements' => array(
			'core/button',
			'core/buttons',
			'core/social-links',
			'core/social-link',
			'core/navigation',
			'core/navigation-link',
			'core/navigation-submenu',
			'core/page-list',
			'core/search',
			'core/loginout',
		),
		'widgets' => array(),
		'theme'   => array(),
	);
}


/**
 * Feature definitions: referenced groups + extra block names
 */
function tbkkt_supported_blocks_feature_configs(): array {
	return array(
		TBKKT_FEATURE_RESPONSIVE_FONT_SIZE => array(
			'groups' => array( 'text' ),
			'blocks' => array(
				'tbkkt/container',
				'core/button',
				'core/buttons',
				'core/navigation',
				'core/navigation-link',
				'core/navigation-submenu',
				'tepll/html-sitemap',
				'tepll/pll-language-switcher',
			),
		),
		TBKKT_FEATURE_RESPONSIVE_MARGIN => array(
			'groups' => array( 'library', 'text' ),
			'blocks' => array(
				'tbkkt/overlay-panel',
				'tepll/html-sitemap',
				'tepll/pll-language-switcher',
				'tepll/pll-menu-by-language',
			),
		),
		TBKKT_FEATURE_RESPONSIVE_PADDING => array(
			'groups' => array( 'library', 'text' ),
			'blocks' => array(
				'tbkkt/overlay-panel',
				'tepll/html-sitemap',
				'tepll/pll-language-switcher',
				'tepll/pll-menu-by-language',
			),
		),
		TBKKT_FEATURE_SCROLL_ANIMATION => array(
			'groups' => array( 'library', 'text' ),
			'blocks' => array(
				'tepll/html-sitemap',
				'tepll/pll-language-switcher',
				'tepll/pll-menu-by-language',
			),
		),
		TBKKT_FEATURE_RESPONSIVE_VISIBILITY => array(
			'groups' => array( 'library', 'text' ),
			'blocks' => array(
				'tbkkt/overlay-panel',
				'tepll/html-sitemap',
				'tepll/pll-language-switcher',
				'tepll/pll-menu-by-language',
			),
		),
		TBKKT_FEATURE_POSITION => array(
			'groups' => array( 'library', 'text' ),
			'blocks' => array(
				'tbkkt/overlay-panel',
				'tbkkt/overlay-toggle',
				'tepll/pll-language-switcher',
				'tepll/pll-menu-by-language',
			),
		),
	);
}


/**
 * Resolve block names for a feature (groups expanded + manual blocks, unique, sorted)
 */
function tbkkt_supported_blocks_get_list( string $feature_key ): array {
	$features = tbkkt_supported_blocks_feature_configs();
	if ( ! isset( $features[ $feature_key ] ) ) return array();

	$config = $features[ $feature_key ];
	$group_keys = isset( $config['groups'] ) && is_array( $config['groups'] )
		? $config['groups']
		: array();
	$extra = isset( $config['blocks'] ) && is_array( $config['blocks'] )
		? $config['blocks']
		: array();
	$groups = tbkkt_supported_blocks_groups();
	$seen = array();

	foreach ( $group_keys as $group_key ) :
		if ( ! is_string( $group_key ) || ! isset( $groups[ $group_key ] ) ) continue;

		foreach ( $groups[ $group_key ] as $block_name ) :
			if ( ! is_string( $block_name ) ) continue;

			$name = trim( $block_name );
			if ( $name === '' ) continue;

			$seen[ $name ] = true;
		endforeach;
	endforeach;

	foreach ( $extra as $block_name ) :
		if ( ! is_string( $block_name ) ) continue;

		$name = trim( $block_name );
		if ( $name === '' ) continue;

		$seen[ $name ] = true;
	endforeach;

	$out = array_keys( $seen );
	sort( $out, SORT_STRING );

	return $out;
}


/**
 * Whether a block name is included for a given feature key (TBKKT_FEATURE_* or config key)
 */
function tbkkt_supported_blocks_has_feature( string $block_name, string $feature_key ): bool {
	return in_array( $block_name, tbkkt_supported_blocks_get_list( $feature_key ), true );
}


/**
 * Block names that receive responsive spacing (margin/padding) block attributes when enabled
 */
function tbkkt_supported_blocks_for_responsive_spacing_attributes(): array {
	$seen = array();

	foreach ( tbkkt_supported_blocks_get_list( TBKKT_FEATURE_RESPONSIVE_MARGIN ) as $name ) :
		$seen[ $name ] = true;
	endforeach;
	foreach ( tbkkt_supported_blocks_get_list( TBKKT_FEATURE_RESPONSIVE_PADDING ) as $name ) :
		$seen[ $name ] = true;
	endforeach;

	$out = array_keys( $seen );
	sort( $out, SORT_STRING );

	return $out;
}
