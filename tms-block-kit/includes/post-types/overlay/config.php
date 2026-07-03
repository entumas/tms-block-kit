<?php
/**
 * Includes -> Post types -> Overlay -> Config
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


/**
 * CPT overlay: post type, meta keys, allowed values and defaults
 */
function tbkkt_overlay_get_cpt_config(): array {
	static $config = null;
	if ( null !== $config ) return $config;

	$config = array(
		'post_type' => 'tms-overlay',
		'meta_keys' => array(
			'placement' => '_tbkkt_overlay_placement',
			'preset'    => '_tbkkt_overlay_preset',
		),
		'preset' => array(
			'allowed' => array( 'none', 'modal', 'offcanvas', 'floating' ),
			'default' => 'modal',
		),
		'placement' => array(
			'allowed' => array( 'header', 'footer' ),
			'default' => 'footer',
		),
		'triggers' => array(
			'class_base' => 'js-tbkkt-overlay',
			'modes'      => array(
				'open'  => 'open',
				'close' => 'close',
			),
		),
	);

	return $config;
}


/**
 * External open/close trigger classes for a given overlay post ID
 */
function tbkkt_overlay_get_trigger_classes( int $post_id ): array {
	$post_id  = max( 0, $post_id );
	$triggers = tbkkt_overlay_get_cpt_config()['triggers'];
	$base     = $triggers['class_base'];
	$modes    = $triggers['modes'];

	return array(
		'open'  => $base . '-' . $modes['open'] . '-' . $post_id,
		'close' => $base . '-' . $modes['close'] . '-' . $post_id,
	);
}


/**
 * Shared shell backdrop + fade animation (all document presets except none)
 */
function tbkkt_overlay_get_shell_config(): array {
	static $config = null;
	if ( null !== $config ) return $config;

	$config = array(
		'animation' => array(
			'open' => array(
				'type'      => 'fade',
				'direction' => 'normal',
				'distance'  => 0,
				'duration'  => 200,
				'delay'     => 0,
				'easing'    => 'ease',
			),
			'close' => array(
				'type'      => 'fade',
				'direction' => 'normal',
				'distance'  => 0,
				'duration'  => 200,
				'delay'     => 400,
				'easing'    => 'ease',
			),
		),
		'background' => array(
			'overlay_opacity' => 75,
		),
	);

	return $config;
}


/**
 * tbkkt/overlay-panel presets (modal | offcanvas | floating)
 */
function tbkkt_overlay_get_panel_config(): array {
	static $config = null;
	if ( null !== $config ) return $config;

	$slide_defaults = array(
		'duration' => 400,
		'easing'   => 'ease',
	);

	$panel_layout_modal = array(
		'layout_mode'    => 'flex',
		'flex_direction' => 'column',
		'flex_wrap'      => 'nowrap',
		'flex_justify'   => 'center',
		'flex_align'     => 'center',
	);

	$panel_layout_drawer = array(
		'layout_mode'    => 'flex',
		'flex_direction' => 'column',
		'flex_wrap'      => 'nowrap',
		'flex_justify'   => 'space-between',
		'flex_align'     => 'stretch',
	);

	$panel_accessibility_modal = array(
		'role'        => 'dialog',
		'name_source' => 'labelledby',
		'labelled_by' => '',
		'aria_modal'  => true,
	);

	$panel_accessibility_drawer = array(
		'role'        => 'dialog',
		'name_source' => 'auto',
		'aria_modal'  => true,
	);

	$config = array(
		'modal' => array(
			'container' => array(
				'block_width_mode'   => 'none',
				'content_width_mode' => 'none',
				'tag_name'           => 'div',
			),
			'layout'         => $panel_layout_modal,
			'accessibility'  => $panel_accessibility_modal,
			'animation' => array(
				'open' => array_merge(
					$slide_defaults,
					array(
						'type'          => 'slide',
						'direction'     => 'bottom',
						'distance'      => 100,
						'distance_unit' => 'vh',
						'delay'         => 200,
					)
				),
				'close' => array_merge(
					$slide_defaults,
					array(
						'type'          => 'slide',
						'direction'     => 'bottom',
						'distance'      => 100,
						'distance_unit' => 'vh',
						'delay'         => 0,
					)
				),
			),
			'position' => array(
				'position' => 'fixed',
				'z_index'  => 1,
				'top'      => array( 'value' => 25, 'unit' => 'vh' ),
				'right'    => array( 'value' => 25, 'unit' => 'vw' ),
				'bottom'   => array( 'value' => 25, 'unit' => 'vh' ),
				'left'     => array( 'value' => 25, 'unit' => 'vw' ),
			),
		),
		'offcanvas' => array(
			'container' => array(
				'block_width_mode' => 'custom',
				'block_custom_max_width' => array(
					'value' => 50,
					'unit'  => 'vw',
				),
				'content_width_mode' => 'none',
				'tag_name'           => 'div',
			),
			'layout'        => $panel_layout_drawer,
			'accessibility' => $panel_accessibility_drawer,
			'animation' => array(
				'open' => array_merge(
					$slide_defaults,
					array(
						'type'          => 'slide',
						'direction'     => 'right',
						'distance'      => 100,
						'distance_unit' => 'vw',
						'delay'         => 200,
					)
				),
				'close' => array_merge(
					$slide_defaults,
					array(
						'type'          => 'slide',
						'direction'     => 'right',
						'distance'      => 100,
						'distance_unit' => 'vw',
						'delay'         => 0,
					)
				),
			),
			'position' => array(
				'position' => 'fixed',
				'z_index'  => 1,
				'top'      => array( 'value' => 0, 'unit' => 'px' ),
				'right'    => array( 'value' => 0, 'unit' => 'px' ),
				'bottom'   => array( 'value' => 0, 'unit' => 'px' ),
				'left'     => array( 'value' => 50, 'unit' => 'vw' ),
			),
		),
		'floating' => array(
			'container' => array(
				'block_width_mode' => 'custom',
				'block_custom_max_width' => array(
					'value' => 400,
					'unit'  => 'px',
				),
				'content_width_mode' => 'none',
				'tag_name'           => 'div',
			),
			'layout'        => $panel_layout_drawer,
			'accessibility' => $panel_accessibility_drawer,
			'animation' => array(
				'open' => array_merge(
					$slide_defaults,
					array(
						'type'          => 'slide',
						'direction'     => 'top',
						'distance'      => 100,
						'distance_unit' => 'vh',
						'delay'         => 200,
					)
				),
				'close' => array_merge(
					$slide_defaults,
					array(
						'type'          => 'slide',
						'direction'     => 'top',
						'distance'      => 100,
						'distance_unit' => 'vh',
						'delay'         => 0,
					)
				),
			),
			'dimensions' => array(
				'min_height' => array( 'value' => 500, 'unit'  => 'px' ),
			),
			'position' => array(
				'position' => 'fixed',
				'z_index'  => 1,
				'top'      => array( 'value' => 20, 'unit' => 'px' ),
				'right'    => array( 'value' => 20, 'unit' => 'px' ),
				'bottom'   => null,
				'left'     => null,
			),
		),
	);

	return $config;
}


