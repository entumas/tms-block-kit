<?php
/**
 * Plugin Name:       TMS Block Kit
 * Plugin URI:        https://github.com/entumas/tms-block-kit
 * Description:       Extends native Gutenberg blocks and provides custom layout and UI blocks.
 * Version:           1.0.0
 * Author:            Tumàs Muntané
 * Author URI:        https://tumasmuntane.com/
 * Text Domain:       tms-block-kit
 * Domain Path:       /languages
 * Requires at least: 6.0
 * Requires PHP:      8.0
 * License:           GPLv2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 */
if ( ! defined( 'ABSPATH' ) ) exit;


/**
 * Constants
 */
define( 'TBKKT_PLUGIN_FILE', __FILE__ );
define( 'TBKKT_PLUGIN_PATH', plugin_dir_path( __FILE__ ) );
define( 'TBKKT_PLUGIN_URL', plugin_dir_url( __FILE__ ) );
define( 'TBKKT_PLUGIN_BASENAME', plugin_basename( __FILE__ ) );
define( 'TBKKT_OPTION_NAME', 'tbkkt_settings' );
define( 'TBKKT_SETTINGS_PAGE_SLUG', 'tbkkt-settings' );
define( 'TBKKT_SETTINGS_TAB_QUERY_VAR', 'tbkkt_tab' );
define( 'TBKKT_SETTINGS_CARDS_FILTER_QUERY_VAR', 'tbkkt_cards' );
define( 'TBKKT_SETTINGS_GROUP', 'tbkkt_settings_group' );
define( 'TBKKT_SETTINGS_SUBMIT_TAB_FIELD', 'tbkkt_settings_submit_tab' );
define( 'TBKKT_GENERATED_CSS_UPLOADS_DIRNAME', 'tms-block-kit' );

if ( ! function_exists( 'get_plugin_data' ) ) require_once ABSPATH . 'wp-admin/includes/plugin.php';
$tbkkt_plugin_header = get_plugin_data( TBKKT_PLUGIN_FILE, false, false );
define( 'TBKKT_PLUGIN_VERSION', $tbkkt_plugin_header['Version'] ?? '1.0.0' );


/**
 * Requirements, then rest of includes
 */

// Utilities: version guard + shared helpers (must load before other includes).
require_once TBKKT_PLUGIN_PATH . 'includes/utilities.php';
if ( ! tbkkt_plugin_requirements_are_met() ) :
	tbkkt_plugin_requirements_register_admin_notice();
	return;
endif;

// Storage
require_once TBKKT_PLUGIN_PATH . 'includes/storage.php';

// i18n
require_once TBKKT_PLUGIN_PATH . 'includes/i18n.php';

// Editor component strings
require_once TBKKT_PLUGIN_PATH . 'includes/admin-components-i18n.php';

// Backend enqueue
require_once TBKKT_PLUGIN_PATH . 'includes/admin-enqueue.php';

// Frontend enqueue
require_once TBKKT_PLUGIN_PATH . 'includes/enqueue.php';

// Bootstrap (module loader)
require_once TBKKT_PLUGIN_PATH . 'includes/bootstrap.php';
