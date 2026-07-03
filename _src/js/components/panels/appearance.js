// --------------------------------------------------
//	Components: Panels: Appearance
// --------------------------------------------------


import { tbkktRangeNumberUnitControlRender } from '../controls/range-number-unit.js'
import { tbkktResetControlLinkRender } from '../controls/reset-control-link.js'
import {
	tbkktResponsiveEnginePanelBodyClassName,
	tbkktResponsiveEngineUsePreviewDevice,
} from '../../infrastructure/responsive-engine.js'
import {
	TBKKT_INSPECTOR_PANEL_GROUP_STYLES,
	tbkktInspectorPanelWrapSlotContent,
} from '../../infrastructure/inspector-panel-group.js'
import {
	tbkktStyleValueFormatLength,
	tbkktStyleValueParseLength,
	tbkktStyleValueSanitizeLength,
} from '../../utils/style-values.js'


export const tbkktAppearanceResponsiveDefaultAttrMap = Object.freeze( {
	desktop: 'size',
	tablet: 'sizeTablet',
	mobile: 'sizeMobile',
} )

export const tbkktAppearanceParseSizeValue = ( value ) => {
	const parsed = tbkktStyleValueParseLength( value )
	if ( ! parsed ) return { number: undefined, unit: 'px' }
	return parsed
}

export const tbkktAppearanceFormatSizeValue = ( number, unit ) =>
	tbkktStyleValueFormatLength( number, unit )

export const tbkktAppearanceNormalizeSizeCssValue = ( raw ) =>
	tbkktStyleValueSanitizeLength( raw )

export const tbkktAppearanceResponsiveGetAttrByDevice = ( device, map ) => {
	const attrMap = map || tbkktAppearanceResponsiveDefaultAttrMap
	if ( device === 'tablet' ) return attrMap.tablet || attrMap.desktop
	if ( device === 'mobile' ) return attrMap.mobile || attrMap.desktop
	return attrMap.desktop
}

export const tbkktAppearanceResponsiveBuildState = ( {
	attributes,
	previewDevice,
	attrMap,
	defaultDesktopSize = '',
} ) => {
	const desktopAttr = tbkktAppearanceResponsiveGetAttrByDevice( 'desktop', attrMap )
	const tabletAttr = tbkktAppearanceResponsiveGetAttrByDevice( 'tablet', attrMap )
	const mobileAttr = tbkktAppearanceResponsiveGetAttrByDevice( 'mobile', attrMap )
	const activeSizeAttr = tbkktAppearanceResponsiveGetAttrByDevice( previewDevice, attrMap )

	const desktopRaw = String( attributes[ desktopAttr ] || '' ).trim()
	const desktopSource = desktopRaw !== ''
		? desktopRaw
		: String( defaultDesktopSize || '' ).trim()
	const desktopParsed = tbkktAppearanceParseSizeValue( desktopSource )
	const tabletParsed = tbkktAppearanceParseSizeValue( attributes[ tabletAttr ] || '' )
	const mobileParsed = tbkktAppearanceParseSizeValue( attributes[ mobileAttr ] || '' )
	const defaultDesktopParsed = tbkktAppearanceParseSizeValue( defaultDesktopSize )

	const activeSizeParsed = previewDevice === 'tablet'
		? tabletParsed
		: previewDevice === 'mobile'
			? mobileParsed
			: desktopParsed

	const rotationNorm = typeof attributes.rotationDeg === 'number'
		? ( ( attributes.rotationDeg % 360 ) + 360 ) % 360
		: 0
	const isPanelInUse =
		( typeof desktopParsed.number === 'number'
			&& typeof defaultDesktopParsed.number === 'number'
			&& ( desktopParsed.number !== defaultDesktopParsed.number
				|| ( desktopParsed.unit || 'px' ) !== ( defaultDesktopParsed.unit || 'px' ) ) )
		|| String( attributes[ tabletAttr ] || '' ).trim() !== ''
		|| String( attributes[ mobileAttr ] || '' ).trim() !== ''
		|| rotationNorm !== 0

	return {
		desktopAttr,
		tabletAttr,
		mobileAttr,
		activeSizeAttr,
		desktopParsed,
		tabletParsed,
		mobileParsed,
		activeSizeParsed,
		rotationNorm,
		isPanelInUse,
	}
}

