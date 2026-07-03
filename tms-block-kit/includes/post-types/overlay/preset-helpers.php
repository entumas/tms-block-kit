<?php
/**
 * Post types -> Overlay -> Preset helpers
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;

if ( ! defined( 'TBKKT_OVERLAY_PRESET_ATTR_UNSET' ) ) :
	define( 'TBKKT_OVERLAY_PRESET_ATTR_UNSET', '__tbkkt_unset__' );
endif;


/**
 * Build a CSS length for block attrs that store a single string (size, minHeight, blockCustomMaxWidth)
 */
function tbkkt_overlay_preset_format_css_length( $length ): string {
	if ( is_string( $length ) && $length !== '' ) return $length;
	if ( ! is_array( $length ) ) return '';

	$value = isset( $length['value'] )
		? $length['value']
		: null;
	$unit  = isset( $length['unit'] )
		? (string) $length['unit']
		: '';
	if ( ! is_numeric( $value ) ) return '';

	$unit = in_array( $unit, array( 'px', '%', 'em', 'rem', 'vw', 'vh' ), true ) ? $unit : 'px';

	return (string) (int) $value . $unit;
}


/**
 * Config overlay opacity (0–100 percent or 0–1) to block attribute (0–1)
 */
function tbkkt_overlay_preset_overlay_opacity_to_attr( $opacity_raw ): ?float {
	if ( is_array( $opacity_raw ) ) :
		if ( ! isset( $opacity_raw['value'] ) || ! is_numeric( $opacity_raw['value'] ) ) :
			return null;
		endif;
		$opacity_raw = $opacity_raw['value'];
	endif;
	if ( ! is_numeric( $opacity_raw ) ) return null;

	$value = (float) $opacity_raw;
	if ( $value > 1.0 ) :
		$value = $value / 100.0;
	endif;

	return max( 0.0, min( 1.0, $value ) );
}


/**
 * Shell background preset keys to block attributes
 */
function tbkkt_overlay_preset_shell_background_to_attrs( array $background ): array {
	$attrs = array();

	if ( ! empty( $background['overlay_color_slug'] ) ) :
		$attrs['backgroundOverlayColorSlug'] = (string) $background['overlay_color_slug'];
	endif;

	if ( isset( $background['overlay_opacity'] ) ) :
		$opacity = tbkkt_overlay_preset_overlay_opacity_to_attr( $background['overlay_opacity'] );
		if ( null !== $opacity ) :
			$attrs['backgroundOverlayOpacity'] = $opacity;
		endif;
	endif;

	return $attrs;
}


/**
 * Map overlay animation phase config to block attribute keys
 */
function tbkkt_overlay_preset_animation_phase_to_attrs( array $phase, string $phase_name ): array {
	if ( ! in_array( $phase_name, array( 'Open', 'Close' ), true ) ) return array();

	$prefix = 'tbkktAnimationOverlay' . $phase_name;
	$attrs  = array();

	if ( isset( $phase['type'] ) && is_string( $phase['type'] ) && $phase['type'] !== '' ) :
		$attrs[ $prefix . 'Type' ] = $phase['type'];
	endif;

	if ( isset( $phase['direction'] ) && is_string( $phase['direction'] ) ) :
		$attrs[ $prefix . 'Direction' ] = $phase['direction'];
	endif;

	if ( isset( $phase['distance'] ) && is_numeric( $phase['distance'] ) ) :
		$attrs[ $prefix . 'Distance' ] = (int) $phase['distance'];
	endif;

	if ( isset( $phase['distance_unit'] ) && is_string( $phase['distance_unit'] ) ) :
		$attrs[ $prefix . 'DistanceUnit' ] = $phase['distance_unit'];
	endif;

	if ( isset( $phase['duration'] ) && is_numeric( $phase['duration'] ) ) :
		$attrs[ $prefix . 'Duration' ] = (int) $phase['duration'];
	endif;

	if ( isset( $phase['delay'] ) && is_numeric( $phase['delay'] ) ) :
		$attrs[ $prefix . 'Delay' ] = (int) $phase['delay'];
	endif;

	if ( isset( $phase['easing'] ) && is_string( $phase['easing'] ) && $phase['easing'] !== '' ) :
		$attrs[ $prefix . 'Easing' ] = $phase['easing'];
	endif;

	if ( isset( $phase['flip_reverse'] ) ) :
		$attrs[ $prefix . 'FlipReverse' ] = (bool) $phase['flip_reverse'];
	endif;

	return $attrs;
}


