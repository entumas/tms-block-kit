<?php
/**
 * Includes -> Settings -> Navigation
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


function tbkkt_settings_get_valid_tabs(): array {
	return array( 'extensions', 'blocks', 'settings' );
}


function tbkkt_settings_get_submit_tab_from_request(): string {
	if ( ! isset( $_POST['_wpnonce'] ) ) return '';

	$nonce = sanitize_text_field( wp_unslash( (string) $_POST['_wpnonce'] ) );
	if ( ! wp_verify_nonce( $nonce, TBKKT_SETTINGS_GROUP . '-options' ) ) return '';

	if ( ! isset( $_POST[ TBKKT_SETTINGS_SUBMIT_TAB_FIELD ] ) ) return '';

	$tab = sanitize_key( wp_unslash( (string) $_POST[ TBKKT_SETTINGS_SUBMIT_TAB_FIELD ] ) );
	return in_array( $tab, tbkkt_settings_get_valid_tabs(), true )
		? $tab
		: '';
}


function tbkkt_settings_get_valid_card_filters(): array {
	return array( 'all', 'active', 'inactive' );
}


function tbkkt_settings_get_current_card_filter(): string {
	if ( ! is_admin() || ! current_user_can( 'manage_options' ) ) :
		return 'all';
	endif;

	$tab_var = TBKKT_SETTINGS_TAB_QUERY_VAR;
	if ( ! isset( $_GET['_wpnonce'], $_GET[ $tab_var ] ) ) :
		return 'all';
	endif;

	$raw_tab = sanitize_key( wp_unslash( (string) $_GET[ $tab_var ] ) );
	$nonce   = sanitize_text_field( wp_unslash( (string) $_GET['_wpnonce'] ) );
	if ( ! in_array( $raw_tab, tbkkt_settings_get_valid_tabs(), true ) ) :
		return 'all';
	endif;
	if ( ! wp_verify_nonce( $nonce, tbkkt_settings_get_tab_nonce_action( $raw_tab ) ) ) :
		return 'all';
	endif;

	if ( $raw_tab !== 'extensions' && $raw_tab !== 'blocks' ) :
		return 'all';
	endif;

	$var = TBKKT_SETTINGS_CARDS_FILTER_QUERY_VAR;
	if ( ! isset( $_GET[ $var ] ) ) :
		return 'all';
	endif;

	$f = sanitize_key( wp_unslash( (string) $_GET[ $var ] ) );
	return in_array( $f, tbkkt_settings_get_valid_card_filters(), true )
		? $f
		: 'all';
}

function tbkkt_settings_get_admin_url_base(): string {
	return add_query_arg(
		array(
			'page' => TBKKT_SETTINGS_PAGE_SLUG,
		),
		admin_url( 'options-general.php' )
	);
}

function tbkkt_settings_get_tab_nonce_action( string $tab ): string {
	return 'tbkkt_settings_tab|' . sanitize_key( $tab );
}

function tbkkt_settings_get_tab_url( string $tab ): string {
	$tab = sanitize_key( $tab );
	if ( ! in_array( $tab, tbkkt_settings_get_valid_tabs(), true ) ) :
		$tab = 'features';
	endif;

	$url = add_query_arg(
		TBKKT_SETTINGS_TAB_QUERY_VAR,
		$tab,
		tbkkt_settings_get_admin_url_base()
	);

	return wp_nonce_url( $url, tbkkt_settings_get_tab_nonce_action( $tab ) );
}

function tbkkt_settings_get_current_tab(): string {
	if ( ! is_admin() ) return 'extensions';
	if ( ! current_user_can( 'manage_options' ) ) return 'extensions';

	$tab_var = TBKKT_SETTINGS_TAB_QUERY_VAR;
	if ( ! isset( $_GET['_wpnonce'], $_GET[ $tab_var ] ) ) :
		return 'extensions';
	endif;

	$nonce = sanitize_text_field( wp_unslash( (string) $_GET['_wpnonce'] ) );
	$raw   = sanitize_key( wp_unslash( (string) $_GET[ $tab_var ] ) );
	$tabs  = tbkkt_settings_get_valid_tabs();

	if ( ! in_array( $raw, $tabs, true ) ) :
		return 'extensions';
	endif;

	if ( ! wp_verify_nonce( $nonce, tbkkt_settings_get_tab_nonce_action( $raw ) ) ) :
		return 'extensions';
	endif;

	return $raw;
}

function tbkkt_settings_get_tab_url_with_card_filter( string $tab, string $filter ): string {
	$tab    = sanitize_key( $tab );
	$filter = sanitize_key( $filter );
	if ( ! in_array( $tab, tbkkt_settings_get_valid_tabs(), true ) ) :
		$tab = 'extensions';
	endif;
	if ( ! in_array( $filter, tbkkt_settings_get_valid_card_filters(), true ) ) :
		$filter = 'all';
	endif;
	$base = tbkkt_settings_get_tab_url( $tab );
	if ( $filter === 'all' ) :
		return remove_query_arg( TBKKT_SETTINGS_CARDS_FILTER_QUERY_VAR, $base );
	endif;
	return add_query_arg( TBKKT_SETTINGS_CARDS_FILTER_QUERY_VAR, $filter, $base );
}


/**
 * Markup for the card filter
 */
function tbkkt_settings_render_card_filter_subsubsub( string $tab, string $current_filter, int $total, int $active_count, int $inactive_count ): void {
	$current_filter = in_array( $current_filter, tbkkt_settings_get_valid_card_filters(), true )
		? $current_filter
		: 'all';

	$url_all      = tbkkt_settings_get_tab_url_with_card_filter( $tab, 'all' );
	$url_active   = tbkkt_settings_get_tab_url_with_card_filter( $tab, 'active' );
	$url_inactive = tbkkt_settings_get_tab_url_with_card_filter( $tab, 'inactive' );
	?>
	<ul class="subsubsub">
		<li class="all">
			<a href="<?php echo esc_url( $url_all ); ?>"
				class="<?php echo $current_filter === 'all' ? 'current' : ''; ?>"
				<?php echo $current_filter === 'all' ? ' aria-current="page"' : ''; ?>
				data-tbkkt-filter="all">
				<?php esc_html_e( 'All', 'tms-block-kit' ); ?>
				<span class="count tbkkt-filter-count-all">(<?php echo (int) $total; ?>)</span>
			</a> |
		</li>
		<li class="tbkkt-cards-active">
			<a href="<?php echo esc_url( $url_active ); ?>"
				class="<?php echo $current_filter === 'active' ? 'current' : ''; ?>"
				<?php echo $current_filter === 'active' ? ' aria-current="page"' : ''; ?>
				data-tbkkt-filter="active">
				<?php esc_html_e( 'Active', 'tms-block-kit' ); ?>
				<span class="count tbkkt-filter-count-active">(<?php echo (int) $active_count; ?>)</span>
			</a> |
		</li>
		<li class="tbkkt-cards-inactive">
			<a href="<?php echo esc_url( $url_inactive ); ?>"
				class="<?php echo $current_filter === 'inactive' ? 'current' : ''; ?>"
				<?php echo $current_filter === 'inactive' ? ' aria-current="page"' : ''; ?>
				data-tbkkt-filter="inactive">
				<?php esc_html_e( 'Inactive', 'tms-block-kit' ); ?>
				<span class="count tbkkt-filter-count-inactive">(<?php echo (int) $inactive_count; ?>)</span>
			</a>
		</li>
	</ul>
	<br class="clear" />
	<?php
}