export const tbkktAppearanceBuildResponsiveSizeSurface = ( {
	attributes,
	attrMap,
	tabletClassName = 'tbkkt-has-size-tablet',
	mobileClassName = 'tbkkt-has-size-mobile',
	tabletVarName = '--tbkkt--appearance--size--tablet',
	mobileVarName = '--tbkkt--appearance--size--mobile',
} ) => {
	const tabletAttr = tbkktAppearanceResponsiveGetAttrByDevice( 'tablet', attrMap )
	const mobileAttr = tbkktAppearanceResponsiveGetAttrByDevice( 'mobile', attrMap )

	const classNames = []
	const style = {}

	const tabletRaw = String( attributes[ tabletAttr ] || '' ).trim()
	if ( tabletRaw ) {
		classNames.push( tabletClassName )
		style[ tabletVarName ] = tbkktAppearanceNormalizeSizeCssValue( tabletRaw )
	}

	const mobileRaw = String( attributes[ mobileAttr ] || '' ).trim()
	if ( mobileRaw ) {
		classNames.push( mobileClassName )
		style[ mobileVarName ] = tbkktAppearanceNormalizeSizeCssValue( mobileRaw )
	}

	return { classNames, style }
}

export const tbkktAppearanceBuildWrapperSurfaceProps = ( {
	appearanceSurfaces,
	responsiveSizeSurface,
	baseClassName = '',
	editorClassName = '',
} ) => {
	const style = {
		...( appearanceSurfaces && appearanceSurfaces.rootStyle ? appearanceSurfaces.rootStyle : {} ),
	}
	if ( responsiveSizeSurface && responsiveSizeSurface.style ) {
		Object.assign( style, responsiveSizeSurface.style )
	}

	const classes = [
		baseClassName,
		editorClassName,
		appearanceSurfaces && appearanceSurfaces.rootClassName ? appearanceSurfaces.rootClassName : '',
	]
	if ( responsiveSizeSurface && Array.isArray( responsiveSizeSurface.classNames ) ) classes.push( ...responsiveSizeSurface.classNames )

	return { style, className: classes.filter( Boolean ).join( ' ' ) }
}

export const tbkktAppearanceApplyInnerSurfaceToElementProps = ( appearanceSurfaces, baseClassName, extra = {} ) => {
	const innerStyle = appearanceSurfaces && appearanceSurfaces.innerStyle
		? appearanceSurfaces.innerStyle
		: {}
	const innerClassName = appearanceSurfaces && appearanceSurfaces.innerClassName
		? appearanceSurfaces.innerClassName
		: ''
	const next = { ...extra }
	next.className = [ baseClassName, innerClassName, extra.className ].filter( Boolean ).join( ' ' ).trim()
	if ( Object.keys( innerStyle ).length ) {
		next.style = extra.style ? { ...innerStyle, ...extra.style } : { ...innerStyle }
	}
	return next
}

export const tbkktAppearanceBuildResetPatchByDevice = ( {
	device,
	attrMap,
	defaultDesktopSize = '',
	rotationAttr = '',
	resetRotationOnDesktopOnly = false,
	resetRotationValue = 0,
} ) => {
	const desktopAttr = tbkktAppearanceResponsiveGetAttrByDevice( 'desktop', attrMap )
	const targetAttr = tbkktAppearanceResponsiveGetAttrByDevice( device, attrMap )
	const patch = {}
	if ( targetAttr === desktopAttr ) {
		patch[ desktopAttr ] = defaultDesktopSize
		if ( resetRotationOnDesktopOnly && rotationAttr ) patch[ rotationAttr ] = resetRotationValue
		return patch
	}
	patch[ targetAttr ] = ''
	return patch
}

export const tbkktAppearanceNormalizeRotationDeg = ( rotationDeg ) => {
	const rot = typeof rotationDeg === 'number' && Number.isFinite( rotationDeg )
		? rotationDeg
		: 0
	return ( ( rot % 360 ) + 360 ) % 360
}