/**
 * Map position preset config to tbkktPosition* block attributes (desktop)
 */
function tbkkt_overlay_preset_position_to_attrs( array $position ): array {
	if ( empty( $position ) ) return array();

	$attrs = array();

	if ( isset( $position['position'] ) && is_string( $position['position'] ) && $position['position'] !== '' ) :
		$attrs['tbkktPosition'] = $position['position'];
	endif;

	if ( isset( $position['z_index'] ) && is_numeric( $position['z_index'] ) ) :
		$attrs['tbkktZIndex'] = (int) $position['z_index'];
	endif;

	$insets = array(
		'top'    => array( 'tbkktOffsetTop', 'tbkktOffsetTopUnit' ),
		'right'  => array( 'tbkktOffsetRight', 'tbkktOffsetRightUnit' ),
		'bottom' => array( 'tbkktOffsetBottom', 'tbkktOffsetBottomUnit' ),
		'left'   => array( 'tbkktOffsetLeft', 'tbkktOffsetLeftUnit' ),
	);

	foreach ( $insets as $side => $keys ) :
		if ( ! array_key_exists( $side, $position ) ) :
			continue;
		endif;

		$inset_raw = $position[ $side ];
		if ( $inset_raw === null || $inset_raw === false || ( is_array( $inset_raw ) && ! empty( $inset_raw['clear'] ) ) ) :
			$attrs[ $keys[0] ] = TBKKT_OVERLAY_PRESET_ATTR_UNSET;
			$attrs[ $keys[1] ] = 'px';
			continue;
		endif;

		if ( ! is_array( $inset_raw ) ) :
			continue;
		endif;

		$inset = $inset_raw;
		if ( isset( $inset['value'] ) && is_numeric( $inset['value'] ) ) :
			$attrs[ $keys[0] ] = (int) $inset['value'];
		endif;
		if ( isset( $inset['unit'] ) && is_string( $inset['unit'] ) && $inset['unit'] !== '' ) :
			$attrs[ $keys[1] ] = $inset['unit'];
		endif;
	endforeach;

	return $attrs;
}


/**
 * Layout preset config to layout block attributes
 */
function tbkkt_overlay_preset_layout_to_attrs( array $layout ): array {
	if ( empty( $layout ) ) return array();

	$attrs = array();
	$key_map = array(
		'layout_mode'           => 'layoutMode',
		'flex_direction'        => 'flexDirection',
		'flex_direction_tablet' => 'flexDirectionTablet',
		'flex_direction_mobile' => 'flexDirectionMobile',
		'flex_wrap'             => 'flexWrap',
		'flex_wrap_tablet'      => 'flexWrapTablet',
		'flex_wrap_mobile'      => 'flexWrapMobile',
		'flex_justify'          => 'flexJustify',
		'flex_justify_tablet'   => 'flexJustifyTablet',
		'flex_justify_mobile'   => 'flexJustifyMobile',
		'flex_align'            => 'flexAlign',
		'flex_align_tablet'     => 'flexAlignTablet',
		'flex_align_mobile'     => 'flexAlignMobile',
		'children_width_mode'   => 'childrenWidthMode',
		'children_width_mode_tablet' => 'childrenWidthModeTablet',
		'children_width_mode_mobile' => 'childrenWidthModeMobile',
	);

	foreach ( $key_map as $config_key => $attr_key ) :
		if ( ! isset( $layout[ $config_key ] ) ) continue;
		$value = $layout[ $config_key ];
		if ( ! is_string( $value ) && ! is_numeric( $value ) ) continue;
		$attrs[ $attr_key ] = (string) $value;
	endforeach;

	return $attrs;
}


/**
 * Panel container preset keys to block attributes
 */
