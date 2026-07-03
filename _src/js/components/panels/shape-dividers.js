// --------------------------------------------------
//	Components: Panels: Shape dividers
// --------------------------------------------------


import { tbkktColorControlRenderRow } from '../controls/color.js'
import { tbkktRangeNumberUnitControlRender } from '../controls/range-number-unit.js'
import { tbkktResetControlLinkRender } from '../controls/reset-control-link.js'
import { tbkktMediaControlRenderSlot } from '../controls/media.js'
import { tbkktVisualOptionDropdownRender } from '../controls/visual-option-dropdown.js'
import {
	tbkktShapeDividersPresetSlugs,
	tbkktShapeDividersResolvePresetSlug,
	tbkktShapeDividersBuildPresetSvgBySlug,
	tbkktShapeDividersReadSvgFromUrl,
} from '../shared/shape-dividers.js'
import {
	TBKKT_INSPECTOR_PANEL_GROUP_STYLES,
	tbkktInspectorPanelWrapSlotContent,
} from '../../infrastructure/inspector-panel-group.js'


const { __ } = window.wp.i18n
const tbkktShapeDividersPanelBuildResolvedApis = () => {
	const components = window.wp && window.wp.components
		? window.wp.components
		: {}
	const blockEditor = window.wp && window.wp.blockEditor
		? window.wp.blockEditor
		: {}
	const elementApi = window.wp && window.wp.element
		? window.wp.element
		: {}
	return {
		PanelBody: components.PanelBody,
		Button: components.Button,
		Dropdown: components.Dropdown,
		RangeControl: components.RangeControl,
		ToggleControl: components.ToggleControl,
		ColorPalette: components.ColorPalette,
		MediaUpload: blockEditor.MediaUpload,
		MediaUploadCheck: blockEditor.MediaUploadCheck,
		InspectorControls: blockEditor.InspectorControls,
		el: elementApi.createElement,
		Fragment: elementApi.Fragment,
		RawHTML: elementApi.RawHTML,
	}
}

const tbkktShapeDividersPanelHasText = ( value ) => String( value || '' ).trim() !== ''

const tbkktShapeDividersPanelBuildShapePresetI18nKey = ( slug ) => 'panelShapeDividersPreset' + String( slug || '' ).split( '-' ).map( ( part ) =>
	part.charAt( 0 ).toUpperCase() + part.slice( 1 )
).join( '' )

const TBKKT_SHAPE_DIVIDERS_PANEL_PRESET_LABEL_FALLBACK = {
	tilt: __( 'Tilt', 'tms-block-kit' ),
	'tilt-opacity': __( 'Tilt Opacity', 'tms-block-kit' ),
	triangle: __( 'Triangle', 'tms-block-kit' ),
	'triangle-opacity': __( 'Triangle Opacity', 'tms-block-kit' ),
	'triangle-asymmetrical': __( 'Triangle Asymmetrical', 'tms-block-kit' ),
	triangles: __( 'Triangles', 'tms-block-kit' ),
	'triangle-curved': __( 'Triangle Curved', 'tms-block-kit' ),
	curve: __( 'Curve', 'tms-block-kit' ),
	'curve-asymmetrical': __( 'Curve Asymmetrical', 'tms-block-kit' ),
	'curve-reverse': __( 'Curve Reverse', 'tms-block-kit' ),
	'curve-asymmetrical-reverse': __( 'Curve Asymmetrical Reverse', 'tms-block-kit' ),
	curves: __( 'Curves', 'tms-block-kit' ),
	'curves-opacity': __( 'Curves Opacity', 'tms-block-kit' ),
}

const tbkktShapeDividersPanelResolvePaletteHex = ( palette, slug ) => {
	if ( ! slug ) return undefined
	const entry = palette.find( ( c ) => c && c.slug === slug )
	return entry && entry.color
		? entry.color
		: undefined
}

