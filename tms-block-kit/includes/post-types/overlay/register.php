<?php
/**
 * Includes -> Post types -> Overlay -> Register
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


add_action( 'init', 'tbkkt_overlay_register_post_type', 10 );


/**
 * Default document preset for new CPT posts (modal attrs in block template)
 */
function tbkkt_overlay_get_default_preset_for_template(): string {
	$cpt_config = tbkkt_overlay_get_cpt_config();
	$default    = $cpt_config['preset']['default'];

	return in_array( $default, $cpt_config['preset']['allowed'], true )
		? $default
		: 'modal';
}


function tbkkt_overlay_register_post_type(): void {
	$default_preset = tbkkt_overlay_get_default_preset_for_template();

	$labels = array(
		'name'           => __( 'Overlays', 'tms-block-kit' ),
		'singular_name'  => __( 'Overlay', 'tms-block-kit' ),
		'menu_name'      => __( 'Floating overlays', 'tms-block-kit' ),
		'name_admin_bar' => __( 'Overlay', 'tms-block-kit' ),
	);

	register_post_type(
		TBKKT_OVERLAY_POST_TYPE,
		array(
			'labels'              => $labels,
			'public'              => false,
			'publicly_queryable'  => false,
			'show_ui'             => true,
			'show_in_menu'        => 'themes.php',
			'show_in_nav_menus'   => false,
			'exclude_from_search' => true,
			'rewrite'             => false,
			'query_var'           => false,
			'has_archive'         => false,
			'hierarchical'        => false,
			'supports'            => array(
				'title',
				'editor',
				'custom-fields',
			),
			'show_in_rest'        => true,
			'capability_type'     => 'post',
			'map_meta_cap'        => true,
			'template'            => tbkkt_overlay_get_cpt_block_template( $default_preset ),
			'template_lock'       => 'all',
		)
	);
}