function tbkkt_overlay_preset_panel_container_to_attrs( array $container ): array {
	if ( empty( $container ) ) return array();

	$attrs = array();

	if ( isset( $container['block_width_mode'] ) && is_string( $container['block_width_mode'] ) ) :
		$attrs['blockWidthMode'] = $container['block_width_mode'];
	endif;

	if ( ! empty( $container['block_custom_max_width'] ) ) :
		$max_width = tbkkt_overlay_preset_format_css_length( $container['block_custom_max_width'] );
		if ( $max_width !== '' ) :
			$attrs['blockCustomMaxWidth'] = $max_width;
		endif;
	endif;

	if ( isset( $container['content_width_mode'] ) && is_string( $container['content_width_mode'] ) ) :
		$attrs['contentWidthMode'] = $container['content_width_mode'];
	endif;

	if ( ! empty( $container['content_custom_max_width'] ) ) :
		$content_width = tbkkt_overlay_preset_format_css_length( $container['content_custom_max_width'] );
		if ( $content_width !== '' ) :
			$attrs['contentCustomMaxWidth'] = $content_width;
		endif;
	endif;

	$tag_name = '';
	if ( isset( $container['tag_name'] ) && is_string( $container['tag_name'] ) ) :
		$tag_name = $container['tag_name'];
	elseif ( isset( $container['html_tag'] ) && is_string( $container['html_tag'] ) ) :
		$tag_name = $container['html_tag'];
	endif;
	if ( $tag_name !== '' ) :
		$tag_name = strtolower( trim( $tag_name ) );
		$allowed_tags = array( 'div', 'section', 'article', 'header', 'footer', 'aside', 'nav', 'main' );
		if ( in_array( $tag_name, $allowed_tags, true ) ) :
			$attrs['tagName'] = $tag_name;
		endif;
	endif;

	return $attrs;
}


/**
 * Accessibility preset keys to block attributes
 */
function tbkkt_overlay_preset_accessibility_to_attrs( array $accessibility ): array {
	if ( empty( $accessibility ) ) return array();

	$attrs = array();

	if ( isset( $accessibility['role'] ) && is_string( $accessibility['role'] ) ) :
		$attrs['accessibilityRole'] = trim( $accessibility['role'] );
	endif;

	$name_source = '';
	if ( isset( $accessibility['name_source'] ) && is_string( $accessibility['name_source'] ) ) :
		$name_source = $accessibility['name_source'];
	endif;
	$allowed_name_sources = array( 'auto', 'custom', 'labelledby' );
	if ( $name_source !== '' && in_array( $name_source, $allowed_name_sources, true ) ) :
		$attrs['accessibilityNameSource'] = $name_source;
	endif;

	if ( isset( $accessibility['label'] ) && is_string( $accessibility['label'] ) ) :
		$attrs['accessibilityLabel'] = $accessibility['label'];
	endif;

	if ( array_key_exists( 'labelled_by', $accessibility ) && is_string( $accessibility['labelled_by'] ) ) :
		$attrs['accessibilityLabelledBy'] = $accessibility['labelled_by'];
	endif;

	if ( isset( $accessibility['aria_modal'] ) ) :
		$attrs['accessibilityAriaModal'] = (bool) $accessibility['aria_modal'];
	endif;

	return $attrs;
}


/**
 * Toggle accessibility preset keys to block attributes
 */
function tbkkt_overlay_preset_toggle_accessibility_to_attrs( array $accessibility ): array {
	if ( empty( $accessibility ) ) return array();

	$attrs = array();

	if ( isset( $accessibility['is_decorative'] ) ) :
		$attrs['isDecorative'] = (bool) $accessibility['is_decorative'];
	endif;

	if ( isset( $accessibility['icon_label'] ) && is_string( $accessibility['icon_label'] ) ) :
		$attrs['iconLabel'] = $accessibility['icon_label'];
	endif;

	return $attrs;
}


/**
 * Registered block attribute defaults from block.json
 */
function tbkkt_overlay_get_block_default_attrs( string $block_name ): array {
	$registry = WP_Block_Type_Registry::get_instance();
	$block_type = $registry->get_registered( $block_name );
	if ( ! $block_type || empty( $block_type->attributes ) || ! is_array( $block_type->attributes ) ) :
		return array();
	endif;

	$defaults = array();
	foreach ( $block_type->attributes as $attr_key => $attr_def ) :
		if ( ! is_array( $attr_def ) || ! array_key_exists( 'default', $attr_def ) ) :
			continue;
		endif;
		$defaults[ $attr_key ] = $attr_def['default'];
	endforeach;

	return $defaults;
}


/**
 * Shell block attributes from shell preset config section
 */