/**
 * tbkkt/overlay-toggle presets: layout (close inside overlay) | public (open outside)
 */
function tbkkt_overlay_get_toggle_config(): array {
	static $config = null;
	if ( null !== $config ) return $config;

	$config = array(
		'layout' => array(
			'toggle' => array(
				'mode'           => 'close',
				'target_post_id' => 'current',
			),
			'icon' => array(
				'slug' => 'x',
			),
			'appearance' => array(
				'size' => '48px',
			),
			'position' => array(
				'position' => 'absolute',
				'z_index'  => 2,
				'top'      => array( 'value' => 20, 'unit' => 'px' ),
				'right'    => array( 'value' => 20, 'unit' => 'px' ),
			),
			'accessibility' => array(
				'is_decorative' => true,
			),
		),
		'public' => array(
			'toggle' => array(
				'mode' => 'open',
			),
			'icon' => array(
				'slug' => 'menu-2',
			),
		),
	);

	return $config;
}


/**
 * Document preset definitions: shell, panel, toggle per preset key
 */
function tbkkt_overlay_get_presets_config(): array {
	static $config = null;
	if ( null !== $config ) return $config;

	$shell_global = tbkkt_overlay_get_shell_config();
	$panel_config = tbkkt_overlay_get_panel_config();
	$toggle_layout = tbkkt_overlay_get_toggle_config()['layout'];

	$shell_layout_modal = array(
		'layout_mode'    => 'flex',
		'flex_direction' => 'column',
		'flex_wrap'      => 'nowrap',
		'flex_justify'   => 'center',
		'flex_align'     => 'center',
	);

	$config = array(
		'none' => array(
			'shell'  => array(),
			'panel'  => array(),
			'toggle' => array(),
		),
		'modal' => array(
			'shell'  => array_merge(
				$shell_global,
				array( 'layout' => $shell_layout_modal )
			),
			'panel'  => isset( $panel_config['modal'] ) ? $panel_config['modal'] : array(),
			'toggle' => $toggle_layout,
		),
		'offcanvas' => array(
			'shell'  => $shell_global,
			'panel'  => isset( $panel_config['offcanvas'] ) ? $panel_config['offcanvas'] : array(),
			'toggle' => $toggle_layout,
		),
		'floating' => array(
			'shell'  => $shell_global,
			'panel'  => isset( $panel_config['floating'] ) ? $panel_config['floating'] : array(),
			'toggle' => $toggle_layout,
		),
	);

	return $config;
}


$tbkkt_overlay_cpt_config = tbkkt_overlay_get_cpt_config();

if ( ! defined( 'TBKKT_OVERLAY_POST_TYPE' ) ) :
	define( 'TBKKT_OVERLAY_POST_TYPE', $tbkkt_overlay_cpt_config['post_type'] );
endif;

if ( ! defined( 'TBKKT_OVERLAY_META_PLACEMENT' ) ) :
	define( 'TBKKT_OVERLAY_META_PLACEMENT', $tbkkt_overlay_cpt_config['meta_keys']['placement'] );
endif;

if ( ! defined( 'TBKKT_OVERLAY_META_PRESET' ) ) :
	define( 'TBKKT_OVERLAY_META_PRESET', $tbkkt_overlay_cpt_config['meta_keys']['preset'] );
endif;
