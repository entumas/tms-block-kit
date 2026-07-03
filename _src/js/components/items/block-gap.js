// --------------------------------------------------
//	Components: Items: Block Gap
// --------------------------------------------------


import { tbkktAxesLinkToggleControlRender } from '../controls/axes-link-toggle.js'
import { tbkktRangeNumberUnitControlRender } from '../controls/range-number-unit.js'
import { tbkktResetControlLinkRender } from '../controls/reset-control-link.js'
import { tbkktInlineIconsBuildElement } from '../../tools/inline-icons.js'
import {
	tbkktResponsiveEnginePanelBodyClassName,
	tbkktResponsiveEngineUsePreviewDevice,
} from '../../infrastructure/responsive-engine.js'
import {
	tbkktStyleValueFormatLength,
	tbkktStyleValueParseLength,
	tbkktStyleValueSanitizeLength,
} from '../../utils/style-values.js'


//	Public API --------------------

export const tbkktBlockGapDefaultAttrMap = Object.freeze( {
	blockGap: 'blockGap',
	blockGapTablet: 'blockGapTablet',
	blockGapMobile: 'blockGapMobile',
	blockGapRow: 'blockGapRow',
	blockGapRowTablet: 'blockGapRowTablet',
	blockGapRowMobile: 'blockGapRowMobile',
	blockGapColumn: 'blockGapColumn',
	blockGapColumnTablet: 'blockGapColumnTablet',
	blockGapColumnMobile: 'blockGapColumnMobile',
} )


//	Internal helpers --------------------

const BLOCK_GAP_UNITS = [ 'px', '%', 'em', 'rem', 'vw', 'vh' ]
const BLOCK_GAP_PRESET_PREFIX = 'var:preset|spacing|'
const BLOCK_GAP_DEFAULT_PRESET_SLUGS = [ '20', '30', '40', '50', '60', '70', '80' ]

const tbkktBlockGapIsPresetRef = ( raw ) =>
	String( raw || '' ).startsWith( BLOCK_GAP_PRESET_PREFIX )

const tbkktBlockGapIsCustomCss = ( raw ) =>
	tbkktStyleValueSanitizeLength( raw ) !== ''

const tbkktBlockGapGetPresetSlug = ( raw ) =>
	tbkktBlockGapIsPresetRef( raw )
		? String( raw ).slice( BLOCK_GAP_PRESET_PREFIX.length )
		: ''

const tbkktBlockGapBuildPresetRef = ( slug ) =>
	BLOCK_GAP_PRESET_PREFIX + slug

const tbkktBlockGapNormalizeCssOnly = ( raw ) =>
	tbkktStyleValueSanitizeLength( raw )

const tbkktBlockGapResolveValueToCss = ( raw ) => {
	if ( ! raw ) return ''
	if ( tbkktBlockGapIsPresetRef( raw ) ) {
		const slug = tbkktBlockGapGetPresetSlug( raw )
		return slug
			? `var(--wp--preset--spacing--${ slug })`
			: ''
	}
	return tbkktBlockGapNormalizeCssOnly( raw )
}

const tbkktBlockGapHasAnyValue = ( raw ) =>
	tbkktBlockGapIsPresetRef( raw ) || tbkktBlockGapIsCustomCss( raw )

const tbkktBlockGapParseSizeValue = ( value ) => {
	const parsed = tbkktStyleValueParseLength( value )
	if ( ! parsed ) return { number: undefined, unit: 'px' }
	return parsed
}

const tbkktBlockGapFormatSizeValue = ( number, unit ) =>
	tbkktStyleValueFormatLength( number, unit )

const tbkktBlockGapReadValues = ( attributes, device, attrMap ) => {
	const suffix = device === 'tablet'
		? 'Tablet'
		: ( device === 'mobile' ? 'Mobile' : '' )
	const blockGapKey = attrMap[ 'blockGap' + suffix ]
	const blockGapRowKey = attrMap[ 'blockGapRow' + suffix ]
	const blockGapColumnKey = attrMap[ 'blockGapColumn' + suffix ]
	return {
		blockGapKey,
		blockGapRowKey,
		blockGapColumnKey,
		blockGap: String( ( attributes && attributes[ blockGapKey ] ) || '' ),
		blockGapRow: String( ( attributes && attributes[ blockGapRowKey ] ) || '' ),
		blockGapColumn: String( ( attributes && attributes[ blockGapColumnKey ] ) || '' ),
	}
}

