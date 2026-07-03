// --------------------------------------------------
//	Components: Canvas: Shape dividers
// --------------------------------------------------


import {
	tbkktShapeDividersBuildPresetSvgBySlug,
	tbkktShapeDividersReadSvgFromUrl,
} from '../shared/shape-dividers.js'


const tbkktShapeDividersCanvasBuildPlacementKeys = ( placement ) => {
	const isTop = placement === 'top'
	return {
		typeKey: isTop
			? 'dividerTopType'
			: 'dividerBottomType',
		customKey: isTop
			? 'dividerTopCustomSvg'
			: 'dividerBottomCustomSvg',
		customUrlKey: isTop
			? 'dividerTopCustomSvgUrl'
			: 'dividerBottomCustomSvgUrl',
		colorSlugKey: isTop
			? 'dividerTopColorSlug'
			: 'dividerBottomColorSlug',
		widthValueKey: isTop
			? 'dividerTopWidth'
			: 'dividerBottomWidth',
		widthUnitKey: isTop
			? 'dividerTopWidthUnit'
			: 'dividerBottomWidthUnit',
		heightValueKey: isTop
			? 'dividerTopHeight'
			: 'dividerBottomHeight',
		heightUnitKey: isTop
			? 'dividerTopHeightUnit'
			: 'dividerBottomHeightUnit',
		flipKey: isTop
			? 'dividerTopFlip'
			: 'dividerBottomFlip',
		invertKey: isTop
			? 'dividerTopInvert'
			: 'dividerBottomInvert',
	}
}

export const tbkktShapeDividersCanvasRenderPlacement = ( {
	placement,
	attributes,
	setAttributes,
} ) => {
	const elementApi = window.wp && window.wp.element
		? window.wp.element
		: {}
	const el = typeof elementApi.createElement === 'function'
		? elementApi.createElement
		: null
	const RawHTML = elementApi.RawHTML
	if ( ! el || ! RawHTML ) return null

	const keys = tbkktShapeDividersCanvasBuildPlacementKeys( placement )
	const dividerType = attributes[ keys.typeKey ] || 'none'
	if ( dividerType === 'none' ) return null

	let svg = ''
	if ( dividerType === 'custom' ) {
		svg = attributes[ keys.customKey ] || ''
		if ( ! svg && attributes[ keys.customUrlKey ] ) {
			tbkktShapeDividersReadSvgFromUrl(
				attributes[ keys.customUrlKey ],
				( markup ) => setAttributes( { [ keys.customKey ]: markup } )
			)
		}
	} 	else {
		svg = tbkktShapeDividersBuildPresetSvgBySlug( dividerType )
	}
	if ( ! svg ) return null

	const colorSlug = attributes[ keys.colorSlugKey ] || ''
	const colorClass = colorSlug
		? 'has-' + colorSlug + '-color has-text-color'
		: ''
	const classes = [
		placement === 'top' ? 'tbkkt-shape-divider-top' : 'tbkkt-shape-divider-bottom',
		attributes[ keys.flipKey ] ? 'is-flip' : '',
		attributes[ keys.invertKey ] ? 'is-invert' : '',
		colorClass,
	].filter( Boolean ).join( ' ' )

	const dividerStyle = {}
	if ( typeof attributes[ keys.widthValueKey ] === 'number' ) {
		const widthUnit = attributes[ keys.widthUnitKey ] || '%'
		dividerStyle[ '--tbkkt--shape-dividers--width' ] = String( attributes[ keys.widthValueKey ] ) + widthUnit
	}
	if ( typeof attributes[ keys.heightValueKey ] === 'number' ) {
		const heightUnit = attributes[ keys.heightUnitKey ] || 'px'
		dividerStyle[ '--tbkkt--shape-dividers--height' ] = String( attributes[ keys.heightValueKey ] ) + heightUnit
	}

	return el(
		'div',
		{
			key: 'divider-' + placement,
			className: classes,
			style: Object.keys( dividerStyle ).length ? dividerStyle : undefined,
			'aria-hidden': 'true',
		},
		el( RawHTML, null, svg )
	)
}