const tbkktShapeDividersPanelResolveSlugFromPickerValue = ( palette, newColor ) => {
	if ( ! newColor ) return ''
	const s = String( newColor )
	const varMatch = s.match( /--wp--preset--color--([a-z0-9-]+)/i )
	if ( varMatch ) return varMatch[ 1 ]
	const lower = s.toLowerCase()
	const entry = palette.find( ( c ) => c && String( c.color ).toLowerCase() === lower )
	return entry && entry.slug
		? entry.slug
		: ''
}

const tbkktShapeDividersPanelGetMediaNameFromUrl = ( url, fallback ) => {
	const raw = String( url || '' ).trim()
	if ( ! raw ) return fallback
	const clean = raw.split( '?' )[ 0 ]
	const parts = clean.split( '/' )
	const file = parts.length
		? parts[ parts.length - 1 ]
		: ''
	return file || fallback
}

const tbkktShapeDividersPanelIsInUse = ( attributes ) => {
	const tbkktShapeDividersPanelIsDividerUsed = ( placement ) => {
		const isTop = placement === 'top'
		const typeKey = isTop
			? 'dividerTopType'
			: 'dividerBottomType'
		const customKey = isTop
			? 'dividerTopCustomSvg'
			: 'dividerBottomCustomSvg'
		const colorSlugKey = isTop
			? 'dividerTopColorSlug'
			: 'dividerBottomColorSlug'
		const widthKey = isTop
			? 'dividerTopWidth'
			: 'dividerBottomWidth'
		const heightKey = isTop
			? 'dividerTopHeight'
			: 'dividerBottomHeight'
		const flipKey = isTop
			? 'dividerTopFlip'
			: 'dividerBottomFlip'
		const invertKey = isTop
			? 'dividerTopInvert'
			: 'dividerBottomInvert'
		return ( attributes[ typeKey ] || 'none' ) !== 'none'
			|| tbkktShapeDividersPanelHasText( attributes[ customKey ] )
			|| tbkktShapeDividersPanelHasText( attributes[ colorSlugKey ] )
			|| typeof attributes[ widthKey ] === 'number'
			|| typeof attributes[ heightKey ] === 'number'
			|| !! attributes[ flipKey ]
			|| !! attributes[ invertKey ]
	}
	return tbkktShapeDividersPanelIsDividerUsed( 'top' ) || tbkktShapeDividersPanelIsDividerUsed( 'bottom' )
}

