<?php
/**
 * Includes -> Components -> Icon -> Data
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


/**
 * Default vector icon id for tbkkt/icon (must match block.json and shipped SVG assets)
 */
function tbkkt_icon_get_default_slug(): string {
	return 'star-filled';
}


/**
 * Manifest file mtime for editor cache busting (manifest.json fetch)
 */
function tbkkt_icon_get_manifest_mtime(): int {
	$path = TBKKT_PLUGIN_PATH . 'assets/icons/manifest.json';
	return is_readable( $path )
		? (int) filemtime( $path )
		: 0;
}


/**
 * Payload for tbkktIconsEditorData
 */
function tbkkt_icon_get_icons_editor_inline_script_payload(): array {
	$icons_base = trailingslashit( TBKKT_PLUGIN_URL . 'assets/icons' );

	return array(
		'manifestBaseUrl'  => $icons_base,
		'svgBaseUrl'       => $icons_base,
		'iconsManifestVer' => (string) tbkkt_icon_get_manifest_mtime(),
		'defaultIconSlug'  => tbkkt_icon_get_default_slug(),
	);
}


/**
 * Filename-safe slug for vector icon ids (matches generated asset names)
 */
function tbkkt_icon_sanitize_slug( string $slug ): string {
	$slug = strtolower( trim( $slug ) );
	$slug = preg_replace( '/[^a-z0-9\-_.]+/', '', $slug );

	return $slug ?: tbkkt_icon_get_default_slug();
}


/**
 * Default block attribute keys
 */
function tbkkt_icon_get_default_attribute_key_map(): array {
	return array(
		'slug'          => 'iconSlug',
		'image_id'      => 'imageId',
		'source_type'   => 'iconSourceType',
		'is_decorative' => 'isDecorative',
		'icon_label'    => 'iconLabel',
	);
}


function tbkkt_icon_merge_attribute_key_map( ?array $overrides ): array {
	if ( null === $overrides || array() === $overrides ) :
		return tbkkt_icon_get_default_attribute_key_map();
	endif;

	return array_merge( tbkkt_icon_get_default_attribute_key_map(), $overrides );
}


function tbkkt_icon_resolve_slug_and_image_id_from_attributes( array $attributes, ?array $key_map_overrides = null ): array {
	$map       = tbkkt_icon_merge_attribute_key_map( $key_map_overrides );
	$slug_key  = $map['slug'];
	$id_key    = $map['image_id'];
	$slug      = tbkkt_icon_sanitize_slug(
		(string) ( array_key_exists( $slug_key, $attributes )
			? $attributes[ $slug_key ]
			: tbkkt_icon_get_default_slug() )
	);

	$raw_id = isset( $attributes[ $id_key ] )
		? (int) $attributes[ $id_key ]
		: 0;
	if ( $raw_id < 0 ) :
		$raw_id = 0;
	endif;
	$image_id = $raw_id > 0 ? $raw_id : 0;

	return array(
		'slug'     => $slug,
		'image_id' => $image_id,
	);
}


function tbkkt_icon_get_decorative_and_label_from_attributes( array $attributes, ?array $key_map_overrides = null ): array {
	$map        = tbkkt_icon_merge_attribute_key_map( $key_map_overrides );
	$d_key      = $map['is_decorative'];
	$decorative = ! empty( $attributes[ $d_key ] );
	if ( ! array_key_exists( $d_key, $attributes ) ) :
		$decorative = true;
	endif;

	$label_attr = $map['icon_label'];
	$label      = isset( $attributes[ $label_attr ] )
		? (string) $attributes[ $label_attr ]
		: '';

	return array(
		'decorative' => $decorative,
		'label'      => $label,
	);
}
