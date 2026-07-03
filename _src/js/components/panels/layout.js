// --------------------------------------------------
//	Components: Panels: Layout
// --------------------------------------------------


import { tbkktInlineIconsBuildElement, tbkktInlineIconsPick, tbkktInlineIconsResolveApis } from '../../tools/inline-icons.js'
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


const tbkktLayoutAllowedChildrenModes = [ 'auto', 'equal' ]
const tbkktLayoutAllowedFlexDirections = [ 'row', 'column', 'row-reverse', 'column-reverse' ]
const tbkktLayoutAllowedFlexWraps = [ 'nowrap', 'wrap', 'wrap-reverse' ]
const tbkktLayoutAllowedFlexJustify = [ 'flex-start', 'flex-end', 'center', 'space-between', 'space-around', 'space-evenly' ]
const tbkktLayoutAllowedFlexAlign = [ 'flex-start', 'flex-end', 'center', 'stretch', 'baseline' ]
const tbkktLayoutResponsiveAttrMap = Object.freeze( {
	flexDirection: Object.freeze( { desktop: 'flexDirection', tablet: 'flexDirectionTablet', mobile: 'flexDirectionMobile' } ),
	flexWrap: Object.freeze( { desktop: 'flexWrap', tablet: 'flexWrapTablet', mobile: 'flexWrapMobile' } ),
	childrenWidthMode: Object.freeze( { desktop: 'childrenWidthMode', tablet: 'childrenWidthModeTablet', mobile: 'childrenWidthModeMobile' } ),
	flexJustify: Object.freeze( { desktop: 'flexJustify', tablet: 'flexJustifyTablet', mobile: 'flexJustifyMobile' } ),
	flexAlign: Object.freeze( { desktop: 'flexAlign', tablet: 'flexAlignTablet', mobile: 'flexAlignMobile' } ),
} )

const tbkktLayoutPanelGetResponsiveAttrKey = ( key, device ) => {
	const mapped = tbkktLayoutResponsiveAttrMap[ key ]
	if ( ! mapped ) return key
	if ( device === 'tablet' ) return mapped.tablet || mapped.desktop
	if ( device === 'mobile' ) return mapped.mobile || mapped.desktop
	return mapped.desktop
}

const tbkktLayoutPanelRenderControlLabel = ( el, text, className, kind = 'title', responsive = false ) => {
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

const tbkktLayoutPanelButtonGroupHasSelectedValue = ( value, options ) => {
	const valueText = String( value || '' ).trim()
	if ( valueText === '' ) return false
	return Array.isArray( options ) && options.some( ( opt ) => String( opt && opt.value ? opt.value : '' ) === valueText )
}

const tbkktLayoutPanelRenderButtonChoices = ( {
	el,
	ToggleGroupControl,
	ToggleGroupControlOption,
	value,
	onChange,
	options,
	groupClassName,
	allowDeselect,
} ) => {
	const hasSelection = tbkktLayoutPanelButtonGroupHasSelectedValue( value, options )
	return el(
	ToggleGroupControl,
	{
		className: [ 'tbkkt-button-group', ! hasSelection ? 'tbkkt-button-group-no-selection' : '', groupClassName || '' ].filter( Boolean ).join( ' ' ),
		value,
		isBlock: true,
		__next40pxDefaultSize: true,
		__nextHasNoMarginBottom: true,
		isDeselectable: !! allowDeselect,
		onChange: ( nextValue ) => onChange( nextValue || '' ),
	},
	options.map( ( opt ) => el( ToggleGroupControlOption, {
		key: opt.value,
		value: opt.value,
		label: opt.label,
	} ) )
)
}

const tbkktLayoutPanelRenderIconButtonChoices = ( {
	el,
	Tooltip,
	Icon,
	ToggleGroupControl,
	ToggleGroupControlOption,
	value,
	onChange,
	options,
	iconByValue,
	groupClassName,
	iconClassByValue,
	allowDeselect,
} ) => {
	const hasIcons = !! ( iconByValue && Object.keys( iconByValue ).some( ( key ) => !! iconByValue[ key ] ) )
	const hasSelection = tbkktLayoutPanelButtonGroupHasSelectedValue( value, options )
	return el(
		ToggleGroupControl,
		{
			className: [ 'tbkkt-button-group', hasIcons ? 'tbkkt-button-group-icons' : '', ! hasSelection ? 'tbkkt-button-group-no-selection' : '', groupClassName || '' ].filter( Boolean ).join( ' ' ),
			value,
			isBlock: true,
			__next40pxDefaultSize: true,
			__nextHasNoMarginBottom: true,
			isDeselectable: !! allowDeselect,
			onChange: ( nextValue ) => onChange( nextValue || '' ),
		},
		options.map( ( opt ) => {
			const icon = iconByValue && iconByValue[ opt.value ]
			const iconClass = iconClassByValue && iconClassByValue[ opt.value ]
			const useIcon = !! ( icon && Icon )
			const optionLabel = useIcon
				? el( 'span', { className: [ 'tbkkt-button-group-choice-icon', iconClass || '' ].filter( Boolean ).join( ' ' ), 'aria-hidden': 'true' }, el( Icon, { icon, size: 20 } ) )
				: opt.label
			const optionEl = el(
				ToggleGroupControlOption,
				{
					key: opt.value,
					value: opt.value,
					label: optionLabel,
					'aria-label': useIcon ? opt.label : undefined,
				},
				null
			)
			return useIcon
				? el( Tooltip, { key: 'tip-' + opt.value, text: opt.label }, optionEl )
				: optionEl
		} )
	)
}

const tbkktLayoutPanelBuildResolvedControls = () => {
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
		ToggleGroupControl: toggleGroupControl,
		ToggleGroupControlOption: toggleGroupControlOption,
		Tooltip: components.Tooltip,
		Icon: components.Icon,
	}
}

