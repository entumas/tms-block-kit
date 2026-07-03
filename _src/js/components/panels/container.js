// --------------------------------------------------
//	Components: Panels: Container
// --------------------------------------------------


import { tbkktRangeNumberUnitControlRender } from '../controls/range-number-unit.js'
import { tbkktResetControlLinkRender } from '../controls/reset-control-link.js'
import { tbkktIconButtonGroupRender } from '../controls/icon-button-group.js'
import { tbkktInlineIconsPick, tbkktInlineIconsResolveApis } from '../../tools/inline-icons.js'
import {
	tbkktResponsiveEnginePanelBodyClassName,
	tbkktResponsiveEngineUsePreviewDevice,
	TBKKT_INSPECTOR_ITEM_TITLE_CLASS,
	TBKKT_INSPECTOR_ITEM_LABEL_CLASS,
	TBKKT_INSPECTOR_ITEM_TITLE_DEVICE_CLASS,
	TBKKT_INSPECTOR_ITEM_LABEL_DEVICE_CLASS,
} from '../../infrastructure/responsive-engine.js'
import {
	TBKKT_INSPECTOR_PANEL_GROUP_SETTINGS,
	tbkktInspectorPanelWrapSlotContent,
} from '../../infrastructure/inspector-panel-group.js'
import {
	TBKKT_STYLE_VALUE_LENGTH_UNITS,
	tbkktStyleValueFormatLength,
	tbkktStyleValueParseLength,
} from '../../utils/style-values.js'


const tbkktContainerWidthAllowedModes = [ 'none', 'wide', 'full', 'custom' ]
const tbkktContainerWidthAllowedUnits = TBKKT_STYLE_VALUE_LENGTH_UNITS
const tbkktContainerAllowedTags = [ 'div', 'section', 'article', 'header', 'footer', 'aside', 'nav', 'main' ]
const tbkktContainerResponsiveAttrMap = Object.freeze( {
	blockWidthMode: Object.freeze( {
		desktop: 'blockWidthMode',
		tablet: 'blockWidthModeTablet',
		mobile: 'blockWidthModeMobile',
	} ),
	blockCustomMaxWidth: Object.freeze( {
		desktop: 'blockCustomMaxWidth',
		tablet: 'blockCustomMaxWidthTablet',
		mobile: 'blockCustomMaxWidthMobile',
	} ),
	contentWidthMode: Object.freeze( {
		desktop: 'contentWidthMode',
		tablet: 'contentWidthModeTablet',
		mobile: 'contentWidthModeMobile',
	} ),
	contentCustomMaxWidth: Object.freeze( {
		desktop: 'contentCustomMaxWidth',
		tablet: 'contentCustomMaxWidthTablet',
		mobile: 'contentCustomMaxWidthMobile',
	} ),
} )

const tbkktContainerPanelGetResponsiveAttrKey = ( key, device = 'desktop' ) => {
	const mapped = tbkktContainerResponsiveAttrMap[ key ]
	if ( ! mapped ) return key
	if ( device === 'tablet' ) return mapped.tablet || mapped.desktop
	if ( device === 'mobile' ) return mapped.mobile || mapped.desktop
	return mapped.desktop
}

const tbkktContainerPanelReadResponsiveAttr = ( attributes, key, device = 'desktop' ) => {
	const attrKey = tbkktContainerPanelGetResponsiveAttrKey( key, device )
	return String( attributes && attributes[ attrKey ] ? attributes[ attrKey ] : '' ).trim()
}

const tbkktContainerPanelNormalizeWidthMode = ( rawMode, fallback = '' ) => {
	const mode = String( rawMode || '' ).trim()
	if ( ! tbkktContainerWidthAllowedModes.includes( mode ) ) return fallback
	return mode
}