const tbkktBlockGapDeviceHasValue = ( attributes, device, attrMap ) => {
	const values = tbkktBlockGapReadValues( attributes, device, attrMap )
	return tbkktBlockGapHasAnyValue( values.blockGap )
		|| tbkktBlockGapHasAnyValue( values.blockGapRow )
		|| tbkktBlockGapHasAnyValue( values.blockGapColumn )
}

const tbkktBlockGapGetPresets = () => {
	const fallback = BLOCK_GAP_DEFAULT_PRESET_SLUGS.map( ( slug ) => ( { slug, name: slug } ) )
	if ( ! window.wp || ! window.wp.data || ! window.wp.data.select ) return fallback
	const store = window.wp.data.select( 'core/block-editor' )
	if ( ! store || typeof store.getSettings !== 'function' ) return fallback
	const editorSettings = store.getSettings()
	const theme =
		editorSettings &&
		editorSettings.spacing &&
		editorSettings.spacing.spacingSizes &&
		editorSettings.spacing.spacingSizes.theme
	if ( ! Array.isArray( theme ) || ! theme.length ) return fallback
	const out = []
	theme.forEach( ( item ) => {
		if ( ! item || typeof item !== 'object' ) return
		const slug = String( item.slug || '' ).toLowerCase().replace( /[^a-z0-9-]/g, '' )
		if ( ! slug ) return
		out.push( { slug, name: String( item.name || item.title || slug ) } )
	} )
	return out.length > 0
		? out
		: fallback
}

const tbkktBlockGapPresetToIndex = ( raw, presets ) => {
	if ( ! tbkktBlockGapIsPresetRef( raw ) ) return 0
	const slug = tbkktBlockGapGetPresetSlug( raw )
	const idx = presets.findIndex( ( p ) => p.slug === slug )
	return idx === -1
		? 0
		: idx + 1
}

const tbkktBlockGapIndexToPresetRef = ( index, presets ) => {
	if ( ! index || index <= 0 ) return ''
	const slug = presets[ index - 1 ] && presets[ index - 1 ].slug
	return slug
		? tbkktBlockGapBuildPresetRef( slug )
		: ''
}

const tbkktBlockGapBuildMarks = ( presets ) =>
	[ { value: 0 }, ...presets.map( ( _, idx ) => ( { value: idx + 1 } ) ) ]

const tbkktBlockGapRenderAxisControl = ( {
	el,
	RangeControl,
	Button,
	settingsIcon,
	axisClass,
	presets,
	attrKey,
	value,
	setAttributes,
} ) => {
	const isCustomMode = tbkktBlockGapIsCustomCss( value )
	const marks = tbkktBlockGapBuildMarks( presets )
	const parsedCustom = tbkktBlockGapParseSizeValue( value )
	const presetSlider = el( RangeControl, {
		hideLabelFromVision: true,
		className: 'spacing-sizes-control__range-control',
		value: tbkktBlockGapPresetToIndex( value, presets ),
		min: 0,
		max: presets.length,
		step: 1,
		marks,
		withInputField: false,
		__next40pxDefaultSize: true,
		__nextHasNoMarginBottom: true,
		renderTooltipContent: ( raw ) => {
			const n = Math.round( Number( raw ) )
			if ( ! n ) return ''
			return ( presets[ n - 1 ] && presets[ n - 1 ].name ) || String( n )
		},
		onChange: ( nextValue ) => {
			const snapped = Math.max( 0, Math.min( presets.length, Math.round( nextValue ) ) )
			setAttributes( { [ attrKey ]: tbkktBlockGapIndexToPresetRef( snapped, presets ) } )
		},
	} )

	const customControl = tbkktRangeNumberUnitControlRender( {
		el,
		RangeControl,
		label: '',
		value: parsedCustom.number,
		min: 0,
		max: 300,
		step: 1,
		onValueChange: ( nextNumber ) => setAttributes( {
			[ attrKey ]: tbkktBlockGapFormatSizeValue( nextNumber, parsedCustom.unit ),
		} ),
		unit: parsedCustom.unit,
		onUnitChange: ( nextUnit ) => setAttributes( {
			[ attrKey ]: typeof parsedCustom.number === 'number'
				? tbkktBlockGapFormatSizeValue( parsedCustom.number, nextUnit )
				: '',
		} ),
		units: BLOCK_GAP_UNITS,
		className: 'tbkkt-block-gap-item-range-unit',
	} )

	const gapAxisIcon =
		String( axisClass || '' ).trim() === 'is-column'
			? 'tbkkt-inspector-icon-spacing-horizontal'
			: 'tbkkt-inspector-icon-spacing-vertical'

	return el(
		'div',
		{ className: 'tbkkt-block-gap-item-axis-row' },
		el( 'span', {
			className: 'tbkkt-inspector-icon-marker ' + gapAxisIcon,
			'aria-hidden': 'true',
		} ),
		el(
			'div',
			{ className: 'tbkkt-block-gap-item-axis-main' },
			isCustomMode ? customControl : presetSlider
		),
		el( Button, {
			className: 'components-button is-compact tbkkt-block-gap-item-custom-toggle',
			variant: 'tertiary',
			size: 'small',
			icon: settingsIcon || undefined,
			'aria-label': 'Custom value',
			onClick: () => {
				if ( isCustomMode ) {
					setAttributes( { [ attrKey ]: '' } )
				} else {
					setAttributes( { [ attrKey ]: '0px' } )
				}
			},
		} )
	)
}