export const tbkktLayoutPanelBuildClassNames = ( attributes ) => {
	const classes = [ 'tbkkt-layout' ]
	const layoutMode = attributes.layoutMode === 'grid'
		? 'grid'
		: 'flex'

	classes.push( 'tbkkt-layout-' + layoutMode )
	classes.push( layoutMode === 'grid' ? 'tbkkt-display-grid' : 'tbkkt-display-flex' )

	if ( attributes.flexDirection ) {
		const slug = String( attributes.flexDirection ).replace( /\s+/g, '-' )
		if ( tbkktLayoutAllowedFlexDirections.includes( slug ) ) classes.push( 'tbkkt-flex-direction-' + slug )
	}
	if ( attributes.flexDirectionTablet ) {
		const slug = String( attributes.flexDirectionTablet ).replace( /\s+/g, '-' )
		if ( tbkktLayoutAllowedFlexDirections.includes( slug ) ) classes.push( 'tbkkt-flex-direction-' + slug + '-tablet' )
	}
	if ( attributes.flexDirectionMobile ) {
		const slug = String( attributes.flexDirectionMobile ).replace( /\s+/g, '-' )
		if ( tbkktLayoutAllowedFlexDirections.includes( slug ) ) classes.push( 'tbkkt-flex-direction-' + slug + '-mobile' )
	}
	if ( attributes.flexWrap ) {
		const slug = String( attributes.flexWrap ).replace( /\s+/g, '-' )
		if ( tbkktLayoutAllowedFlexWraps.includes( slug ) ) classes.push( 'tbkkt-flex-wrap-' + slug )
	}
	if ( attributes.flexWrapTablet ) {
		const slug = String( attributes.flexWrapTablet ).replace( /\s+/g, '-' )
		if ( tbkktLayoutAllowedFlexWraps.includes( slug ) ) classes.push( 'tbkkt-flex-wrap-' + slug + '-tablet' )
	}
	if ( attributes.flexWrapMobile ) {
		const slug = String( attributes.flexWrapMobile ).replace( /\s+/g, '-' )
		if ( tbkktLayoutAllowedFlexWraps.includes( slug ) ) classes.push( 'tbkkt-flex-wrap-' + slug + '-mobile' )
	}
	if ( attributes.flexJustify ) {
		const slug = String( attributes.flexJustify ).replace( /\s+/g, '-' )
		if ( tbkktLayoutAllowedFlexJustify.includes( slug ) ) classes.push( 'tbkkt-justify-content-' + slug )
	}
	if ( attributes.flexJustifyTablet ) {
		const slug = String( attributes.flexJustifyTablet ).replace( /\s+/g, '-' )
		if ( tbkktLayoutAllowedFlexJustify.includes( slug ) ) classes.push( 'tbkkt-justify-content-' + slug + '-tablet' )
	}
	if ( attributes.flexJustifyMobile ) {
		const slug = String( attributes.flexJustifyMobile ).replace( /\s+/g, '-' )
		if ( tbkktLayoutAllowedFlexJustify.includes( slug ) ) classes.push( 'tbkkt-justify-content-' + slug + '-mobile' )
	}
	if ( attributes.flexAlign ) {
		const slug = String( attributes.flexAlign ).replace( /\s+/g, '-' )
		if ( tbkktLayoutAllowedFlexAlign.includes( slug ) ) classes.push( 'tbkkt-align-items-' + slug )
	}
	if ( attributes.flexAlignTablet ) {
		const slug = String( attributes.flexAlignTablet ).replace( /\s+/g, '-' )
		if ( tbkktLayoutAllowedFlexAlign.includes( slug ) ) classes.push( 'tbkkt-align-items-' + slug + '-tablet' )
	}
	if ( attributes.flexAlignMobile ) {
		const slug = String( attributes.flexAlignMobile ).replace( /\s+/g, '-' )
		if ( tbkktLayoutAllowedFlexAlign.includes( slug ) ) classes.push( 'tbkkt-align-items-' + slug + '-mobile' )
	}

	const childrenWidthMode = attributes.childrenWidthMode || ''
	if ( childrenWidthMode && tbkktLayoutAllowedChildrenModes.includes( childrenWidthMode ) ) {
		classes.push( 'tbkkt-layout-children-' + childrenWidthMode )
	}
	const childrenWidthModeTablet = attributes.childrenWidthModeTablet || ''
	if ( childrenWidthModeTablet && tbkktLayoutAllowedChildrenModes.includes( childrenWidthModeTablet ) ) {
		classes.push( 'tbkkt-layout-children-' + childrenWidthModeTablet + '-tablet' )
	}
	const childrenWidthModeMobile = attributes.childrenWidthModeMobile || ''
	if ( childrenWidthModeMobile && tbkktLayoutAllowedChildrenModes.includes( childrenWidthModeMobile ) ) {
		classes.push( 'tbkkt-layout-children-' + childrenWidthModeMobile + '-mobile' )
	}

	return classes
}

