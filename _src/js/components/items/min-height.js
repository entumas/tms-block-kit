// --------------------------------------------------
//	Components: Items: Minimum Height
// --------------------------------------------------


import { tbkktRangeNumberUnitControlRender } from '../controls/range-number-unit.js'
import { tbkktResetControlLinkRender } from '../controls/reset-control-link.js'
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

export const tbkktMinHeightDefaultAttrMap = Object.freeze( {
	minHeight: 'minHeight',
	minHeightTablet: 'minHeightTablet',
	minHeightMobile: 'minHeightMobile',
} )


//	Internal helpers --------------------

const MIN_HEIGHT_UNITS = [ 'px', '%', 'em', 'rem', 'vw', 'vh' ]

const tbkktMinHeightNormalizeCssOnly = ( raw ) =>
	tbkktStyleValueSanitizeLength( raw )

const tbkktMinHeightParseSizeValue = ( value ) => {
	const parsed = tbkktStyleValueParseLength( value )
	if ( ! parsed ) return { number: undefined, unit: 'px' }
	return parsed
}

const tbkktMinHeightFormatSizeValue = ( number, unit ) =>
	tbkktStyleValueFormatLength( number, unit )

const tbkktMinHeightResolveAttrKey = ( device, attrMap ) => {
	if ( device === 'tablet' ) return attrMap.minHeightTablet
	if ( device === 'mobile' ) return attrMap.minHeightMobile
	return attrMap.minHeight
}


//	Surface helper --------------------

export const tbkktMinHeightItemBuildSurface = ( attributes, attrMap = tbkktMinHeightDefaultAttrMap ) => {
	const map = { ...tbkktMinHeightDefaultAttrMap, ...attrMap }
	const classes = []
	const style = {}

	const desktop = tbkktMinHeightNormalizeCssOnly( attributes && attributes[ map.minHeight ] )
	const tablet = tbkktMinHeightNormalizeCssOnly( attributes && attributes[ map.minHeightTablet ] )
	const mobile = tbkktMinHeightNormalizeCssOnly( attributes && attributes[ map.minHeightMobile ] )

	if ( desktop ) {
		classes.push( 'tbkkt-has-min-height' )
		style[ '--tbkkt--min-height' ] = desktop
	}
	if ( tablet ) {
		classes.push( 'tbkkt-has-min-height-tablet' )
		style[ '--tbkkt--min-height--tablet' ] = tablet
	}
	if ( mobile ) {
		classes.push( 'tbkkt-has-min-height-mobile' )
		style[ '--tbkkt--min-height--mobile' ] = mobile
	}

	return { classes, style }
}


//	Item render --------------------

export const tbkktMinHeightItemRender = ( {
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
	const components = window.wp && window.wp.components
		? window.wp.components
		: {}
	const blockEditor = window.wp && window.wp.blockEditor
		? window.wp.blockEditor
		: {}
	const resolvedRangeControl = components.RangeControl
	const resolvedButton = components.Button
	const resolvedToolsPanelItem =
		blockEditor.__experimentalToolsPanelItem ||
		blockEditor.ToolsPanelItem ||
		components.__experimentalToolsPanelItem ||
		components.ToolsPanelItem

	if (
		! resolvedEl || ! resolvedFragment ||
		! resolvedRangeControl || ! resolvedButton
	) return null

	const map = { ...tbkktMinHeightDefaultAttrMap, ...attrMap }
	const resolvedPanelId = panelId || clientId || 'tbkkt-dimensions'
	const itemName = map.minHeight || 'tbkkt-min-height'

	const previewDevice = tbkktResponsiveEngineUsePreviewDevice()
	const minHeightAttr = tbkktMinHeightResolveAttrKey( previewDevice, map )
	const minHeightParsed = tbkktMinHeightParseSizeValue( attributes[ minHeightAttr ] )
	const hasMinHeightValue = typeof minHeightParsed.number === 'number'

	const minHeightControls = resolvedEl(
		'div',
		{ className: tbkktResponsiveEnginePanelBodyClassName( 'tbkkt-min-height-item-wrap tbkkt-panel-responsive', previewDevice ) },
		resolvedEl( 'p', { className: 'tbkkt-inspector-item-title tbkkt-inspector-item-title-device' }, i18n.minimumHeight ),
		tbkktRangeNumberUnitControlRender( {
			el: resolvedEl,
			RangeControl: resolvedRangeControl,
			label: '',
			ariaLabel: i18n.minimumHeight,
			value: minHeightParsed.number,
			min: 0,
			max: 3000,
			step: 1,
			onValueChange: ( nextValue ) => setAttributes( {
				[ minHeightAttr ]: tbkktMinHeightFormatSizeValue( nextValue, minHeightParsed.unit ),
			} ),
			unit: minHeightParsed.unit,
			onUnitChange: ( nextUnit ) => setAttributes( {
				[ minHeightAttr ]: hasMinHeightValue
					? tbkktMinHeightFormatSizeValue( minHeightParsed.number, nextUnit )
					: '',
			} ),
			units: MIN_HEIGHT_UNITS,
			className: 'tbkkt-min-height-item-control',
		} ),
		tbkktMinHeightNormalizeCssOnly( attributes[ minHeightAttr ] ) !== ''
			? tbkktResetControlLinkRender( {
				el: resolvedEl,
				Button: resolvedButton,
				className: 'tbkkt-min-height-item-reset',
				label: i18n.reset,
				onClick: () => setAttributes( { [ minHeightAttr ]: '' } ),
			} )
			: null
	)

	if ( ! resolvedToolsPanelItem ) return minHeightControls

	return resolvedEl(
		resolvedToolsPanelItem,
		{
			key: itemName,
			name: itemName,
			panelId: resolvedPanelId,
			label: i18n.minimumHeight,
			hasValue: () => tbkktMinHeightNormalizeCssOnly( attributes[ minHeightAttr ] ) !== '',
			onDeselect: () => setAttributes( { [ minHeightAttr ]: '' } ),
			isShownByDefault: true,
		},
		minHeightControls
	)
}