//	Surface helper --------------------

export const tbkktBlockGapItemBuildSurface = ( attributes, attrMap = tbkktBlockGapDefaultAttrMap ) => {
	const map = { ...tbkktBlockGapDefaultAttrMap, ...attrMap }
	const classes = []
	const style = {}

	const deviceMap = [
		{ attrSuffix: '', classSuffix: '', varSuffix: '' },
		{ attrSuffix: 'Tablet', classSuffix: '-tablet', varSuffix: '--tablet' },
		{ attrSuffix: 'Mobile', classSuffix: '-mobile', varSuffix: '--mobile' },
	]

	deviceMap.forEach( ( { attrSuffix, classSuffix, varSuffix } ) => {
		const keyGap = map[ 'blockGap' + attrSuffix ]
		const keyRow = map[ 'blockGapRow' + attrSuffix ]
		const keyCol = map[ 'blockGapColumn' + attrSuffix ]

		const hasRow = tbkktBlockGapHasAnyValue( attributes && attributes[ keyRow ] )
		const hasCol = tbkktBlockGapHasAnyValue( attributes && attributes[ keyCol ] )

		if ( hasRow || hasCol ) {
			if ( hasRow ) classes.push( 'tbkkt-has-block-row-gap' + classSuffix )
			if ( hasCol ) classes.push( 'tbkkt-has-block-column-gap' + classSuffix )
		} else if ( tbkktBlockGapHasAnyValue( attributes && attributes[ keyGap ] ) ) {
			classes.push( 'tbkkt-has-block-gap' + classSuffix )
		}

		const row = tbkktBlockGapResolveValueToCss( attributes && attributes[ keyRow ] )
		const col = tbkktBlockGapResolveValueToCss( attributes && attributes[ keyCol ] )
		if ( row || col ) {
			if ( row ) style[ `--tbkkt--block-gap--row-gap${ varSuffix }` ] = row
			if ( col ) style[ `--tbkkt--block-gap--column-gap${ varSuffix }` ] = col
		} else {
			const gap = tbkktBlockGapResolveValueToCss( attributes && attributes[ keyGap ] )
			if ( gap ) style[ `--tbkkt--block-gap--gap${ varSuffix }` ] = gap
		}
	} )

	return { classes, style }
}


//	Item render --------------------