const tbkktLayoutPanelBuildIconMaps = ( inlineIconApis ) => {
	const panelIcons = inlineIconApis
		? tbkktInlineIconsPick( [
			'arrowRight',
			'arrowDown',
			'arrowLeft',
			'arrowUp',
			'justifyLeft',
			'justifyCenter',
			'justifyRight',
			'justifyStretch',
			'keyboardReturn',
		], inlineIconApis )
		: {}

	const layoutIconBaseline = inlineIconApis
		? tbkktInlineIconsBuildElement( 'baseline', inlineIconApis )
		: null
	const layoutIconSpaceEvenly = inlineIconApis
		? tbkktInlineIconsBuildElement( 'spaceEvenly', inlineIconApis )
		: null
	const layoutIconSpaceBetween = inlineIconApis
		? tbkktInlineIconsBuildElement( 'spaceBetween', inlineIconApis )
		: null
	const layoutIconSpaceAround = inlineIconApis
		? tbkktInlineIconsBuildElement( 'spaceAround', inlineIconApis )
		: null

	return {
		directionIcons: {
			row: panelIcons.arrowRight,
			column: panelIcons.arrowDown,
			'row-reverse': panelIcons.arrowLeft,
			'column-reverse': panelIcons.arrowUp,
		},
		justifyIcons: {
			'flex-start': panelIcons.justifyLeft,
			center: panelIcons.justifyCenter,
			'flex-end': panelIcons.justifyRight,
			'space-between': layoutIconSpaceBetween,
			'space-around': layoutIconSpaceAround,
			'space-evenly': layoutIconSpaceEvenly,
		},
		alignIcons: {
			stretch: panelIcons.justifyStretch,
			'flex-start': panelIcons.justifyLeft,
			center: panelIcons.justifyCenter,
			'flex-end': panelIcons.justifyRight,
			baseline: layoutIconBaseline,
		},
		wrapIcons: {
			nowrap: panelIcons.arrowRight,
			wrap: panelIcons.keyboardReturn,
			'wrap-reverse': panelIcons.keyboardReturn,
		},
	}
}

