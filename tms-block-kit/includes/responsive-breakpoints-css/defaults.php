<?php
/**
 * Includes -> Responsive breakpoints CSS -> Defaults
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


function tbkkt_responsive_breakpoints_css_get_default_mobile_px(): int {
	return 480;
}


function tbkkt_responsive_breakpoints_css_get_default_tablet_px(): int {
	return 782;
}


// Default stored settings, used when merging saved options and for sanitize fallbacks
function tbkkt_responsive_breakpoints_css_get_settings_defaults(): array {
	return array(
		'enabled'   => false,
		'mobile_px' => tbkkt_responsive_breakpoints_css_get_default_mobile_px(),
		'tablet_px' => tbkkt_responsive_breakpoints_css_get_default_tablet_px(),
	);
}


function tbkkt_responsive_breakpoints_css_get_option_key(): string {
	return 'responsive_breakpoints_css';
}