const tbkktContainerPanelRenderControlLabel = ( el, text, className, kind = 'title', responsive = false ) => {
	const kindClass = kind === 'legend'
		? TBKKT_INSPECTOR_ITEM_LABEL_CLASS
		: TBKKT_INSPECTOR_ITEM_TITLE_CLASS
	const responsiveClass = responsive
		? ( kind === 'legend' ? TBKKT_INSPECTOR_ITEM_LABEL_DEVICE_CLASS : TBKKT_INSPECTOR_ITEM_TITLE_DEVICE_CLASS )
		: ''
	return el(
		'p',
		{ className: [ kindClass, responsiveClass, className || '' ].filter( Boolean ).join( ' ' ) },
		text
	)
}

const tbkktContainerPanelResolveControls = () => {
	const components = window.wp && window.wp.components
		? window.wp.components
		: {}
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
		RangeControl: components.RangeControl,
		ToggleGroupControl: toggleGroupControl,
		ToggleGroupControlOption: toggleGroupControlOption,
		Tooltip: components.Tooltip,
		Icon: components.Icon,
	}
}

const tbkktContainerPanelParseSizeValue = ( value ) => {
	const parsed = tbkktStyleValueParseLength( value )
	if ( ! parsed ) return { number: undefined, unit: 'px' }
	return parsed
}

const tbkktContainerPanelFormatSizeValue = ( number, unit ) =>
	tbkktStyleValueFormatLength( number, unit )

const tbkktContainerPanelBuildSetWidthModePatch = ( attributes, nextMode, {
	modeKey,
	customKey,
	device = 'desktop',
} ) => {
	const requested = tbkktContainerPanelNormalizeWidthMode( nextMode, '' )
	const attrModeKey = tbkktContainerPanelGetResponsiveAttrKey( modeKey, device )
	const attrCustomKey = tbkktContainerPanelGetResponsiveAttrKey( customKey, device )
	const modeValue = device === 'desktop'
		? ( requested || 'none' )
		: requested
	const next = { [ attrModeKey ]: modeValue }
	if ( modeValue !== 'custom' ) next[ attrCustomKey ] = ''
	return next
}

const tbkktContainerPanelBuildOuterBlockWidthClassNames = ( attributes ) => {
	const classes = []
	const blockModeDesktop = tbkktContainerPanelNormalizeWidthMode( attributes.blockWidthMode, 'none' ) || 'none'
	classes.push( 'tbkkt-container-width-' + blockModeDesktop )

	const blockModeTablet = tbkktContainerPanelNormalizeWidthMode( attributes.blockWidthModeTablet, '' )
	if ( blockModeTablet ) classes.push( 'tbkkt-container-width-' + blockModeTablet + '-tablet' )
	const blockModeMobile = tbkktContainerPanelNormalizeWidthMode( attributes.blockWidthModeMobile, '' )
	if ( blockModeMobile ) classes.push( 'tbkkt-container-width-' + blockModeMobile + '-mobile' )

	return classes
}

export const tbkktContainerPanelResolveOuterTag = ( tagNameRaw ) => {
	const tagName = String( tagNameRaw || '' ).trim().toLowerCase()
	return tbkktContainerAllowedTags.includes( tagName )
		? tagName
		: 'div'
}

export const tbkktContainerPanelBuildOuterClassName = ( attributes ) => (
	[ 'tbkkt-container', ...tbkktContainerPanelBuildOuterBlockWidthClassNames( attributes ) ].join( ' ' )
)

export const tbkktContainerPanelBuildOuterStyle = ( attributes ) => {
	const style = {}
	if ( attributes.blockWidthMode === 'custom' && attributes.blockCustomMaxWidth ) style[ '--tbkkt--container--width' ] = attributes.blockCustomMaxWidth
	if ( attributes.blockWidthModeTablet === 'custom' && attributes.blockCustomMaxWidthTablet ) style[ '--tbkkt--container--width--tablet' ] = attributes.blockCustomMaxWidthTablet
	if ( attributes.blockWidthModeMobile === 'custom' && attributes.blockCustomMaxWidthMobile ) style[ '--tbkkt--container--width--mobile' ] = attributes.blockCustomMaxWidthMobile
	return Object.keys( style ).length
		? style
		: undefined
}