function tbkkt_overlay_preset_shell_config_to_attrs( array $shell_config ): array {
	if ( empty( $shell_config ) ) :
		return tbkkt_overlay_get_block_default_attrs( 'tbkkt/overlay-shell' );
	endif;

	$attrs = array();

	if ( ! empty( $shell_config['background'] ) && is_array( $shell_config['background'] ) ) :
		$attrs = array_merge( $attrs, tbkkt_overlay_preset_shell_background_to_attrs( $shell_config['background'] ) );
	endif;

	if ( ! empty( $shell_config['animation']['open'] ) && is_array( $shell_config['animation']['open'] ) ) :
		$attrs = array_merge( $attrs, tbkkt_overlay_preset_animation_phase_to_attrs( $shell_config['animation']['open'], 'Open' ) );
	endif;

	if ( ! empty( $shell_config['animation']['close'] ) && is_array( $shell_config['animation']['close'] ) ) :
		$attrs = array_merge( $attrs, tbkkt_overlay_preset_animation_phase_to_attrs( $shell_config['animation']['close'], 'Close' ) );
	endif;

	if ( ! empty( $shell_config['layout'] ) && is_array( $shell_config['layout'] ) ) :
		$attrs = array_merge( $attrs, tbkkt_overlay_preset_layout_to_attrs( $shell_config['layout'] ) );
	endif;

	return $attrs;
}


/**
 * Shell block attributes from global shell config
 */
function tbkkt_overlay_get_shell_block_attrs(): array {
	return tbkkt_overlay_preset_shell_config_to_attrs( tbkkt_overlay_get_shell_config() );
}


/**
 * Panel block attributes from panel preset config section
 */
function tbkkt_overlay_preset_panel_config_to_attrs( array $preset ): array {
	if ( empty( $preset ) ) :
		return tbkkt_overlay_get_block_default_attrs( 'tbkkt/overlay-panel' );
	endif;

	$attrs = array();

	if ( ! empty( $preset['container'] ) && is_array( $preset['container'] ) ) :
		$attrs = array_merge( $attrs, tbkkt_overlay_preset_panel_container_to_attrs( $preset['container'] ) );
	endif;

	if ( ! empty( $preset['layout'] ) && is_array( $preset['layout'] ) ) :
		$attrs = array_merge( $attrs, tbkkt_overlay_preset_layout_to_attrs( $preset['layout'] ) );
	endif;

	if ( ! empty( $preset['accessibility'] ) && is_array( $preset['accessibility'] ) ) :
		$attrs = array_merge( $attrs, tbkkt_overlay_preset_accessibility_to_attrs( $preset['accessibility'] ) );
	endif;

	if ( ! empty( $preset['dimensions'] ) && is_array( $preset['dimensions'] ) ) :
		$dimensions = $preset['dimensions'];
		if ( ! empty( $dimensions['min_height'] ) ) :
			$min_height = tbkkt_overlay_preset_format_css_length( $dimensions['min_height'] );
			if ( $min_height !== '' ) :
				$attrs['minHeight'] = $min_height;
			endif;
		endif;
	endif;

	if ( ! empty( $preset['position'] ) && is_array( $preset['position'] ) ) :
		$attrs = array_merge( $attrs, tbkkt_overlay_preset_position_to_attrs( $preset['position'] ) );
	endif;

	if ( ! empty( $preset['animation']['open'] ) && is_array( $preset['animation']['open'] ) ) :
		$attrs = array_merge( $attrs, tbkkt_overlay_preset_animation_phase_to_attrs( $preset['animation']['open'], 'Open' ) );
	endif;

	if ( ! empty( $preset['animation']['close'] ) && is_array( $preset['animation']['close'] ) ) :
		$attrs = array_merge( $attrs, tbkkt_overlay_preset_animation_phase_to_attrs( $preset['animation']['close'], 'Close' ) );
	endif;

	return $attrs;
}


/**
 * Panel block attributes for a document preset key (modal | offcanvas | floating | none)
 */
function tbkkt_overlay_get_panel_block_attrs( string $preset = 'modal' ): array {
	$presets_config = tbkkt_overlay_get_presets_config();
	$preset         = sanitize_key( $preset );

	if ( $preset === 'none' || ! isset( $presets_config[ $preset ]['panel'] ) ) :
		return tbkkt_overlay_get_block_default_attrs( 'tbkkt/overlay-panel' );
	endif;

	return tbkkt_overlay_preset_panel_config_to_attrs( $presets_config[ $preset ]['panel'] );
}


