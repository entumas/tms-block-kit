// --------------------------------------------------
//	Components: Panels: Hover color
// --------------------------------------------------


import { tbkktColorControlRenderRow } from '../controls/color.js'
import {
	tbkktColorControlNormalizeHoverCssVarValue,
	tbkktColorControlResolvePaletteHex,
	tbkktColorControlResolveSlugFromPickerValue,
} from '../controls/helpers/color-values.js'
import {
	TBKKT_INSPECTOR_PANEL_GROUP_STYLES,
	tbkktInspectorPanelWrapSlotContent,
} from '../../infrastructure/inspector-panel-group.js'


const tbkktHoverColorPanelBuildResolvedApis = () => {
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
		el: typeof elementApi.createElement === 'function' ? elementApi.createElement : null,
		PanelBody: components.PanelBody,
		Button: components.Button,
		Dropdown: components.Dropdown,
		ColorPalette: components.ColorPalette,
		InspectorControls: blockEditor.InspectorControls,
	}
}

export const tbkktHoverColorBuildSurfaceProps = ( {
	palette,
	textRaw,
	backgroundRaw,
	textTarget = 'root',
	backgroundTarget = 'root',
} ) => {
	const textValue = String( textRaw || '' ).trim()
	const backgroundValue = String( backgroundRaw || '' ).trim()

	const textHex = textValue && ( /^#|^(rgb|hsl)|^var\(/i.test( textValue ) )
		? textValue
		: ( tbkktColorControlResolvePaletteHex( palette, textValue ) || '' )
	const backgroundHex = backgroundValue && ( /^#|^(rgb|hsl)|^var\(/i.test( backgroundValue ) )
		? backgroundValue
		: ( tbkktColorControlResolvePaletteHex( palette, backgroundValue ) || '' )

	const textCssVar = tbkktColorControlNormalizeHoverCssVarValue( palette, textValue )
	const backgroundCssVar = tbkktColorControlNormalizeHoverCssVarValue( palette, backgroundValue )

	const nodeSurfaces = {}
	const addToNode = ( nodeName, className, cssProp, cssValue ) => {
		if ( ! nodeSurfaces[ nodeName ] ) nodeSurfaces[ nodeName ] = { classNames: [], style: {} }
		nodeSurfaces[ nodeName ].classNames.push( className )
		nodeSurfaces[ nodeName ].style[ cssProp ] = cssValue
	}

	if ( textCssVar ) addToNode( textTarget || 'root', 'tbkkt-has-text-color-hover', '--tbkkt--hover-color--text-color', textCssVar )
	if ( backgroundCssVar ) addToNode( backgroundTarget || 'root', 'tbkkt-has-background-hover', '--tbkkt--hover-color--background-color', backgroundCssVar )

	return {
		textHex,
		backgroundHex,
		nodeSurfaces,
	}
}

export const tbkktHoverColorResolveAttributeValueFromPicker = ( palette, newColor ) => {
	if ( ! newColor ) return ''
	const paletteSlug = tbkktColorControlResolveSlugFromPickerValue( palette, newColor )
	return paletteSlug || String( newColor )
}

export const tbkktHoverColorPanelBuildInspectorProps = ( {
	setAttributes,
	themeColors,
	hoverSurface,
	i18n,
	textAttr = 'hoverColor',
	backgroundAttr = 'hoverBackground',
	initialOpen = false,
	isInUse = false,
	panelClassName = 'tbkkt-panel-hover-color',
	inspectorGroup,
} ) => {
	const textValueHex = hoverSurface && hoverSurface.textHex
	const backgroundValueHex = hoverSurface && hoverSurface.backgroundHex

	return {
		i18n,
		initialOpen,
		isInUse,
		panelClassName,
		colors: themeColors,
		textValueHex,
		backgroundValueHex,
		onTextChange: ( newColor ) => {
			if ( ! newColor ) {
				setAttributes( { [ textAttr ]: '' } )
				return
			}
			setAttributes( {
				[ textAttr ]: tbkktHoverColorResolveAttributeValueFromPicker( themeColors, newColor ),
			} )
		},
		onTextReset: () => setAttributes( { [ textAttr ]: '' } ),
		onBackgroundChange: ( newColor ) => {
			if ( ! newColor ) {
				setAttributes( { [ backgroundAttr ]: '' } )
				return
			}
			setAttributes( {
				[ backgroundAttr ]: tbkktHoverColorResolveAttributeValueFromPicker( themeColors, newColor ),
			} )
		},
		onBackgroundReset: () => setAttributes( { [ backgroundAttr ]: '' } ),
		inspectorGroup,
	}
}

export const tbkktHoverColorPanelIsInUse = ( { textRaw, backgroundRaw } ) => {
	const has = ( value ) => String( value || '' ).trim() !== ''
	return has( textRaw ) || has( backgroundRaw )
}

export const tbkktHoverColorPanelRender = ( {
	i18n,
	initialOpen = false,
	colors,
	textClassName = 'tbkkt-panel-hover-color-text',
	textValueHex,
	onTextChange,
	onTextReset,
	backgroundClassName = 'tbkkt-panel-hover-color-background',
	backgroundValueHex,
	onBackgroundChange,
	onBackgroundReset,
	panelClassName = 'tbkkt-panel-hover-color',
	isInUse = false,
	inspectorGroup,
} ) => {
	const {
		el,
		PanelBody,
		Button,
		Dropdown,
		ColorPalette,
		InspectorControls,
	} = tbkktHoverColorPanelBuildResolvedApis()

	if ( ! el || ! PanelBody || ! Button || ! Dropdown || ! ColorPalette ) return null

	const resolvedInitialOpen = typeof initialOpen === 'boolean'
		? initialOpen
		: !! isInUse

	const panelInner = el(
		PanelBody,
		{ title: i18n.hoverColor, initialOpen: resolvedInitialOpen, className: [ 'tbkkt-panel', panelClassName ].filter( Boolean ).join( ' ' ) },
		tbkktColorControlRenderRow( {
			el,
			Button,
			Dropdown,
			ColorPalette,
			className: textClassName,
			colors,
			valueHex: textValueHex,
			buttonLabel: i18n.text,
			resetLabel: i18n.reset,
			onChange: onTextChange,
			onReset: onTextReset,
		} ),
		tbkktColorControlRenderRow( {
			el,
			Button,
			Dropdown,
			ColorPalette,
			className: backgroundClassName,
			colors,
			valueHex: backgroundValueHex,
			buttonLabel: i18n.background,
			resetLabel: i18n.reset,
			onChange: onBackgroundChange,
			onReset: onBackgroundReset,
		} )
	)

	return tbkktInspectorPanelWrapSlotContent(
		el,
		InspectorControls,
		TBKKT_INSPECTOR_PANEL_GROUP_STYLES,
		inspectorGroup,
		panelInner
	)
}