export const tbkktShapeDividersPanelRender = ( { attributes, setAttributes, themeColors, i18n, initialOpen, inspectorGroup } ) => {
	const {
		PanelBody,
		Button,
		Dropdown,
		RangeControl,
		ToggleControl,
		ColorPalette,
		MediaUpload,
		MediaUploadCheck,
		InspectorControls,
		el,
		Fragment,
		RawHTML,
	} = tbkktShapeDividersPanelBuildResolvedApis()
	if ( ! PanelBody || ! Button || ! Dropdown || ! RangeControl || ! ToggleControl || ! ColorPalette || ! MediaUpload || ! MediaUploadCheck || ! el || ! Fragment || ! RawHTML ) return null

	const resolvedInitialOpen = typeof initialOpen === 'boolean'
		? initialOpen
		: tbkktShapeDividersPanelIsInUse( attributes )

	const units = [ 'px', 'em', 'rem', '%', 'vw', 'vh' ]
	const resetLabel = i18n.reset
	const removeMediaLabel = i18n.removeMedia

	const tbkktShapeDividersPanelBuildShapePresetLabel = ( slug ) => {
		const key = tbkktShapeDividersPanelBuildShapePresetI18nKey( slug )
		return i18n[ key ] || TBKKT_SHAPE_DIVIDERS_PANEL_PRESET_LABEL_FALLBACK[ slug ] || slug
	}

	const tbkktShapeDividersPanelBuildShapeTypeOptions = [
		{ value: 'none', label: i18n.none },
		...tbkktShapeDividersPresetSlugs.map( ( value ) => ( { value, label: tbkktShapeDividersPanelBuildShapePresetLabel( value ) } ) ),
		{ value: 'custom', label: i18n.customSvg },
	]

	const tbkktShapeDividersPanelRenderDividerControls = ( placement ) => {
		const isTop = placement === 'top'
		const typeKey = isTop
			? 'dividerTopType'
			: 'dividerBottomType'
		const customKey = isTop
			? 'dividerTopCustomSvg'
			: 'dividerBottomCustomSvg'
		const customIdKey = isTop
			? 'dividerTopCustomSvgId'
			: 'dividerBottomCustomSvgId'
		const customUrlKey = isTop
			? 'dividerTopCustomSvgUrl'
			: 'dividerBottomCustomSvgUrl'
		const colorSlugKey = isTop
			? 'dividerTopColorSlug'
			: 'dividerBottomColorSlug'
		const dividerColorSlug = attributes[ colorSlugKey ] || ''
		const dividerColorPickerValue = tbkktShapeDividersPanelResolvePaletteHex( themeColors, dividerColorSlug )
		const widthValueKey = isTop
			? 'dividerTopWidth'
			: 'dividerBottomWidth'
		const widthUnitKey = isTop
			? 'dividerTopWidthUnit'
			: 'dividerBottomWidthUnit'
		const heightValueKey = isTop
			? 'dividerTopHeight'
			: 'dividerBottomHeight'
		const heightUnitKey = isTop
			? 'dividerTopHeightUnit'
			: 'dividerBottomHeightUnit'
		const flipKey = isTop
			? 'dividerTopFlip'
			: 'dividerBottomFlip'
		const invertKey = isTop
			? 'dividerTopInvert'
			: 'dividerBottomInvert'
		const dividerType = attributes[ typeKey ] || 'none'
		const activePreset = tbkktShapeDividersResolvePresetSlug( dividerType )
		const tbkktShapeDividersPanelBuildVisualOptions = tbkktShapeDividersPanelBuildShapeTypeOptions.filter( ( option ) => option.value !== 'custom' )
		const activeTypeOption = tbkktShapeDividersPanelBuildShapeTypeOptions.find( ( option ) => option.value === dividerType )
		const activeTypeLabel = activeTypeOption
			? activeTypeOption.label
			: i18n.none
		const activePreviewSvg = dividerType !== 'none' && dividerType !== 'custom'
			? tbkktShapeDividersBuildPresetSvgBySlug( dividerType )
			: ''
		const customSvgUrl = attributes[ customUrlKey ] || ''
		const customSvgName = tbkktShapeDividersPanelGetMediaNameFromUrl( customSvgUrl, i18n.selectedSvg )

		const tbkktShapeDividersPanelHandleCustomSvgSelect = ( media ) => {
			const id = media && media.id
				? Number( media.id )
				: 0
			const url = media && media.url
				? String( media.url )
				: ''
			const mime = media && media.mime
				? String( media.mime ).toLowerCase()
				: ''
			const isSvgFile = mime === 'image/svg+xml' || /\.svg(?:\?.*)?$/i.test( url )
			if ( ! isSvgFile || ! url ) {
				setAttributes( {
					[ customIdKey ]: undefined,
					[ customUrlKey ]: '',
					[ customKey ]: '',
				} )
				return
			}
			setAttributes( {
				[ customIdKey ]: id || undefined,
				[ customUrlKey ]: url,
			} )
			tbkktShapeDividersReadSvgFromUrl(
				url,
				( markup ) => setAttributes( { [ customKey ]: markup } ),
				() => setAttributes( { [ customKey ]: '' } )
			)
		}
		const tbkktShapeDividersPanelHandleCustomSvgClear = () => setAttributes( {
			[ customIdKey ]: undefined,
			[ customUrlKey ]: '',
			[ customKey ]: '',
		} )
		const tbkktShapeDividersPanelHasCustomSvgMedia = tbkktShapeDividersPanelHasText( customSvgUrl )
		const tbkktShapeDividersPanelSetCustomSvgLabel = i18n.setCustomSvg
		const tbkktShapeDividersPanelRenderCustomSvgMediaControl = tbkktMediaControlRenderSlot( {
			el,
			Button,
			MediaUpload,
			MediaUploadCheck,
			className: 'tbkkt-panel-shape-dividers-media',
			onSelect: tbkktShapeDividersPanelHandleCustomSvgSelect,
			allowedTypes: [ 'image/svg+xml', 'image' ],
			mediaId: attributes[ customIdKey ],
			mediaUrl: tbkktShapeDividersPanelHasCustomSvgMedia ? customSvgUrl : '',
			displayName: customSvgName,
			onRemove: tbkktShapeDividersPanelHandleCustomSvgClear,
			selectLabel: tbkktShapeDividersPanelSetCustomSvgLabel,
			resetLabel: removeMediaLabel,
		} )

		const tbkktShapeDividersPanelSelectSvgLabel = i18n.customSvg
		const tbkktShapeDividersPanelBuildToggleLabel = dividerType === 'none'
			? i18n.selectShape
			: ( dividerType === 'custom' ? i18n.customSvg : activeTypeLabel )
		const tbkktShapeDividersPanelBuildToggleStateClass = dividerType === 'none' || ( dividerType === 'custom' && ! tbkktShapeDividersPanelHasCustomSvgMedia )
			? ' is-empty'
			: ' has-shape'
		const tbkktShapeDividersPanelBuildVisualDropdownItems = tbkktShapeDividersPanelBuildVisualOptions.map( ( option ) => {
			const previewSvg = option.value !== 'none'
				? tbkktShapeDividersBuildPresetSvgBySlug( option.value )
				: ''
			const isActive = option.value === 'none'
				? dividerType === 'none'
				: activePreset === option.value
			return {
				key: String( option.value ),
				tooltip: option.label,
				isActive,
				mode: option.value === 'none' ? 'text' : 'preview',
				text: option.value === 'none' ? i18n.none : undefined,
				previewHtml: option.value === 'none' ? undefined : previewSvg,
				onSelect: () => setAttributes( { [ typeKey ]: option.value } ),
			}
		} )
		const tbkktShapeDividersPanelBuildVisualDropdownTrailing = [
			{
				key: 'custom-svg',
				tooltip: tbkktShapeDividersPanelSelectSvgLabel,
				isActive: dividerType === 'custom',
				mode: 'text',
				text: i18n.customSvg,
				onSelect: () => setAttributes( { [ typeKey ]: 'custom' } ),
			},
		]
		return el(
			'div',
			{ className: 'tbkkt-panel-shape-dividers-placement tbkkt-panel-shape-dividers-placement-' + placement },
			tbkktVisualOptionDropdownRender( {
				el,
				Dropdown,
				Button,
				RawHTML,
				className: 'tbkkt-panel-shape-dividers-visual-option-dropdown',
				popoverProps: { placement: 'bottom-start' },
				menuAriaLabel: i18n.typeOptions,
				items: tbkktShapeDividersPanelBuildVisualDropdownItems,
				trailingItems: tbkktShapeDividersPanelBuildVisualDropdownTrailing,
				toggle: {
					ariaLabel: tbkktShapeDividersPanelBuildToggleLabel,
					stateClassName: tbkktShapeDividersPanelBuildToggleStateClass,
					renderBody: () =>
						dividerType === 'custom'
							? el( 'span', { className: 'tbkkt-control-visual-option-dropdown-toggle-text' }, tbkktShapeDividersPanelBuildToggleLabel )
							: activePreviewSvg
								? el( 'span', { className: 'tbkkt-control-visual-option-dropdown-toggle-preview', 'aria-hidden': 'true' }, el( RawHTML, null, activePreviewSvg ) )
								: el( 'span', { className: 'tbkkt-control-visual-option-dropdown-toggle-text' }, tbkktShapeDividersPanelBuildToggleLabel ),
				},
			} ),
			dividerType !== 'none'
				? el( Fragment, null,
					dividerType === 'custom'
						? el( Fragment, null,
							tbkktShapeDividersPanelRenderCustomSvgMediaControl,
							el(
								'p',
								{ className: 'tbkkt-inspector-help' },
								i18n.panelShapeDividersSvgHint
							)
						)
						: null,
					tbkktColorControlRenderRow( {
						el,
						Button,
						Dropdown,
						ColorPalette,
						className: 'tbkkt-panel-shape-dividers-color',
						colors: themeColors,
						valueHex: dividerColorPickerValue,
						buttonLabel: i18n.color,
						resetLabel,
						onChange: ( newColor ) => {
							if ( ! newColor ) {
								setAttributes( { [ colorSlugKey ]: '' } )
								return
							}
							const slug = tbkktShapeDividersPanelResolveSlugFromPickerValue( themeColors, newColor )
							setAttributes( { [ colorSlugKey ]: slug } )
						},
						onReset: () => setAttributes( { [ colorSlugKey ]: '' } ),
					} ),
					tbkktRangeNumberUnitControlRender( {
						el,
						RangeControl,
						label: i18n.width,
						value: typeof attributes[ widthValueKey ] === 'number' ? attributes[ widthValueKey ] : undefined,
						min: 0,
						max: 2000,
						step: 1,
						onValueChange: ( nextValue ) => setAttributes( { [ widthValueKey ]: nextValue } ),
						unit: attributes[ widthUnitKey ] || '%',
						onUnitChange: ( unit ) => setAttributes( { [ widthUnitKey ]: unit } ),
						units,
						className: 'tbkkt-panel-shape-dividers-width',
					} ),
					typeof attributes[ widthValueKey ] === 'number'
						? tbkktResetControlLinkRender( {
							el,
							Button,
							className: 'tbkkt-panel-shape-dividers-width-reset',
							label: resetLabel,
							onClick: () => setAttributes( { [ widthValueKey ]: undefined } ),
						} )
						: null,
					tbkktRangeNumberUnitControlRender( {
						el,
						RangeControl,
						label: i18n.height,
						value: typeof attributes[ heightValueKey ] === 'number' ? attributes[ heightValueKey ] : undefined,
						min: 0,
						max: 2000,
						step: 1,
						onValueChange: ( nextValue ) => setAttributes( { [ heightValueKey ]: nextValue } ),
						unit: attributes[ heightUnitKey ] || 'px',
						onUnitChange: ( unit ) => setAttributes( { [ heightUnitKey ]: unit } ),
						units,
						className: 'tbkkt-panel-shape-dividers-height',
					} ),
					typeof attributes[ heightValueKey ] === 'number'
						? tbkktResetControlLinkRender( {
							el,
							Button,
							className: 'tbkkt-panel-shape-dividers-height-reset',
							label: resetLabel,
							onClick: () => setAttributes( { [ heightValueKey ]: undefined } ),
						} )
						: null,
					el( ToggleControl, {
						className: 'tbkkt-panel-shape-dividers-flip',
						label: i18n.panelShapeDividersFlipH,
						__next40pxDefaultSize: true,
						__nextHasNoMarginBottom: true,
						checked: !! attributes[ flipKey ],
						onChange: ( value ) => setAttributes( { [ flipKey ]: !! value } ),
					} ),
					el( ToggleControl, {
						className: 'tbkkt-panel-shape-dividers-invert',
						label: i18n.panelShapeDividersInvertV,
						__next40pxDefaultSize: true,
						__nextHasNoMarginBottom: true,
						checked: !! attributes[ invertKey ],
						onChange: ( value ) => setAttributes( { [ invertKey ]: !! value } ),
					} )
				)
				: null
		)
	}

	const panelInner = el(
		PanelBody,
		{ title: i18n.panelShapeDividers, initialOpen: resolvedInitialOpen, className: 'tbkkt-panel tbkkt-panel-shape-dividers' },
		el(
			'div',
			{ className: 'tbkkt-panel-shape-dividers' },
		el( 'p', { className: 'tbkkt-inspector-item-title' }, i18n.top ),
		tbkktShapeDividersPanelRenderDividerControls( 'top' ),
		el( 'hr', {} ),
		el( 'p', { className: 'tbkkt-inspector-item-title' }, i18n.bottom ),
			tbkktShapeDividersPanelRenderDividerControls( 'bottom' )
		)
	)

	return tbkktInspectorPanelWrapSlotContent(
		el,
		InspectorControls,
		TBKKT_INSPECTOR_PANEL_GROUP_STYLES,
		inspectorGroup,
		panelInner
	)
}