/**
 * Toggle block attributes from toggle preset config section
 */
function tbkkt_overlay_preset_toggle_config_to_attrs( array $preset ): array {
	if ( empty( $preset ) ) :
		return tbkkt_overlay_get_block_default_attrs( 'tbkkt/overlay-toggle' );
	endif;
	$attrs = array();
	if ( ! empty( $preset['toggle']['mode'] ) || ! empty( $preset['icon'] ) || ! empty( $preset['position'] ) || ! empty( $preset['accessibility'] ) ) :
		$attrs['tbkktOverlayTogglePresetRole'] = 'layout';
	endif;

	if ( ! empty( $preset['toggle'] ) && is_array( $preset['toggle'] ) ) :
		$toggle = $preset['toggle'];
		if ( ! empty( $toggle['mode'] ) ) :
			$attrs['tbkktAnimationOverlayToggleMode'] = (string) $toggle['mode'];
		endif;
		if ( array_key_exists( 'target_post_id', $toggle ) ) :
			$target_post_id = $toggle['target_post_id'];
			if ( $target_post_id === 'current' || $target_post_id === 'current_post' ) :
				// Resolved in editor and on render from the overlay CPT post context
			elseif ( is_numeric( $target_post_id ) ) :
				$attrs['tbkktAnimationOverlayTogglePostId'] = (int) $target_post_id;
			endif;
		endif;
	endif;

	if ( ! empty( $preset['icon'] ) && is_array( $preset['icon'] ) ) :
		$icon = $preset['icon'];
		if ( ! empty( $icon['slug'] ) ) :
			$attrs['iconSlug'] = (string) $icon['slug'];
			$attrs['imageId']  = 0;
			$attrs['iconSourceType'] = 'icon';
		endif;
	endif;

	if ( ! empty( $preset['appearance'] ) && is_array( $preset['appearance'] ) ) :
		if ( ! empty( $preset['appearance']['size'] ) ) :
			$size = tbkkt_overlay_preset_format_css_length( $preset['appearance']['size'] );
			if ( $size !== '' ) :
				$attrs['size'] = $size;
			endif;
		endif;
	endif;

	if ( ! empty( $preset['position'] ) && is_array( $preset['position'] ) ) :
		$attrs = array_merge( $attrs, tbkkt_overlay_preset_position_to_attrs( $preset['position'] ) );
	endif;

	if ( ! empty( $preset['accessibility'] ) && is_array( $preset['accessibility'] ) ) :
		$attrs = array_merge( $attrs, tbkkt_overlay_preset_toggle_accessibility_to_attrs( $preset['accessibility'] ) );
	endif;

	return $attrs;
}


/**
 * Toggle block attributes for layout (inside overlay) or public (outside) preset
 */
function tbkkt_overlay_get_toggle_block_attrs( string $preset_key = 'layout' ): array {
	$config = tbkkt_overlay_get_toggle_config();
	$key    = $preset_key === 'public'
		? 'public'
		: 'layout';
	$preset = isset( $config[ $key ] ) && is_array( $config[ $key ] )
		? $config[ $key ]
		: array();

	return tbkkt_overlay_preset_toggle_config_to_attrs( $preset );
}


/**
 * Allowed document preset keys
 */
function tbkkt_overlay_get_preset_keys(): array {
	$cpt_config = tbkkt_overlay_get_cpt_config();
	return isset( $cpt_config['preset']['allowed'] ) && is_array( $cpt_config['preset']['allowed'] )
		? $cpt_config['preset']['allowed']
		: array( 'none', 'modal', 'offcanvas', 'floating' );
}


/**
 * Resolved block attributes for shell, panel and toggle for a document preset
 */