export const tbkktLayoutPanelRender = ( {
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
	const components = window.wp && window.wp.components
		? window.wp.components
		: {}
	const resolvedPanelBody = components.PanelBody
	const resolvedInlineIconApis = tbkktInlineIconsResolveApis()
	const { directionIcons, justifyIcons, alignIcons, wrapIcons } = tbkktLayoutPanelBuildIconMaps( resolvedInlineIconApis )
	const previewDevice = tbkktResponsiveEngineUsePreviewDevice()
	if ( ! resolvedEl || ! resolvedPanelBody ) return null

	const {
		ToggleGroupControl,
		ToggleGroupControlOption,
		Tooltip,
		Icon,
	} = tbkktLayoutPanelBuildResolvedControls()
	if ( ! ToggleGroupControl || ! ToggleGroupControlOption ) return null
	const getResponsiveValue = ( key ) => {
		const attrKey = tbkktLayoutPanelGetResponsiveAttrKey( key, previewDevice )
		return String( attributes[ attrKey ] || '' )
	}
	const setResponsiveValue = ( key, value ) => {
		const attrKey = tbkktLayoutPanelGetResponsiveAttrKey( key, previewDevice )
		setAttributes( { [ attrKey ]: value || '' } )
	}
	const getEffectiveResponsiveValue = ( key, device ) => {
		const mapped = tbkktLayoutResponsiveAttrMap[ key ]
		if ( ! mapped ) return ''
		const desktop = String( attributes[ mapped.desktop ] || '' )
		const tablet = String( attributes[ mapped.tablet ] || '' )
		const mobile = String( attributes[ mapped.mobile ] || '' )
		if ( device === 'mobile' ) return mobile || tablet || desktop
		if ( device === 'tablet' ) return tablet || desktop
		return desktop
	}
	const activeDirection = getEffectiveResponsiveValue( 'flexDirection', previewDevice )
	const isColumnAxis = activeDirection === 'column' || activeDirection === 'column-reverse'
	const activeChildrenWidthMode = getResponsiveValue( 'childrenWidthMode' )

	const InspectorControls = window.wp && window.wp.blockEditor ? window.wp.blockEditor.InspectorControls : null

	const panelInner = resolvedEl(
	resolvedPanelBody,
	{
		title: i18n.layout,
		initialOpen,
		className: tbkktResponsiveEnginePanelBodyClassName( 'tbkkt-panel tbkkt-panel-layout tbkkt-panel-responsive', previewDevice ),
	},
	tbkktLayoutPanelRenderControlLabel( resolvedEl, i18n.display, 'tbkkt-control-label-first' ),
	resolvedEl(
		ToggleGroupControl,
		{
			className: 'tbkkt-button-group tbkkt-button-group-text tbkkt-button-group-text-mode',
			value: attributes.layoutMode === 'grid' ? 'grid' : 'flex',
			isBlock: true,
			__next40pxDefaultSize: true,
			__nextHasNoMarginBottom: true,
			onChange: ( nextValue ) => setAttributes( { layoutMode: nextValue || 'flex' } ),
		},
	resolvedEl( ToggleGroupControlOption, { value: 'flex', label: i18n.flex } ),
	resolvedEl( ToggleGroupControlOption, {
		value: 'grid',
		label: i18n.grid,
		'aria-label': i18n.grid,
		disabled: true,
	} )
	),
	tbkktLayoutPanelRenderControlLabel( resolvedEl, i18n.direction, '', 'title', true ),
	tbkktLayoutPanelRenderIconButtonChoices( { el: resolvedEl, Tooltip, Icon, ToggleGroupControl, ToggleGroupControlOption, value: getResponsiveValue( 'flexDirection' ), onChange: ( v ) => setResponsiveValue( 'flexDirection', v ), options: [
		{ value: 'row', label: i18n.row },
		{ value: 'column', label: i18n.column },
		{ value: 'row-reverse', label: i18n.rowReverse },
		{ value: 'column-reverse', label: i18n.columnReverse },
	], iconByValue: directionIcons, allowDeselect: true } ),
	tbkktLayoutPanelRenderControlLabel( resolvedEl, i18n.wrap, '', 'title', true ),
	tbkktLayoutPanelRenderIconButtonChoices( { el: resolvedEl, Tooltip, Icon, ToggleGroupControl, ToggleGroupControlOption, value: getResponsiveValue( 'flexWrap' ), onChange: ( v ) => setResponsiveValue( 'flexWrap', v ), options: [
		{ value: 'nowrap', label: i18n.noWrap },
		{ value: 'wrap', label: i18n.wrap },
		{ value: 'wrap-reverse', label: i18n.wrapReverse },
	], iconByValue: wrapIcons, groupClassName: 'tbkkt-button-group-icons-wrap', iconClassByValue: { 'wrap-reverse': 'tbkkt-button-group-choice-icon-flip-vertical' }, allowDeselect: true } ),
	tbkktLayoutPanelRenderControlLabel( resolvedEl, i18n.childrenSize, '', 'title', true ),
	tbkktLayoutPanelRenderButtonChoices( { el: resolvedEl, ToggleGroupControl, ToggleGroupControlOption, value: ( activeChildrenWidthMode === 'auto' || activeChildrenWidthMode === 'equal' ) ? activeChildrenWidthMode : '', onChange: ( v ) => setResponsiveValue( 'childrenWidthMode', v ), options: [
		{ value: 'auto', label: i18n.auto },
		{ value: 'equal', label: i18n.equal },
	], groupClassName: 'tbkkt-button-group-text tbkkt-button-group-text-framed tbkkt-panel-layout-children-size', allowDeselect: true } ),
	tbkktLayoutPanelRenderControlLabel( resolvedEl, i18n.justifyContent, '', 'title', true ),
	tbkktLayoutPanelRenderIconButtonChoices( { el: resolvedEl, Tooltip, Icon, ToggleGroupControl, ToggleGroupControlOption, value: getResponsiveValue( 'flexJustify' ), onChange: ( v ) => setResponsiveValue( 'flexJustify', v ), options: [
		{ value: 'flex-start', label: i18n.start },
		{ value: 'center', label: i18n.center },
		{ value: 'flex-end', label: i18n.end },
		{ value: 'space-between', label: i18n.spaceBetween },
		{ value: 'space-around', label: i18n.spaceAround },
		{ value: 'space-evenly', label: i18n.spaceEvenly },
	], iconByValue: justifyIcons, groupClassName: isColumnAxis ? 'tbkkt-button-group-icons-axis-rotate-90' : '', allowDeselect: true } ),
	tbkktLayoutPanelRenderControlLabel( resolvedEl, i18n.alignItems, '', 'title', true ),
	tbkktLayoutPanelRenderIconButtonChoices( { el: resolvedEl, Tooltip, Icon, ToggleGroupControl, ToggleGroupControlOption, value: getResponsiveValue( 'flexAlign' ), onChange: ( v ) => setResponsiveValue( 'flexAlign', v ), options: [
		{ value: 'stretch', label: i18n.stretch },
		{ value: 'flex-start', label: i18n.start },
		{ value: 'center', label: i18n.center },
		{ value: 'flex-end', label: i18n.end },
		{ value: 'baseline', label: i18n.baseline },
	], iconByValue: alignIcons, groupClassName: isColumnAxis ? '' : 'tbkkt-button-group-icons-axis-rotate-90', iconClassByValue: { baseline: 'tbkkt-button-group-choice-icon-baseline-ccw' }, allowDeselect: true } )
	)

	return tbkktInspectorPanelWrapSlotContent(
		resolvedEl,
		InspectorControls,
		TBKKT_INSPECTOR_PANEL_GROUP_SETTINGS,
		inspectorGroup,
		panelInner
	)
}