const tbkktContainerPanelBuildInnerContentWidthClassNames = ( attributes ) => {
	const classes = []
	const contentModeDesktop = tbkktContainerPanelNormalizeWidthMode( attributes.contentWidthMode, 'none' ) || 'none'
	classes.push( 'tbkkt-content-width-' + contentModeDesktop )

	const contentModeTablet = tbkktContainerPanelNormalizeWidthMode( attributes.contentWidthModeTablet, '' )
	if ( contentModeTablet ) classes.push( 'tbkkt-content-width-' + contentModeTablet + '-tablet' )
	const contentModeMobile = tbkktContainerPanelNormalizeWidthMode( attributes.contentWidthModeMobile, '' )
	if ( contentModeMobile ) classes.push( 'tbkkt-content-width-' + contentModeMobile + '-mobile' )

	return classes
}

export const tbkktContainerPanelBuildInnerClassName = ( attributes, layoutClassNames = [] ) => (
	[
		'tbkkt-container-inner',
		...tbkktContainerPanelBuildInnerContentWidthClassNames( attributes ),
		...( Array.isArray( layoutClassNames ) ? layoutClassNames : [] ),
	].join( ' ' )
)

export const tbkktContainerPanelBuildInnerStyle = ( attributes ) => {
	const style = {}
	if ( attributes.contentWidthMode === 'custom' && attributes.contentCustomMaxWidth ) style[ '--tbkkt--content--width' ] = attributes.contentCustomMaxWidth
	if ( attributes.contentWidthModeTablet === 'custom' && attributes.contentCustomMaxWidthTablet ) style[ '--tbkkt--content--width--tablet' ] = attributes.contentCustomMaxWidthTablet
	if ( attributes.contentWidthModeMobile === 'custom' && attributes.contentCustomMaxWidthMobile ) style[ '--tbkkt--content--width--mobile' ] = attributes.contentCustomMaxWidthMobile
	return Object.keys( style ).length
		? style
		: undefined
}

const tbkktContainerPanelBuildIconMaps = ( inlineIconApis ) => {
	const resolvedInlineIconApis = tbkktInlineIconsResolveApis( inlineIconApis )
	if ( ! resolvedInlineIconApis ) return { widthModeIcons: {} }

	const widthIcons = tbkktInlineIconsPick(
		[ 'alignNone', 'stretchWide', 'stretchFullWidth', 'settings' ],
		resolvedInlineIconApis
	)

	return {
		widthModeIcons: {
			none: widthIcons.alignNone,
			wide: widthIcons.stretchWide,
			full: widthIcons.stretchFullWidth,
			custom: widthIcons.settings,
		},
	}
}

const tbkktContainerPanelBuildSetWidthModeHandler = ( {
	attributes,
	setAttributes,
	modeKey,
	customKey,
	device,
} ) => ( nextMode ) => setAttributes( tbkktContainerPanelBuildSetWidthModePatch( attributes, nextMode, { modeKey, customKey, device } ) )

const tbkktContainerPanelBuildSetContentWidthModeHandler = ( {
	attributes,
	setAttributes,
	modeKey,
	customKey,
	device,
} ) => ( nextMode ) => setAttributes( tbkktContainerPanelBuildSetWidthModePatch( attributes, nextMode, { modeKey, customKey, device } ) )

