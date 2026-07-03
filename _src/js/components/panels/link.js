// --------------------------------------------------
//	Components: Panels: Link
// --------------------------------------------------


import {
	TBKKT_INSPECTOR_PANEL_GROUP_SETTINGS,
	tbkktInspectorPanelWrapSlotContent,
} from '../../infrastructure/inspector-panel-group.js'


const tbkktLinkPanelBuildResolvedApis = () => {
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
		TextControl: components.TextControl,
		ToggleControl: components.ToggleControl,
		InspectorControls: blockEditor.InspectorControls,
	}
}

export const tbkktLinkPanelRender = ( {
	url = '',
	newTab = false,
	rel = '',
	onUrlChange,
	onNewTabChange,
	onRelChange,
	i18n,
	initialOpen = false,
	isInUse = false,
	inspectorGroup,
} ) => {
	const { el, PanelBody, TextControl, ToggleControl, InspectorControls } = tbkktLinkPanelBuildResolvedApis()
	if ( ! el || ! PanelBody || ! TextControl || ! ToggleControl ) return null
	const resolvedInitialOpen = typeof initialOpen === 'boolean'
		? initialOpen
		: !! isInUse

	const panelInner = el(
		PanelBody,
		{
			title: i18n.link,
			initialOpen: resolvedInitialOpen,
			className: 'tbkkt-panel tbkkt-panel-link',
		},
		el( TextControl, {
			label: i18n.url,
			__next40pxDefaultSize: true,
			__nextHasNoMarginBottom: true,
			value: url,
			onChange: onUrlChange,
		} ),
		el( ToggleControl, {
			label: i18n.openInNewTab,
			__next40pxDefaultSize: true,
			__nextHasNoMarginBottom: true,
			checked: !! newTab,
			onChange: onNewTabChange,
		} ),
		el( TextControl, {
			label: i18n.panelLinkRel,
			__next40pxDefaultSize: true,
			__nextHasNoMarginBottom: true,
			value: rel,
			onChange: onRelChange,
		} ),
		el(
			'p',
			{ className: 'tbkkt-inspector-help' },
			i18n.panelLinkRelHelp
		)
	)

	return tbkktInspectorPanelWrapSlotContent(
		el,
		InspectorControls,
		TBKKT_INSPECTOR_PANEL_GROUP_SETTINGS,
		inspectorGroup,
		panelInner
	)
}