function tbkkt_overlay_get_preset_block_attrs( string $preset ): array {
	$presets_config = tbkkt_overlay_get_presets_config();
	$preset         = sanitize_key( $preset );

	if ( ! isset( $presets_config[ $preset ] ) || ! is_array( $presets_config[ $preset ] ) ) :
		$preset = 'modal';
	endif;

	$definition = $presets_config[ $preset ];

	return array(
		'shell'  => tbkkt_overlay_preset_shell_config_to_attrs(
			isset( $definition['shell'] ) && is_array( $definition['shell'] )
				? $definition['shell']
				: array()
		),
		'panel'  => tbkkt_overlay_preset_panel_config_to_attrs(
			isset( $definition['panel'] ) && is_array( $definition['panel'] )
				? $definition['panel']
				: array()
		),
		'toggle' => tbkkt_overlay_preset_toggle_config_to_attrs(
			isset( $definition['toggle'] ) && is_array( $definition['toggle'] )
				? $definition['toggle']
				: array()
		),
	);
}


/**
 * Editor payload for overlay CPT document settings panel
 */
function tbkkt_overlay_get_document_editor_config(): array {
	$cpt_config = tbkkt_overlay_get_cpt_config();
	$presets    = array();

	foreach ( tbkkt_overlay_get_preset_keys() as $preset_key ) :
		$presets[ $preset_key ] = tbkkt_overlay_get_preset_block_attrs( $preset_key );
	endforeach;

	$i18n_all = function_exists( 'tbkkt_admin_components_get_i18n_strings' )
		? tbkkt_admin_components_get_i18n_strings()
		: array();

	$i18n_keys = array(
		'overlay',
		'layoutPreset',
		'outputLocation',
		'placement',
		'header',
		'footer',
		'none',
		'modal',
		'offcanvas',
		'floating',
		'copy',
		'copied',
		'posttypeOverlayExternalTriggerClasses',
		'posttypeOverlayExternalTriggerClassesHelp',
		'posttypeOverlayExternalTriggerClassesSaveFirst',
		'posttypeOverlayOpenTriggerClass',
		'posttypeOverlayCloseTriggerClass',
	);

	$i18n = array();
	foreach ( $i18n_keys as $key ) :
		if ( isset( $i18n_all[ $key ] ) ) :
			$i18n[ $key ] = $i18n_all[ $key ];
		endif;
	endforeach;

	$triggers = $cpt_config['triggers'];

	return array(
		'presets'  => $presets,
		'metaKeys' => array(
			'placement' => TBKKT_OVERLAY_META_PLACEMENT,
			'preset'    => TBKKT_OVERLAY_META_PRESET,
		),
		'placementAllowed' => $cpt_config['placement']['allowed'],
		'placementDefault' => $cpt_config['placement']['default'],
		'presetDefault'      => $cpt_config['preset']['default'],
		'triggerClassBase'   => $triggers['class_base'],
		'triggerModes'       => $triggers['modes'],
		'i18n'               => $i18n,
	);
}


/**
 * Full locked CPT block template for a new overlay resource
 */
function tbkkt_overlay_get_cpt_block_template( string $preset = 'modal' ): array {
	$preset_attrs = tbkkt_overlay_get_preset_block_attrs( $preset );
	$shell_attrs    = $preset_attrs['shell'];
	$panel_attrs    = $preset_attrs['panel'];
	$toggle_attrs   = $preset_attrs['toggle'];

	return array(
		array(
			'tbkkt/overlay-shell',
			$shell_attrs,
			array(
				array(
					'tbkkt/overlay-panel',
					$panel_attrs,
					array(
						array(
							'tbkkt/overlay-toggle',
							$toggle_attrs,
						),
					),
				),
			),
		),
	);
}


/**
 * Editor-only payload for overlay shell block script
 */
function tbkkt_overlay_get_shell_editor_config(): array {
	return array(
		'shellAttrs' => tbkkt_overlay_get_shell_block_attrs(),
	);
}


/**
 * Editor-only payload for overlay toggle block script
 */
function tbkkt_overlay_get_toggle_editor_config(): array {
	$toggle_config = tbkkt_overlay_get_toggle_config();
	$layout_role   = 'layout';

	return array(
		'layoutPresetRole' => $layout_role,
		'layoutIconSlug'   => isset( $toggle_config['layout']['icon']['slug'] )
			? (string) $toggle_config['layout']['icon']['slug']
			: 'x',
		'layoutAttrs'      => tbkkt_overlay_get_toggle_block_attrs( 'layout' ),
		'publicAttrs'      => tbkkt_overlay_get_toggle_block_attrs( 'public' ),
	);
}