export const tbkktContainerPanelRender = ( {
	i18n,
	attributes,
	setAttributes,
	initialOpen = true,
	inspectorGroup,
} ) => {
	const elementApi = window.wp && window.wp.element
		? window.wp.element
		: {}
	const resolvedEl = elementApi.createElement
	const resolvedFragment = elementApi.Fragment
	const components = window.wp && window.wp.components
		? window.wp.components
		: {}
	const resolvedPanelBody = components.PanelBody
	const previewDevice = tbkktResponsiveEngineUsePreviewDevice()

	if ( ! resolvedEl || ! resolvedFragment || ! resolvedPanelBody ) return null

	const {
		SelectControl,
		Button,
		RangeControl,
		ToggleGroupControl,
		ToggleGroupControlOption,
		Tooltip,
		Icon,
	} = tbkktContainerPanelResolveControls()
	if ( ! SelectControl || ! Button || ! RangeControl || ! ToggleGroupControl || ! ToggleGroupControlOption ) return null
	const { widthModeIcons } = tbkktContainerPanelBuildIconMaps()
	const resetLabel = i18n.reset
	const getResponsiveModeValue = ( modeKey ) => {
		const fallback = previewDevice === 'desktop'
			? 'none'
			: ''
		const raw = tbkktContainerPanelReadResponsiveAttr( attributes, modeKey, previewDevice )
		return tbkktContainerPanelNormalizeWidthMode( raw, fallback )
	}
	const getResponsiveCustomValue = ( customKey ) => tbkktContainerPanelReadResponsiveAttr( attributes, customKey, previewDevice )
	const blockModeValue = getResponsiveModeValue( 'blockWidthMode' )
	const blockCustomAttrKey = tbkktContainerPanelGetResponsiveAttrKey( 'blockCustomMaxWidth', previewDevice )
	const blockCustomRawValue = getResponsiveCustomValue( 'blockCustomMaxWidth' )
	const contentModeValue = getResponsiveModeValue( 'contentWidthMode' )
	const contentCustomAttrKey = tbkktContainerPanelGetResponsiveAttrKey( 'contentCustomMaxWidth', previewDevice )
	const contentCustomRawValue = getResponsiveCustomValue( 'contentCustomMaxWidth' )
	const onSetBlockWidthMode = tbkktContainerPanelBuildSetWidthModeHandler( {
		attributes,
		setAttributes,
		modeKey: 'blockWidthMode',
		customKey: 'blockCustomMaxWidth',
		device: previewDevice,
	} )
	const onSetContentWidthMode = tbkktContainerPanelBuildSetContentWidthModeHandler( {
		attributes,
		setAttributes,
		modeKey: 'contentWidthMode',
		customKey: 'contentCustomMaxWidth',
		device: previewDevice,
	} )

	const InspectorControls = window.wp && window.wp.blockEditor ? window.wp.blockEditor.InspectorControls : null

	const panelInner = resolvedEl(
	resolvedPanelBody,
	{
		title: i18n.container,
		initialOpen,
		className: tbkktResponsiveEnginePanelBodyClassName( 'tbkkt-panel tbkkt-panel-container tbkkt-panel-responsive', previewDevice ),
	},
	tbkktContainerPanelRenderControlLabel( resolvedEl, i18n.containerWidth, 'tbkkt-control-label-first', 'title', true ),
	tbkktIconButtonGroupRender( {
		el: resolvedEl,
		Tooltip,
		Icon,
		ToggleGroupControl,
		ToggleGroupControlOption,
		Button,
		value: blockModeValue,
		onChange: onSetBlockWidthMode,
		options: [
		{ value: 'none', label: i18n.none },
		{ value: 'wide', label: i18n.wide },
		{ value: 'full', label: i18n.full },
		{ value: 'custom', label: i18n.custom },
		],
		iconByValue: widthModeIcons,
		allowDeselect: true,
	} ),
	blockModeValue === 'custom'
		? resolvedEl( resolvedFragment, null,
			tbkktRangeNumberUnitControlRender( {
				el: resolvedEl,
				RangeControl,
				className: 'tbkkt-panel-container-block-max-width',
				label: '',
				value: tbkktContainerPanelParseSizeValue( blockCustomRawValue ).number,
				min: 0,
				max: 3000,
				step: 1,
				onValueChange: ( nextValue ) => setAttributes( {
					[ blockCustomAttrKey ]: tbkktContainerPanelFormatSizeValue( nextValue, tbkktContainerPanelParseSizeValue( blockCustomRawValue ).unit ),
				} ),
				unit: tbkktContainerPanelParseSizeValue( blockCustomRawValue ).unit,
				onUnitChange: ( unit ) => setAttributes( {
					[ blockCustomAttrKey ]: tbkktContainerPanelFormatSizeValue( tbkktContainerPanelParseSizeValue( blockCustomRawValue ).number, unit ),
				} ),
				units: tbkktContainerWidthAllowedUnits,
			} ),
			String( blockCustomRawValue || '' ).trim() !== ''
				? tbkktResetControlLinkRender( {
					el: resolvedEl,
					Button,
					className: 'tbkkt-panel-container-block-max-width-reset',
					label: resetLabel,
					onClick: () => setAttributes( { [ blockCustomAttrKey ]: '' } ),
				} )
				: null
		)
		: null,
	tbkktContainerPanelRenderControlLabel( resolvedEl, i18n.contentWidth, '', 'title', true ),
	tbkktIconButtonGroupRender( {
		el: resolvedEl,
		Tooltip,
		Icon,
		ToggleGroupControl,
		ToggleGroupControlOption,
		Button,
		value: contentModeValue,
		onChange: onSetContentWidthMode,
		options: [
			{ value: 'none', label: i18n.none },
			{ value: 'wide', label: i18n.wide },
			{ value: 'full', label: i18n.full },
			{ value: 'custom', label: i18n.custom },
		],
		iconByValue: widthModeIcons,
		allowDeselect: true,
	} ),
	contentModeValue === 'custom'
		? resolvedEl( resolvedFragment, null,
			tbkktRangeNumberUnitControlRender( {
				el: resolvedEl,
				RangeControl,
				className: 'tbkkt-panel-container-content-max-width',
				label: '',
				value: tbkktContainerPanelParseSizeValue( contentCustomRawValue ).number,
				min: 0,
				max: 3000,
				step: 1,
				onValueChange: ( nextValue ) => setAttributes( {
					[ contentCustomAttrKey ]: tbkktContainerPanelFormatSizeValue( nextValue, tbkktContainerPanelParseSizeValue( contentCustomRawValue ).unit ),
				} ),
				unit: tbkktContainerPanelParseSizeValue( contentCustomRawValue ).unit,
				onUnitChange: ( unit ) => setAttributes( {
					[ contentCustomAttrKey ]: tbkktContainerPanelFormatSizeValue( tbkktContainerPanelParseSizeValue( contentCustomRawValue ).number, unit ),
				} ),
				units: tbkktContainerWidthAllowedUnits,
			} ),
			String( contentCustomRawValue || '' ).trim() !== ''
				? tbkktResetControlLinkRender( {
					el: resolvedEl,
					Button,
					className: 'tbkkt-panel-container-content-max-width-reset',
					label: resetLabel,
					onClick: () => setAttributes( { [ contentCustomAttrKey ]: '' } ),
				} )
				: null
		)
		: null,
	tbkktContainerPanelRenderControlLabel( resolvedEl, i18n.htmlTag ),
	resolvedEl( SelectControl, {
		label: '',
		__next40pxDefaultSize: true,
		__nextHasNoMarginBottom: true,
		value: attributes.tagName || 'div',
		options: [ 'div', 'section', 'article', 'header', 'footer', 'aside', 'nav', 'main' ].map( ( tagNameOption ) => ( { label: tagNameOption, value: tagNameOption } ) ),
		onChange: ( tagName ) => setAttributes( { tagName } ),
	} )
	)

	return tbkktInspectorPanelWrapSlotContent(
		resolvedEl,
		InspectorControls,
		TBKKT_INSPECTOR_PANEL_GROUP_SETTINGS,
		inspectorGroup,
		panelInner
	)
}