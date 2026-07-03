// --------------------------------------------------
//	Editor-overlay.js
// --------------------------------------------------


import { tbkktIconButtonGroupRender } from './components/controls/icon-button-group.js'
import { tbkktCopyableCodeRender } from './components/controls/copyable-code.js'
import { tbkktInlineIconsPick, tbkktInlineIconsResolveApis } from './tools/inline-icons.js'
import { tbkktOverlayApplyDocumentPreset } from './post-types/tms-overlay/apply-document-preset.js'


;( ( wp ) => {
	const { registerPlugin } = wp.plugins
	const { PluginDocumentSettingPanel } = wp.editPost
	const { SelectControl } = wp.components
	const { useSelect, useDispatch } = wp.data
	const { createElement: el } = wp.element

	const documentEditorConfig = window.tbkktOverlayDocumentEditorConfig || {}
	const i18n = documentEditorConfig.i18n || {}
	const metaKeys = documentEditorConfig.metaKeys || {}
	const presetMetaKey = metaKeys.preset || '_tbkkt_overlay_preset'
	const placementMetaKey = metaKeys.placement || '_tbkkt_overlay_placement'
	const presetDefault = documentEditorConfig.presetDefault || 'modal'
	const placementDefault = documentEditorConfig.placementDefault || 'footer'

	const TBKKT_INSPECTOR_ITEM_TITLE_CLASS = 'tbkkt-inspector-item-title'

	const presetOptions = [
		{ value: 'none', label: i18n.none },
		{ value: 'modal', label: i18n.modal },
		{ value: 'offcanvas', label: i18n.offcanvas },
		{ value: 'floating', label: i18n.floating },
	]

	const tbkktOverlayDocumentSettingsResolveControls = () => {
		const components = wp.components || {}
		const toggleGroupControl =
			typeof components.ToggleGroupControl === 'function'
				? components.ToggleGroupControl
				: components.__experimentalToggleGroupControl
		const toggleGroupControlOption =
			typeof components.ToggleGroupControlOption === 'function'
				? components.ToggleGroupControlOption
				: components.__experimentalToggleGroupControlOption

		return {
			SelectControl: components.SelectControl,
			Button: components.Button,
			ToggleGroupControl: toggleGroupControl,
			ToggleGroupControlOption: toggleGroupControlOption,
			Tooltip: components.Tooltip,
			Icon: components.Icon,
		}
	}

	const OverlayDocumentSettingsPanel = () => {
		const { editPost } = useDispatch( 'core/editor' )
		const {
			overlayPostId,
			presetValue,
			placementValue,
		} = useSelect( ( select ) => {
			const editor = select( 'core/editor' )
			const meta = editor && typeof editor.getEditedPostAttribute === 'function'
				? editor.getEditedPostAttribute( 'meta' )
				: null
			const postId = editor && typeof editor.getCurrentPostId === 'function'
				? Number( editor.getCurrentPostId() )
				: 0

			const rawPreset = meta && typeof meta === 'object' && meta[ presetMetaKey ]
				? String( meta[ presetMetaKey ] )
				: ''
			const rawPlacement = meta && typeof meta === 'object' && meta[ placementMetaKey ]
				? String( meta[ placementMetaKey ] )
				: ''

			const resolvedPreset = rawPreset !== '' ? rawPreset : presetDefault
			const resolvedPlacement = rawPlacement !== '' ? rawPlacement : placementDefault

			return {
				overlayPostId: postId,
				presetValue: resolvedPreset,
				placementValue: resolvedPlacement,
			}
		}, [] )

		const postId = overlayPostId
		const triggerBase = documentEditorConfig.triggerClassBase || 'js-tbkkt-overlay'
		const triggerModes = documentEditorConfig.triggerModes || { open: 'open', close: 'close' }
		const openClass = postId > 0
			? `${ triggerBase }-${ triggerModes.open }-${ postId }`
			: ''
		const closeClass = postId > 0
			? `${ triggerBase }-${ triggerModes.close }-${ postId }`
			: ''

		const {
			SelectControl: ResolvedSelectControl,
			Button,
			ToggleGroupControl,
			ToggleGroupControlOption,
			Tooltip,
			Icon,
		} = tbkktOverlayDocumentSettingsResolveControls()

		const iconApis = tbkktInlineIconsResolveApis()
		const presetIcons = tbkktInlineIconsPick(
			[ 'close', 'positionCenter', 'pullRight', 'external' ],
			iconApis
		)
		const presetIconByValue = {
			none: presetIcons.close,
			modal: presetIcons.positionCenter,
			offcanvas: presetIcons.pullRight,
			floating: presetIcons.external,
		}

		const onPresetChange = ( nextPreset ) => {
			if ( ! nextPreset || nextPreset === presetValue ) return
			tbkktOverlayApplyDocumentPreset( nextPreset, documentEditorConfig )
			editPost( {
				meta: {
					[ presetMetaKey ]: nextPreset,
				},
			} )
		}

		const onPlacementChange = ( nextPlacement ) => {
			if ( ! nextPlacement ) return
			editPost( {
				meta: {
					[ placementMetaKey ]: nextPlacement,
				},
			} )
		}

		return el(
			PluginDocumentSettingPanel,
			{
				name: 'tbkkt-overlay-document-settings',
				title: i18n.overlay,
				className: 'tbkkt-overlay-document-settings-panel',
				initialOpen: true,
			},
			el(
				'div',
				{ className: 'tbkkt-overlay-document-settings-section' },
				el( 'p', { className: TBKKT_INSPECTOR_ITEM_TITLE_CLASS }, i18n.layoutPreset ),
				tbkktIconButtonGroupRender( {
					el,
					Tooltip,
					Icon,
					ToggleGroupControl,
					ToggleGroupControlOption,
					Button,
					value: presetValue,
					onChange: onPresetChange,
					options: presetOptions,
					iconByValue: presetIconByValue,
					allowDeselect: false,
				} )
			),
			el(
				'div',
				{ className: 'tbkkt-overlay-document-settings-section' },
				el( 'p', { className: TBKKT_INSPECTOR_ITEM_TITLE_CLASS }, i18n.outputLocation ),
				ResolvedSelectControl && el( ResolvedSelectControl, {
					label: i18n.placement,
					value: placementValue,
					options: [
						{ label: i18n.header, value: 'header' },
						{ label: i18n.footer, value: 'footer' },
					],
					onChange: onPlacementChange,
				} )
			),
			el(
				'div',
				{ className: 'tbkkt-overlay-document-settings-section' },
				el( 'p', { className: TBKKT_INSPECTOR_ITEM_TITLE_CLASS }, i18n.posttypeOverlayExternalTriggerClasses ),
				postId > 0
					? el(
						'div',
						{ className: 'tbkkt-overlay-document-settings-triggers' },
						el( 'p', { className: 'description' }, i18n.posttypeOverlayExternalTriggerClassesHelp ),
						el( 'p', { className: TBKKT_INSPECTOR_ITEM_TITLE_CLASS }, i18n.posttypeOverlayOpenTriggerClass ),
						tbkktCopyableCodeRender( {
							Button,
							text: openClass,
							i18n,
							className: 'tbkkt-overlay-meta-box-class',
						} ),
						el( 'p', { className: TBKKT_INSPECTOR_ITEM_TITLE_CLASS }, i18n.posttypeOverlayCloseTriggerClass ),
						tbkktCopyableCodeRender( {
							Button,
							text: closeClass,
							i18n,
							className: 'tbkkt-overlay-meta-box-class',
						} )
					)
					: el( 'p', { className: 'description' }, i18n.posttypeOverlayExternalTriggerClassesSaveFirst )
			)
		)
	}

	registerPlugin( 'tbkkt-overlay-document-settings', {
		render: OverlayDocumentSettingsPanel,
		icon: null,
	} )
} )( window.wp )