export const tbkktBlockGapItemRender = ( {
	i18n,
	clientId,
	attributes,
	setAttributes,
	attrMap,
	panelId,
} ) => {
	const elementApi = window.wp && window.wp.element
		? window.wp.element
		: {}
	const resolvedEl = elementApi.createElement
	const resolvedFragment = elementApi.Fragment
	const resolvedUseState = elementApi.useState
	const components = window.wp && window.wp.components
		? window.wp.components
		: {}
	const blockEditor = window.wp && window.wp.blockEditor
		? window.wp.blockEditor
		: {}
	const resolvedRangeControl = components.RangeControl
	const resolvedButton = components.Button
	const resolvedTooltip = components.Tooltip
	const resolvedToolsPanelItem =
		blockEditor.__experimentalToolsPanelItem ||
		blockEditor.ToolsPanelItem ||
		components.__experimentalToolsPanelItem ||
		components.ToolsPanelItem

	if (
		! resolvedEl || ! resolvedFragment ||
		! resolvedUseState || ! resolvedRangeControl || ! resolvedButton
	) return null

	const map = { ...tbkktBlockGapDefaultAttrMap, ...attrMap }
	const resolvedPanelId = panelId || clientId || 'tbkkt-dimensions'
	const itemName = map.blockGap || 'tbkkt-block-gap'

	const previewDevice = tbkktResponsiveEngineUsePreviewDevice()
	const gapValues = tbkktBlockGapReadValues( attributes, previewDevice, map )

	const [ isBlockGapUnlinked, setIsBlockGapUnlinked ] = resolvedUseState(
		!! ( gapValues.blockGapRow || gapValues.blockGapColumn )
	)

	const presets = tbkktBlockGapGetPresets()
	const marks = tbkktBlockGapBuildMarks( presets )
	const settingsIcon = tbkktInlineIconsBuildElement( 'settings' )

	const blockGapIsCustom = tbkktBlockGapIsCustomCss( gapValues.blockGap )
	const blockGapParsedCustom = tbkktBlockGapParseSizeValue( gapValues.blockGap )

	const blockGapPresetSlider = resolvedEl( resolvedRangeControl, {
		hideLabelFromVision: true,
		className: 'spacing-sizes-control__range-control',
		value: tbkktBlockGapPresetToIndex( gapValues.blockGap, presets ),
		min: 0,
		max: presets.length,
		step: 1,
		marks,
		withInputField: false,
		__next40pxDefaultSize: true,
		__nextHasNoMarginBottom: true,
		renderTooltipContent: ( raw ) => {
			const n = Math.round( Number( raw ) )
			if ( ! n ) return ''
			return ( presets[ n - 1 ] && presets[ n - 1 ].name ) || String( n )
		},
		onChange: ( nextValue ) => {
			const snapped = Math.max( 0, Math.min( presets.length, Math.round( nextValue ) ) )
			setAttributes( { [ gapValues.blockGapKey ]: tbkktBlockGapIndexToPresetRef( snapped, presets ) } )
		},
	} )

	const blockGapCustomControl = tbkktRangeNumberUnitControlRender( {
		el: resolvedEl,
		RangeControl: resolvedRangeControl,
		label: '',
		ariaLabel: i18n.itemBlockGapLabel,
		value: blockGapParsedCustom.number,
		min: 0,
		max: 300,
		step: 1,
		onValueChange: ( nextNumber ) => setAttributes( {
			[ gapValues.blockGapKey ]: tbkktBlockGapFormatSizeValue( nextNumber, blockGapParsedCustom.unit ),
		} ),
		unit: blockGapParsedCustom.unit,
		onUnitChange: ( nextUnit ) => setAttributes( {
			[ gapValues.blockGapKey ]: typeof blockGapParsedCustom.number === 'number'
				? tbkktBlockGapFormatSizeValue( blockGapParsedCustom.number, nextUnit )
				: '',
		} ),
		units: BLOCK_GAP_UNITS,
		className: 'tbkkt-block-gap-item-range-unit',
	} )

	const blockGapLinkedControl = resolvedEl(
		'div',
		{ className: 'tbkkt-block-gap-item-linked-row' },
		resolvedEl(
			'div',
			{ className: 'tbkkt-block-gap-item-linked-main' },
			blockGapIsCustom ? blockGapCustomControl : blockGapPresetSlider
		),
		resolvedEl( resolvedButton, {
			className: 'components-button is-compact tbkkt-block-gap-item-custom-toggle'
				+ ( blockGapIsCustom ? ' is-active' : '' ),
			variant: 'tertiary',
			size: 'small',
			icon: settingsIcon || undefined,
			'aria-label': 'Custom value',
			onClick: () => {
				if ( blockGapIsCustom ) {
					setAttributes( { [ gapValues.blockGapKey ]: '' } )
				} else {
					setAttributes( { [ gapValues.blockGapKey ]: '0px' } )
				}
			},
		} )
	)

	const blockGapAxesControl = resolvedEl(
		'div',
		{ className: 'tbkkt-block-gap-item-axes-controls' },
		tbkktBlockGapRenderAxisControl( {
			el: resolvedEl,
			RangeControl: resolvedRangeControl,
			Button: resolvedButton,
			settingsIcon,
			axisClass: 'is-row',
			presets,
			attrKey: gapValues.blockGapRowKey,
			value: gapValues.blockGapRow,
			setAttributes,
		} ),
		tbkktBlockGapRenderAxisControl( {
			el: resolvedEl,
			RangeControl: resolvedRangeControl,
			Button: resolvedButton,
			settingsIcon,
			axisClass: 'is-column',
			presets,
			attrKey: gapValues.blockGapColumnKey,
			value: gapValues.blockGapColumn,
			setAttributes,
		} )
	)

	const blockGapAxesLinkLabel = isBlockGapUnlinked
		? i18n.itemBlockGapAxesLinkTooltipLinked
		: i18n.itemBlockGapAxesLinkTooltipPerAxis

	const blockGapLinkButton = tbkktAxesLinkToggleControlRender( {
		el: resolvedEl,
		Button: resolvedButton,
		Tooltip: resolvedTooltip,
		isPerAxis: isBlockGapUnlinked,
		ariaLabel: blockGapAxesLinkLabel,
		tooltipText: blockGapAxesLinkLabel,
		onClick: () => {
			if ( isBlockGapUnlinked ) {
				const seed = gapValues.blockGapRow || gapValues.blockGapColumn || ''
				setIsBlockGapUnlinked( false )
				setAttributes( {
					[ gapValues.blockGapKey ]: seed,
					[ gapValues.blockGapRowKey ]: '',
					[ gapValues.blockGapColumnKey ]: '',
				} )
			} else {
				const seed = gapValues.blockGap || ''
				setIsBlockGapUnlinked( true )
				setAttributes( {
					[ gapValues.blockGapKey ]: '',
					[ gapValues.blockGapRowKey ]: seed,
					[ gapValues.blockGapColumnKey ]: seed,
				} )
			}
		},
	} )

	const blockSpacingControls = resolvedEl(
		'div',
		{ className: tbkktResponsiveEnginePanelBodyClassName( 'tbkkt-block-gap-item-wrap tbkkt-panel-responsive', previewDevice ) },
		resolvedEl(
			'div',
			{ className: 'tbkkt-block-gap-item-header' },
			resolvedEl( 'p', { className: 'tbkkt-inspector-item-title tbkkt-inspector-item-title-device' }, i18n.itemBlockGapLabel ),
			blockGapLinkButton
		),
		isBlockGapUnlinked ? blockGapAxesControl : blockGapLinkedControl,
		( tbkktBlockGapDeviceHasValue( attributes, previewDevice, map ) || isBlockGapUnlinked )
			? tbkktResetControlLinkRender( {
				el: resolvedEl,
				Button: resolvedButton,
				className: 'tbkkt-block-gap-item-reset',
				label: i18n.reset,
				onClick: () => {
					setIsBlockGapUnlinked( false )
					setAttributes( {
						[ gapValues.blockGapKey ]: '',
						[ gapValues.blockGapRowKey ]: '',
						[ gapValues.blockGapColumnKey ]: '',
					} )
				},
			} )
			: null
	)

	if ( ! resolvedToolsPanelItem ) return blockSpacingControls

	return resolvedEl(
		resolvedToolsPanelItem,
		{
			key: itemName,
			name: itemName,
			panelId: resolvedPanelId,
			label: i18n.itemBlockGapLabel,
			hasValue: () => tbkktBlockGapDeviceHasValue( attributes, previewDevice, map ),
			onDeselect: () => {
				setIsBlockGapUnlinked( false )
				setAttributes( {
					[ gapValues.blockGapKey ]: '',
					[ gapValues.blockGapRowKey ]: '',
					[ gapValues.blockGapColumnKey ]: '',
				} )
			},
			isShownByDefault: true,
		},
		blockSpacingControls
	)
}