export const tbkktAppearanceStyleObjectToAttrString = ( styleObj ) => {
	if ( ! styleObj || typeof styleObj !== 'object' ) return ''
	return Object.keys( styleObj )
		.filter( ( k ) => styleObj[ k ] != null && String( styleObj[ k ] ).trim() !== '' )
		.map( ( k ) => `${ k }:${ String( styleObj[ k ] ).trim() }` )
		.join( ';' )
}

export const tbkktAppearanceMergeOpeningTargetTag = (
	markupHtml,
	innerStyle = {},
	extraClassNames = '',
	targetTag = 'svg'
) => {
	const raw = String( markupHtml || '' ).trim()
	if ( raw === '' ) return raw
	const styleStr = tbkktAppearanceStyleObjectToAttrString( innerStyle )
	const extra = String( extraClassNames || '' ).trim()
	const tag = String( targetTag || '' ).trim().toLowerCase()
	if ( ! tag ) return raw
	if ( ! styleStr && ! extra ) return raw
	let replaced = false
	const openingTagRegex = new RegExp( `<${ tag }(\\s[^>]*)?>`, 'i' )
	return raw.replace( openingTagRegex, ( full, attrs ) => {
		if ( replaced ) return full
		replaced = true
		let next = attrs || ''
		if ( extra ) {
			const cm = next.match( /\bclass\s*=\s*(["'])(.*?)\1/is )
			if ( cm ) {
				const q = cm[ 1 ]
				const merged = `${ cm[ 2 ] } ${ extra }`.trim()
				next = next.replace( /\bclass\s*=\s*(["'])(.*?)\1/is, `class=${ q }${ merged }${ q }` )
			} else {
				next = ` class="${ extra }"${ next }`
			}
		}
		if ( styleStr ) {
			const sm = next.match( /\bstyle\s*=\s*(["'])(.*?)\1/is )
			if ( sm ) {
				const q = sm[ 1 ]
				const merged = `${ sm[ 2 ] };${ styleStr }`.replace( /;+/g, ';' ).replace( /^;|;$/g, '' )
				next = next.replace( /\bstyle\s*=\s*(["'])(.*?)\1/is, `style=${ q }${ merged }${ q }` )
			} else {
				next = `${ next } style="${ styleStr }"`
			}
		}
		return `<${ tag }${ next }>`
	} )
}

export const tbkktAppearanceBuildSurfaceProps = ( {
	sizeCss = '',
	rotationDeg = 0,
	transformSurface,
} ) => {
	if ( transformSurface === undefined || transformSurface === null || String( transformSurface ).trim() === '' ) {
		throw new Error( 'tbkktAppearanceBuildSurfaceProps: transformSurface is required (pass root, inner, or graphic from the block).' )
	}
	const surface = String( transformSurface ).trim()
	if ( surface !== 'root' && surface !== 'inner' && surface !== 'graphic' ) {
		throw new Error( `tbkktAppearanceBuildSurfaceProps: unknown transformSurface "${ surface }"` )
	}
	const rootStyle = {}
	const innerStyle = {}
	const rootClasses = []
	const innerClasses = []
	const sizeTrim = String( sizeCss || '' ).trim()
	if ( sizeTrim ) {
		rootStyle[ '--tbkkt--appearance--size' ] = sizeTrim
		rootClasses.push( 'tbkkt-has-size' )
	}
	const rNorm = tbkktAppearanceNormalizeRotationDeg( rotationDeg )
	if ( rNorm === 0 ) {
		return {
			rootStyle,
			rootClassName: rootClasses.join( ' ' ).trim(),
			innerStyle,
			innerClassName: innerClasses.join( ' ' ).trim(),
		}
	}
	const transformVal = `rotate(${ rNorm }deg)`
	if ( surface === 'inner' || surface === 'graphic' ) {
		innerStyle[ '--tbkkt--appearance--transform' ] = transformVal
		innerClasses.push( 'tbkkt-has-transform' )
	} else {
		rootStyle[ '--tbkkt--appearance--transform' ] = transformVal
		rootClasses.push( 'tbkkt-has-transform' )
	}
	return {
		rootStyle,
		rootClassName: rootClasses.join( ' ' ).trim(),
		innerStyle,
		innerClassName: innerClasses.join( ' ' ).trim(),
	}
}

export const TBKKT_APPEARANCE_PANEL_DEFAULT_SIZE_UNITS = Object.freeze( [ 'px', 'em', 'rem', '%', 'vw', 'vh' ] )

export const tbkktAppearanceEditorPreviewMarkupGlue = Object.freeze( {
	mergeOpeningTargetTag: tbkktAppearanceMergeOpeningTargetTag,
	applyInnerSurfaceToElementProps: tbkktAppearanceApplyInnerSurfaceToElementProps,
} )


export const tbkktAppearanceEditorBuildSurfacePropsFromAttributes = ( attributes, surfaceOptions = {} ) => {
	const {
		transformSurface = 'root',
		desktopSizeAttr = 'size',
		rotationAttr = 'rotationDeg',
	} = surfaceOptions
	const sizeRaw = attributes && Object.prototype.hasOwnProperty.call( attributes, desktopSizeAttr )
		? attributes[ desktopSizeAttr ]
		: ''
	const rotRaw = attributes && Object.prototype.hasOwnProperty.call( attributes, rotationAttr )
		? attributes[ rotationAttr ]
		: 0
	return tbkktAppearanceBuildSurfaceProps( {
		sizeCss: tbkktAppearanceNormalizeSizeCssValue( sizeRaw ),
		rotationDeg: typeof rotRaw === 'number' ? rotRaw : 0,
		transformSurface,
	} )
}


export const tbkktAppearanceEditorUseSurfaceIntegration = ( {
	attributes,
	setAttributes,
	i18n,
	defaultDesktopSize = '',
	attrMap = tbkktAppearanceResponsiveDefaultAttrMap,
	transformSurface = 'root',
	desktopSizeAttr = 'size',
	rotationAttr = 'rotationDeg',
	previewDeviceOptions = { useUiFallback: true, pollMs: 350 },
	panelOptions = {},
	inspectorGroup,
} ) => {
	const { useMemo } = window.wp.element
	const previewDevice = tbkktResponsiveEngineUsePreviewDevice( previewDeviceOptions )

	const responsiveSizeSurface = useMemo(
		() => tbkktAppearanceBuildResponsiveSizeSurface( { attributes, attrMap } ),
		[ attributes, attrMap ]
	)

	const appearanceSurfaces = useMemo(
		() => tbkktAppearanceEditorBuildSurfacePropsFromAttributes( attributes, {
			transformSurface,
			desktopSizeAttr,
			rotationAttr,
		} ),
		[ attributes, transformSurface, desktopSizeAttr, rotationAttr ]
	)

	const appearanceResponsiveState = useMemo(
		() => tbkktAppearanceResponsiveBuildState( {
			attributes,
			previewDevice,
			attrMap,
			defaultDesktopSize,
		} ),
		[ attributes, previewDevice, attrMap, defaultDesktopSize ]
	)

	return {
		previewDevice,
		responsiveSizeSurface,
		appearanceSurfaces,
		appearanceResponsiveState,
		isAppearancePanelInUse: appearanceResponsiveState.isPanelInUse,
		appearanceInspectorPanelProps: {
			attributes,
			setAttributes,
			i18n,
			previewDevice,
			defaultDesktopSize,
			attrMap,
			rotationAttr,
			panelOptions,
			inspectorGroup,
		},
	}
}

const tbkktAppearancePanelBuildResolvedControls = () => {
	const components = window.wp && window.wp.components
		? window.wp.components
		: {}
	const elementApi = window.wp && window.wp.element
		? window.wp.element
		: {}
	const blockEditor = window.wp && window.wp.blockEditor
		? window.wp.blockEditor
		: {}

	return {
		el: typeof elementApi.createElement === 'function' ? elementApi.createElement : null,
		Fragment: elementApi.Fragment,
		PanelBody: components.PanelBody,
		RangeControl: components.RangeControl,
		Button: components.Button,
		InspectorControls: blockEditor.InspectorControls,
	}
}

export const tbkktAppearancePanelRender = ( {
	resetLabel,
	panelTitle,
	resetSizeAriaLabel,
	resetRotationAriaLabel,
	sizeLabel,
	rotationLabel,
	initialOpen = false,
	baseClassName = 'tbkkt-panel-appearance',
	className = '',
	showSize = true,
	showRotation = true,
	sizeValue = undefined,
	sizeUnit = 'px',
	sizeUnits = [ 'px', 'em', 'rem', '%', 'vw', 'vh' ],
	sizeMin = 1,
	sizeMax = 200,
	sizeStep = 1,
	onSizeValueChange,
	onSizeUnitChange,
	rotationValue = 0,
	rotationMin = -360,
	rotationMax = 360,
	rotationStep = 1,
	onRotationValueChange,
	onResetSize,
	onResetRotation,
	showSizeResetControl = false,
	showRotationResetControl = false,
	panelClassName = 'tbkkt-panel-appearance',
	isInUse = false,
	inspectorGroup,
} ) => {
	const {
		el,
		Fragment,
		PanelBody,
		RangeControl,
		Button,
		InspectorControls,
	} = tbkktAppearancePanelBuildResolvedControls()

	if ( ! el || ! PanelBody || ! RangeControl || ! Button ) return null

	const classNames = [ baseClassName, className ].filter( Boolean ).join( ' ' )
	const resolvedInitialOpen = typeof initialOpen === 'boolean'
		? initialOpen
		: !! isInUse

	const children = []
	if ( showSize ) {
		children.push(
			el(
				Fragment,
				null,
				el( 'p', { className: 'tbkkt-inspector-item-title tbkkt-inspector-item-title-device' }, sizeLabel ),
				tbkktRangeNumberUnitControlRender( {
					el,
					RangeControl,
					className: 'tbkkt-panel-appearance-size',
					label: sizeLabel,
					hideLabel: true,
					value: sizeValue,
					min: sizeMin,
					max: sizeMax,
					step: sizeStep,
					onValueChange: onSizeValueChange,
					unit: sizeUnit,
					onUnitChange: onSizeUnitChange,
					units: sizeUnits,
				} ),
				showSizeResetControl
					? tbkktResetControlLinkRender( {
						el,
						Button,
						className: 'tbkkt-panel-appearance-size-reset',
						label: resetLabel,
						ariaLabel: resetSizeAriaLabel,
						onClick: onResetSize,
					} )
					: null
			)
		)
	}
	if ( showRotation ) {
		children.push(
			el(
				Fragment,
				null,
				el( 'p', { className: 'tbkkt-inspector-item-title' }, rotationLabel ),
				tbkktRangeNumberUnitControlRender( {
					el,
					RangeControl,
					className: 'tbkkt-panel-appearance-rotation',
					label: rotationLabel,
					hideLabel: true,
					value: rotationValue,
					min: rotationMin,
					max: rotationMax,
					step: rotationStep,
					onValueChange: onRotationValueChange,
				} ),
				showRotationResetControl
					? tbkktResetControlLinkRender( {
						el,
						Button,
						className: 'tbkkt-panel-appearance-rotation-reset',
						label: resetLabel,
						ariaLabel: resetRotationAriaLabel,
						onClick: onResetRotation,
					} )
					: null
			)
		)
	}

	const panelInner = el(
		PanelBody,
		{ title: panelTitle, initialOpen: resolvedInitialOpen, className: [ 'tbkkt-panel', panelClassName ].filter( Boolean ).join( ' ' ) },
		el(
			'div',
			{ className: classNames },
			...children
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

export const tbkktAppearancePanelRenderResponsiveSizeRotation = ( {
	attributes,
	setAttributes,
	i18n,
	previewDevice,
	defaultDesktopSize = '',
	attrMap = tbkktAppearanceResponsiveDefaultAttrMap,
	rotationAttr = 'rotationDeg',
	panelOptions = {},
	inspectorGroup,
} ) => {
	const {
		panelBodyClassName = 'tbkkt-panel-appearance tbkkt-panel-responsive',
		contentClassName = '',
		sizeMax = 500,
		sizeMin = 1,
		sizeUnits = TBKKT_APPEARANCE_PANEL_DEFAULT_SIZE_UNITS,
		resetRotationValue = 0,
	} = panelOptions || {}

	const appearanceResponsiveState = tbkktAppearanceResponsiveBuildState( {
		attributes,
		previewDevice,
		attrMap,
		defaultDesktopSize,
	} )
	const isResponsivePreview = previewDevice === 'tablet' || previewDevice === 'mobile'
	const activeSizeAttr = appearanceResponsiveState.activeSizeAttr
	const activeSizeUiParsed = appearanceResponsiveState.activeSizeParsed
	const activeSizeRaw = String( attributes[ activeSizeAttr ] || '' ).trim()
	const hasActiveResponsiveSize =
		activeSizeRaw !== ''
		&& typeof activeSizeUiParsed.number === 'number'
		&& activeSizeUiParsed.number > 0
	const isPanelInUse = appearanceResponsiveState.isPanelInUse
	const rotationNorm = appearanceResponsiveState.rotationNorm
	const desktopAttrForReset = appearanceResponsiveState.desktopAttr
	const rotationRaw = attributes && Object.prototype.hasOwnProperty.call( attributes, rotationAttr )
		? attributes[ rotationAttr ]
		: 0

	const showSizeResetControl = isResponsivePreview
		? hasActiveResponsiveSize
		: ( String( attributes[ desktopAttrForReset ] || '' ).trim() !== String( defaultDesktopSize || '' ).trim() )

	const showRotationResetControl = !! rotationAttr && rotationNorm !== 0

	const onSizeValueChange = ( n ) => {
		const u = activeSizeUiParsed.unit || 'px'
		if ( isResponsivePreview && ( typeof n !== 'number' || Number.isNaN( n ) || n <= 0 ) ) return setAttributes( { [ activeSizeAttr ]: '' } )
		if ( typeof n !== 'number' || Number.isNaN( n ) || n <= 0 ) return
		setAttributes( {
			[ activeSizeAttr ]: tbkktAppearanceFormatSizeValue(
				n,
				u
			),
		} )
	}

	const onSizeUnitChange = ( unit ) => {
		if ( isResponsivePreview && ! hasActiveResponsiveSize ) return
		if ( typeof activeSizeUiParsed.number !== 'number' || activeSizeUiParsed.number <= 0 ) return
		setAttributes( {
			[ activeSizeAttr ]: tbkktAppearanceFormatSizeValue(
				activeSizeUiParsed.number,
				unit
			),
		} )
	}

	const onResetSize = () => {
		if ( isResponsivePreview ) return setAttributes( { [ activeSizeAttr ]: '' } )
		return setAttributes( { [ desktopAttrForReset ]: defaultDesktopSize } )
	}

	const onResetRotation = () => {
		if ( ! rotationAttr ) return
		setAttributes( { [ rotationAttr ]: resetRotationValue } )
	}

	const unitsList = Array.isArray( sizeUnits ) && sizeUnits.length > 0
		? sizeUnits
		: TBKKT_APPEARANCE_PANEL_DEFAULT_SIZE_UNITS

	return tbkktAppearancePanelRender( {
		resetLabel: i18n.reset,
		panelTitle: i18n.appearance,
		resetSizeAriaLabel: i18n.panelAppearanceResetSize || i18n.panelAppearanceReset,
		resetRotationAriaLabel: i18n.panelAppearanceResetRotation || i18n.panelAppearanceReset,
		initialOpen: !! isPanelInUse,
		showSizeResetControl,
		showRotationResetControl,
		panelClassName: tbkktResponsiveEnginePanelBodyClassName( panelBodyClassName, previewDevice ),
		sizeLabel: i18n.size,
		rotationLabel: i18n.panelAppearanceRotation,
		className: contentClassName,
		sizeValue: isResponsivePreview
			? ( hasActiveResponsiveSize ? activeSizeUiParsed.number : undefined )
			: ( typeof activeSizeUiParsed.number === 'number' ? activeSizeUiParsed.number : undefined ),
		sizeUnit: activeSizeUiParsed.unit || 'px',
		sizeUnits: [ ...unitsList ],
		sizeMin,
		sizeMax,
		onSizeValueChange,
		onSizeUnitChange,
		rotationValue: typeof rotationRaw === 'number' ? rotationRaw : 0,
		rotationMin: -360,
		rotationMax: 360,
		rotationStep: 1,
		onRotationValueChange: ( n ) =>
			setAttributes( { [ rotationAttr ]: typeof n === 'number' ? n : 0 } ),
		onResetSize,
		onResetRotation,
		inspectorGroup,
	} )
}