<?php
/**
 * Includes -> Settings -> Page
 *
 */
if ( ! defined( 'ABSPATH' ) ) exit;


/**
 * HTML output for the settings page
 */
function tbkkt_settings_render_submit_row( string $submit_button_id ): void {
	$submit_button_id = sanitize_key( $submit_button_id );
	if ( $submit_button_id === '' ) :
		$submit_button_id = 'tbkkt-submit';
	endif;
	?>
	<p class="submit">
		<?php
		submit_button(
			__( 'Save Changes', 'tms-block-kit' ),
			'primary',
			'submit',
			false,
			array( 'id' => $submit_button_id )
		);
		?>
		<span class="spinner" aria-hidden="true"></span>
	</p>
	<?php
}


function tbkkt_settings_render_admin_page(): void {
	if ( ! current_user_can( 'manage_options' ) ) return;

	$tab         = tbkkt_settings_get_current_tab();
	$all         = tbkkt_settings_get();
	$card_filter = tbkkt_settings_get_current_card_filter();

	$feature_labels = array(
		'responsive_spacing'    => __( 'Responsive spacing', 'tms-block-kit' ),
		'responsive_font_size'  => __( 'Responsive font size', 'tms-block-kit' ),
		'responsive_visibility' => __( 'Responsive visibility', 'tms-block-kit' ),
		'scroll_animation'      => __( 'Scroll animation', 'tms-block-kit' ),
		'position'              => __( 'Position', 'tms-block-kit' ),
		'floating_overlays'     => __( 'Floating overlays', 'tms-block-kit' ),
	);

	$feature_descriptions = array(
		'responsive_spacing'    => __( 'Enables controls to set different margin and padding for mobile and tablet on supported core text blocks in the block editor, using the theme’s font size presets where available.', 'tms-block-kit' ),
		'responsive_font_size'  => __( 'Enables controls to set different font sizes for mobile and tablet on supported core text blocks in the block editor, using the theme’s font size presets where available.', 'tms-block-kit' ),
		'responsive_visibility' => __( 'Enables controls to hide blocks on desktop, tablet, or mobile on supported core text blocks in the block editor, so you can tailor what visitors see on each viewport.', 'tms-block-kit' ),
		'scroll_animation'      => __( 'Enables entrance and motion options for supported core text blocks in the block editor.', 'tms-block-kit' ),
		'position'              => __( 'Enables position, z-index, overflow, and inset controls for supported core text blocks in the block editor.', 'tms-block-kit' ),
		'floating_overlays'     => __( 'Enables the Overlay custom post type, overlay blocks (shell, panel, toggle), and overlay-specific features including placement, presets, and animations.', 'tms-block-kit' ),
	);
	?>
	<div class="wrap tbkkt-settings">
		<h1><?php echo esc_html( tbkkt_plugin_get_name() ); ?></h1>
		<h2 class="nav-tab-wrapper wp-clearfix" role="tablist">
			<a href="<?php echo esc_url( tbkkt_settings_get_tab_url( 'extensions' ) ); ?>"
				class="nav-tab<?php echo $tab === 'extensions' ? ' nav-tab-active' : ''; ?>"
				role="tab"
				aria-selected="<?php echo $tab === 'extensions' ? 'true' : 'false'; ?>">
				<?php esc_html_e( 'Extensions', 'tms-block-kit' ); ?>
			</a>
			<a href="<?php echo esc_url( tbkkt_settings_get_tab_url( 'blocks' ) ); ?>"
				class="nav-tab<?php echo $tab === 'blocks' ? ' nav-tab-active' : ''; ?>"
				role="tab"
				aria-selected="<?php echo $tab === 'blocks' ? 'true' : 'false'; ?>">
				<?php esc_html_e( 'Blocks', 'tms-block-kit' ); ?>
			</a>
			<a href="<?php echo esc_url( tbkkt_settings_get_tab_url( 'settings' ) ); ?>"
				class="nav-tab<?php echo $tab === 'settings' ? ' nav-tab-active' : ''; ?>"
				role="tab"
				aria-selected="<?php echo $tab === 'settings' ? 'true' : 'false'; ?>">
				<?php esc_html_e( 'Settings', 'tms-block-kit' ); ?>
			</a>
		</h2>

		<?php if ( $tab === 'extensions' ) : ?>
			<?php
			$feature_keys   = tbkkt_settings_get_feature_keys();
			$features_total = count( $feature_keys );
			$features_on    = 0;
			foreach ( $feature_keys as $fk ) :
				if ( ! empty( $all['features'][ $fk ] ) ) :
					$features_on++;
				endif;
			endforeach;
			$features_off = $features_total - $features_on;
			?>
			<?php if ( ! empty( $all['features']['floating_overlays'] ) && empty( $all['features']['responsive_visibility'] ) ) : ?>
				<div class="notice notice-info tbkkt-settings-notice-responsive-visibility">
					<p><?php esc_html_e( 'Responsive visibility is currently inactive. Consider enabling it for better control over overlay panel visibility across devices.', 'tms-block-kit' ); ?></p>
				</div>
			<?php endif; ?>
			<form id="tbkkt-settings-extensions" action="options.php" method="post" class="tbkkt-settings-form">
				<?php settings_fields( TBKKT_SETTINGS_GROUP ); ?>
				<input type="hidden" name="<?php echo esc_attr( TBKKT_SETTINGS_SUBMIT_TAB_FIELD ); ?>" value="extensions" />
				<div class="tbkkt-settings-cards-panel" data-tbkkt-cards-scope="extensions">
					<?php
					tbkkt_settings_render_card_filter_subsubsub(
						'extensions',
						$card_filter,
						$features_total,
						$features_on,
						$features_off
					);
					?>
					<div class="tbkkt-settings-grid" role="group" aria-label="<?php esc_attr_e( 'Core block extensions', 'tms-block-kit' ); ?>">
					<?php foreach ( $feature_keys as $key ) : ?>
						<?php
						$input_id    = 'tbkkt-feature-' . $key;
						$label       = $feature_labels[ $key ] ?? $key;
						/* translators: %s: Human-readable feature name (settings card title). */
						$enable_aria = sprintf( __( 'Enable %s', 'tms-block-kit' ), $label );
						$is_on       = ! empty( $all['features'][ $key ] );
						?>
						<div class="card tbkkt-settings-card is-filterable" data-tbkkt-active="<?php echo $is_on ? '1' : '0'; ?>">
							<div class="tbkkt-settings-card-head">
								<h2 class="title"><?php echo esc_html( $label ); ?></h2>
								<div class="tbkkt-settings-switch-wrap">
									<input type="hidden" name="<?php echo esc_attr( TBKKT_OPTION_NAME ); ?>[features][<?php echo esc_attr( $key ); ?>]" value="0" />
									<input type="checkbox"
										id="<?php echo esc_attr( $input_id ); ?>"
										class="tbkkt-settings-switch-input"
										name="<?php echo esc_attr( TBKKT_OPTION_NAME ); ?>[features][<?php echo esc_attr( $key ); ?>]"
										value="1"
										role="switch"
										aria-checked="<?php echo $is_on ? 'true' : 'false'; ?>"
										aria-label="<?php echo esc_attr( $enable_aria ); ?>"
										<?php checked( ! empty( $all['features'][ $key ] ) ); ?> />
									<label class="tbkkt-settings-switch" for="<?php echo esc_attr( $input_id ); ?>" aria-hidden="true"></label>
								</div>
							</div>
							<?php if ( ! empty( $feature_descriptions[ $key ] ) ) : ?>
								<p class="description"><?php echo esc_html( $feature_descriptions[ $key ] ); ?></p>
							<?php endif; ?>
						</div>
					<?php endforeach; ?>
					</div>
				</div>
				<?php tbkkt_settings_render_submit_row( 'tbkkt-submit-extensions' ); ?>
			</form>
		<?php elseif ( $tab === 'blocks' ) : ?>
			<?php
			$block_catalog = tbkkt_settings_get_blocks_catalog();
			$block_names   = array_keys( $block_catalog );
			$blocks_total  = count( $block_names );
			$blocks_on     = 0;
			foreach ( $block_names as $bn ) :
				if ( tbkkt_settings_is_block_enabled( $bn ) ) :
					$blocks_on++;
				endif;
			endforeach;
			$blocks_off = $blocks_total - $blocks_on;
			?>
			<form id="tbkkt-settings-blocks" action="options.php" method="post" class="tbkkt-settings-form">
				<?php settings_fields( TBKKT_SETTINGS_GROUP ); ?>
				<input type="hidden" name="<?php echo esc_attr( TBKKT_SETTINGS_SUBMIT_TAB_FIELD ); ?>" value="blocks" />
				<div class="tbkkt-settings-cards-panel" data-tbkkt-cards-scope="blocks">
					<?php
					tbkkt_settings_render_card_filter_subsubsub(
						'blocks',
						$card_filter,
						$blocks_total,
						$blocks_on,
						$blocks_off
					);
					?>
					<div class="tbkkt-settings-grid" role="group" aria-label="<?php esc_attr_e( 'Custom blocks', 'tms-block-kit' ); ?>">
					<?php foreach ( $block_names as $block_name ) : ?>
						<?php
						$input_id      = 'tbkkt-block-' . sanitize_html_class( str_replace( '/', '-', $block_name ) );
						$catalog_entry = $block_catalog[ $block_name ];
						$label         = isset( $catalog_entry['label'] ) ? (string) $catalog_entry['label'] : $block_name;
						$description   = isset( $catalog_entry['description'] ) ? (string) $catalog_entry['description'] : '';
						$is_on         = tbkkt_settings_is_block_enabled( $block_name );
						/* translators: %s: Human-readable block name (settings card title). */
						$enable_aria = sprintf( __( 'Enable %s block', 'tms-block-kit' ), $label );
						?>
						<div class="card tbkkt-settings-card is-filterable" data-tbkkt-active="<?php echo $is_on ? '1' : '0'; ?>">
							<div class="tbkkt-settings-card-head">
								<h2 class="title"><?php echo esc_html( $label ); ?></h2>
								<div class="tbkkt-settings-switch-wrap">
									<input type="hidden" name="<?php echo esc_attr( TBKKT_OPTION_NAME ); ?>[blocks][<?php echo esc_attr( $block_name ); ?>]" value="0" />
									<input type="checkbox"
										id="<?php echo esc_attr( $input_id ); ?>"
										class="tbkkt-settings-switch-input"
										name="<?php echo esc_attr( TBKKT_OPTION_NAME ); ?>[blocks][<?php echo esc_attr( $block_name ); ?>]"
										value="1"
										role="switch"
										aria-checked="<?php echo $is_on ? 'true' : 'false'; ?>"
										aria-label="<?php echo esc_attr( $enable_aria ); ?>"
										<?php checked( $is_on ); ?> />
									<label class="tbkkt-settings-switch" for="<?php echo esc_attr( $input_id ); ?>" aria-hidden="true"></label>
								</div>
							</div>
							<p class="description"><?php echo esc_html( $block_name ); ?></p>
							<?php if ( $description !== '' ) : ?>
								<p class="description"><?php echo esc_html( $description ); ?></p>
							<?php endif; ?>
						</div>
					<?php endforeach; ?>
					</div>
				</div>
				<?php tbkkt_settings_render_submit_row( 'tbkkt-submit-blocks' ); ?>
			</form>
		<?php elseif ( $tab === 'settings' ) : ?>
			<?php
			$opt_name = TBKKT_OPTION_NAME;

			// Editor toolbar
			$editor_toolbar           = isset( $all['editor_toolbar'] ) && is_array( $all['editor_toolbar'] )
				? $all['editor_toolbar']
				: tbkkt_settings_get_editor_toolbar_defaults();
			$editor_toolbar_enabled   = ! empty( $editor_toolbar['enabled'] );
			$editor_toolbar_name_base = $opt_name . '[editor_toolbar]';

			// Breakpoints
			$breakpoints_option_key        = tbkkt_responsive_breakpoints_css_get_option_key();
			$breakpoints                   = isset( $all[ $breakpoints_option_key ] ) && is_array( $all[ $breakpoints_option_key ] )
				? $all[ $breakpoints_option_key ]
				: tbkkt_responsive_breakpoints_css_get_settings_defaults();
			$breakpoints_enabled           = ! empty( $breakpoints['enabled'] );
			$breakpoints_default_mobile_px = tbkkt_responsive_breakpoints_css_get_default_mobile_px();
			$breakpoints_default_tablet_px = tbkkt_responsive_breakpoints_css_get_default_tablet_px();
			$breakpoints_mobile_px         = isset( $breakpoints['mobile_px'] )
				? (int) $breakpoints['mobile_px']
				: $breakpoints_default_mobile_px;
			$breakpoints_tablet_px         = isset( $breakpoints['tablet_px'] )
				? (int) $breakpoints['tablet_px']
				: $breakpoints_default_tablet_px;
			$breakpoints_name_base         = $opt_name . '[' . $breakpoints_option_key . ']';
			?>
			<form id="tbkkt-settings-settings" action="options.php" method="post" class="tbkkt-settings-form">
				<?php settings_fields( TBKKT_SETTINGS_GROUP ); ?>
				<input type="hidden" name="<?php echo esc_attr( TBKKT_SETTINGS_SUBMIT_TAB_FIELD ); ?>" value="settings" />
				<h2><?php esc_html_e( 'Editor toolbar', 'tms-block-kit' ); ?></h2>
				<table class="form-table" role="presentation">
					<tbody>
						<tr>
							<th scope="row"><?php esc_html_e( 'Device preview selector', 'tms-block-kit' ); ?></th>
							<td>
								<input type="hidden" name="<?php echo esc_attr( $editor_toolbar_name_base ); ?>[enabled]" value="0" />
								<div class="tbkkt-settings-switch-row">
									<div class="tbkkt-settings-switch-wrap">
										<input type="checkbox"
											id="tbkkt-editor-toolbar-enabled"
											class="tbkkt-settings-switch-input"
											name="<?php echo esc_attr( $editor_toolbar_name_base ); ?>[enabled]"
											value="1"
											role="switch"
											aria-checked="<?php echo $editor_toolbar_enabled ? 'true' : 'false'; ?>"
											aria-label="<?php esc_attr_e( 'Enable device preview selector in the editor toolbar', 'tms-block-kit' ); ?>"
											<?php checked( $editor_toolbar_enabled ); ?> />
										<label class="tbkkt-settings-switch" for="tbkkt-editor-toolbar-enabled" aria-hidden="true"></label>
									</div>
									<label class="tbkkt-settings-switch-row-label" for="tbkkt-editor-toolbar-enabled"><?php esc_html_e( 'When this option is enabled, the device preview selector is restored when editing patterns and template parts in the Site Editor.', 'tms-block-kit' ); ?></label>
								</div>
							</td>
						</tr>
					</tbody>
				</table>
				<h2><?php esc_html_e( 'Responsive CSS breakpoints', 'tms-block-kit' ); ?></h2>
				<p class="description"><?php esc_html_e( 'Set the mobile and tablet viewport widths (in pixels) used when the plugin generates custom responsive CSS from its bundled stylesheets and saves the files in wp-content/uploads.', 'tms-block-kit' ); ?></p>
				<p class="description"><?php esc_html_e( 'Use this when your project or theme breakpoints differ from the plugin defaults, so the generated responsive CSS aligns with your site.', 'tms-block-kit' ); ?></p>
				<table class="form-table" role="presentation">
					<tbody>
						<tr>
							<th scope="row"><?php esc_html_e( 'Custom breakpoint CSS', 'tms-block-kit' ); ?></th>
							<td>
								<input type="hidden" name="<?php echo esc_attr( $breakpoints_name_base ); ?>[enabled]" value="0" />
								<div class="tbkkt-settings-switch-row">
									<div class="tbkkt-settings-switch-wrap">
										<input type="checkbox"
											id="tbkkt-breakpoints-enabled"
											class="tbkkt-settings-switch-input tbkkt-settings-breakpoints-switch"
											name="<?php echo esc_attr( $breakpoints_name_base ); ?>[enabled]"
											value="1"
											role="switch"
											aria-checked="<?php echo $breakpoints_enabled ? 'true' : 'false'; ?>"
											aria-label="<?php esc_attr_e( 'Enable custom breakpoint CSS generation', 'tms-block-kit' ); ?>"
											<?php checked( $breakpoints_enabled ); ?> />
										<label class="tbkkt-settings-switch" for="tbkkt-breakpoints-enabled" aria-hidden="true"></label>
									</div>
									<label class="tbkkt-settings-switch-row-label" for="tbkkt-breakpoints-enabled"><?php esc_html_e( 'When this is off, saving does not write custom breakpoint CSS files to the uploads folder.', 'tms-block-kit' ); ?></label>
								</div>
								<div class="tbkkt-breakpoints-option<?php echo $breakpoints_enabled ? '' : ' is-muted'; ?>">
									<fieldset<?php echo $breakpoints_enabled ? '' : ' disabled="disabled"'; ?>>
										<legend class="screen-reader-text"><span><?php esc_html_e( 'Mobile and tablet breakpoint fields', 'tms-block-kit' ); ?></span></legend>
										<label class="tbkkt-inline-field" for="tbkkt-breakpoints-mobile-px"><?php esc_html_e( 'Mobile breakpoint', 'tms-block-kit' ); ?></label>
										<input name="<?php echo esc_attr( $breakpoints_name_base ); ?>[mobile_px]"
											type="number"
											id="tbkkt-breakpoints-mobile-px"
											class="small-text tbkkt-inline-field"
											value="<?php echo esc_attr( (string) $breakpoints_mobile_px ); ?>"
											min="200"
											max="4096"
											step="1"
											inputmode="numeric"
											placeholder="<?php echo esc_attr( (string) $def_m ); ?>" />
										<span class="tbkkt-inline-field tbkkt-inline-field-subtitle">
											<?php
											echo esc_html(
												sprintf(
													/* translators: %d: default breakpoint width in pixels. */
													__( 'Default: %d (px).', 'tms-block-kit' ),
													absint( $breakpoints_default_mobile_px )
												)
											);
											?>
										</span>
										<br />
										<label class="tbkkt-inline-field" for="tbkkt-breakpoints-tablet-px"><?php esc_html_e( 'Tablet breakpoint', 'tms-block-kit' ); ?></label>
										<input name="<?php echo esc_attr( $breakpoints_name_base ); ?>[tablet_px]"
											type="number"
											id="tbkkt-breakpoints-tablet-px"
											class="small-text tbkkt-inline-field"
											value="<?php echo esc_attr( (string) $breakpoints_tablet_px ); ?>"
											min="200"
											max="4096"
											step="1"
											inputmode="numeric"
											placeholder="<?php echo esc_attr( (string) $breakpoints_default_tablet_px ); ?>" />
										<span class="tbkkt-inline-field tbkkt-inline-field-subtitle">
											<?php
											echo esc_html(
												sprintf(
													/* translators: %d: default breakpoint width in pixels. */
													__( 'Default: %d (px).', 'tms-block-kit' ),
													absint( $breakpoints_default_tablet_px )
												)
											);
											?>
										</span>
									</fieldset>
									<p class="description"><?php esc_html_e( 'Leave empty on save to reset to the default.', 'tms-block-kit' ); ?></p>
								</div>
							</td>
						</tr>
					</tbody>
				</table>
				<?php tbkkt_settings_render_submit_row( 'tbkkt-submit-settings' ); ?>
			</form>
		<?php endif; ?>
	</div>
	<?php
}
