<?php
/**
 * Includes -> Post types -> Overlay -> Admin list columns
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


add_filter( 'manage_' . TBKKT_OVERLAY_POST_TYPE . '_posts_columns', 'tbkkt_overlay_admin_list_columns' );
add_action( 'manage_' . TBKKT_OVERLAY_POST_TYPE . '_posts_custom_column', 'tbkkt_overlay_admin_list_column_content', 10, 2 );


function tbkkt_overlay_admin_list_columns( array $columns ): array {
	$i18n_all = function_exists( 'tbkkt_admin_components_get_i18n_strings' )
		? tbkkt_admin_components_get_i18n_strings()
		: array();

	$open_label  = isset( $i18n_all['posttypeOverlayOpenTriggerClass'] )
		? $i18n_all['posttypeOverlayOpenTriggerClass']
		: __( 'Open trigger class', 'tms-block-kit' );
	$close_label = isset( $i18n_all['posttypeOverlayCloseTriggerClass'] )
		? $i18n_all['posttypeOverlayCloseTriggerClass']
		: __( 'Close trigger class', 'tms-block-kit' );

	$new_columns = array();

	foreach ( $columns as $column_key => $column_label ) :
		$new_columns[ $column_key ] = $column_label;

		if ( 'title' === $column_key ) :
			$new_columns['tbkkt_overlay_open_class']  = $open_label;
			$new_columns['tbkkt_overlay_close_class'] = $close_label;
		endif;
	endforeach;

	unset( $new_columns['date'] );

	return $new_columns;
}


function tbkkt_overlay_admin_list_column_content( string $column_key, int $post_id ): void {
	if ( 'tbkkt_overlay_open_class' !== $column_key && 'tbkkt_overlay_close_class' !== $column_key ) return;

	$trigger_classes = tbkkt_overlay_get_trigger_classes( $post_id );
	$class_text        = 'tbkkt_overlay_open_class' === $column_key
		? $trigger_classes['open']
		: $trigger_classes['close'];
	$code_selector     = 'tbkkt_overlay_open_class' === $column_key
		? '.tbkkt-overlay-list-copyable-text-open'
		: '.tbkkt-overlay-list-copyable-text-close';

	$i18n_all = function_exists( 'tbkkt_admin_components_get_i18n_strings' )
		? tbkkt_admin_components_get_i18n_strings()
		: array();
	$copy_label = isset( $i18n_all['copy'] )
		? $i18n_all['copy']
		: __( 'Copy', 'tms-block-kit' );

	$code_modifier = ltrim( $code_selector, '.' );
	?>
	<span class="tbkkt-overlay-list-copyable">
		<code class="tbkkt-overlay-list-copyable-text <?php echo esc_attr( $code_modifier ); ?>"><?php echo esc_html( $class_text ); ?></code>
		<button
			type="button"
			class="tbkkt-overlay-list-copyable-button tbkkt-overlay-list-copy-button"
			data-tbkkt-copy-target="<?php echo esc_attr( $code_selector ); ?>"
			aria-label="<?php echo esc_attr( $copy_label ); ?>"
			title="<?php echo esc_attr( $copy_label ); ?>"
		>
			<span class="tbkkt-overlay-list-copyable-icon" aria-hidden="true">
				<?php echo tbkkt_overlay_admin_list_render_copy_icon_svg(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</span>
		</button>
	</span>
	<?php
}


function tbkkt_overlay_admin_list_render_copy_icon_svg(): string {
	$path_d = 'M5 4.5h11a.5.5 0 0 1 .5.5v11a.5.5 0 0 1-.5.5H5a.5.5 0 0 1-.5-.5V5a.5.5 0 0 1 .5-.5ZM3 5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5Zm17 3v10.75c0 .69-.56 1.25-1.25 1.25H6v1.5h12.75a2.75 2.75 0 0 0 2.75-2.75V8H20Z';

	return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">'
		. '<path fill-rule="evenodd" clip-rule="evenodd" d="' . esc_attr( $path_d ) . '"/>'
		. '</svg>';
}
