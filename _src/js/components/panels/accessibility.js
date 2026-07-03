// --------------------------------------------------
//	Components: Panels: Accessibility
// --------------------------------------------------


import {
	TBKKT_INSPECTOR_PANEL_GROUP_SETTINGS,
	tbkktInspectorPanelWrapSlotContent,
} from '../../infrastructure/inspector-panel-group.js'


const TBKKT_ACCESSIBILITY_ROLE_OPTIONS = ( i18n ) => [
	{ label: i18n.panelAccessibilityRoleNone || 'None', value: '' },
	{ label: 'Alert', value: 'alert' },
	{ label: 'Alert Dialog', value: 'alertdialog' },
	{ label: 'Application', value: 'application' },
	{ label: 'Article', value: 'article' },
	{ label: 'Banner', value: 'banner' },
	{ label: 'Cell', value: 'cell' },
	{ label: 'Checkbox', value: 'checkbox' },
	{ label: 'Column Header', value: 'columnheader' },
	{ label: 'Combobox', value: 'combobox' },
	{ label: 'Complementary', value: 'complementary' },
	{ label: 'Content Info', value: 'contentinfo' },
	{ label: 'Definition', value: 'definition' },
	{ label: 'Dialog', value: 'dialog' },
	{ label: 'Directory', value: 'directory' },
	{ label: 'Document', value: 'document' },
	{ label: 'Feed', value: 'feed' },
	{ label: 'Figure', value: 'figure' },
	{ label: 'Form', value: 'form' },
	{ label: 'Grid', value: 'grid' },
	{ label: 'Grid Cell', value: 'gridcell' },
	{ label: 'Group', value: 'group' },
	{ label: 'Heading', value: 'heading' },
	{ label: 'Image', value: 'img' },
	{ label: 'Link', value: 'link' },
	{ label: 'List', value: 'list' },
	{ label: 'Listbox', value: 'listbox' },
	{ label: 'List Item', value: 'listitem' },
	{ label: 'Log', value: 'log' },
	{ label: 'Main', value: 'main' },
	{ label: 'Math', value: 'math' },
	{ label: 'Menu', value: 'menu' },
	{ label: 'Menubar', value: 'menubar' },
	{ label: 'Menu Item', value: 'menuitem' },
	{ label: 'Menu Item Checkbox', value: 'menuitemcheckbox' },
	{ label: 'Menu Item Radio', value: 'menuitemradio' },
	{ label: 'Navigation', value: 'navigation' },
	{ label: 'None (presentation)', value: 'none' },
	{ label: 'Note', value: 'note' },
	{ label: 'Option', value: 'option' },
	{ label: 'Presentation', value: 'presentation' },
	{ label: 'Progress Bar', value: 'progressbar' },
	{ label: 'Radio', value: 'radio' },
	{ label: 'Radio Group', value: 'radiogroup' },
	{ label: 'Region', value: 'region' },
	{ label: 'Row', value: 'row' },
	{ label: 'Row Group', value: 'rowgroup' },
	{ label: 'Row Header', value: 'rowheader' },
	{ label: 'Scrollbar', value: 'scrollbar' },
	{ label: 'Search', value: 'search' },
	{ label: 'Searchbox', value: 'searchbox' },
	{ label: 'Separator', value: 'separator' },
	{ label: 'Slider', value: 'slider' },
	{ label: 'Spinbutton', value: 'spinbutton' },
	{ label: 'Status', value: 'status' },
	{ label: 'Switch', value: 'switch' },
	{ label: 'Tab', value: 'tab' },
	{ label: 'Table', value: 'table' },
	{ label: 'Tab List', value: 'tablist' },
	{ label: 'Tab Panel', value: 'tabpanel' },
	{ label: 'Term', value: 'term' },
	{ label: 'Textbox', value: 'textbox' },
	{ label: 'Timer', value: 'timer' },
	{ label: 'Toolbar', value: 'toolbar' },
	{ label: 'Tooltip', value: 'tooltip' },
	{ label: 'Tree', value: 'tree' },
	{ label: 'Tree Grid', value: 'treegrid' },
	{ label: 'Tree Item', value: 'treeitem' },
]

const tbkktAccessibilityPanelBuildResolvedApis = () => {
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
		Fragment: elementApi.Fragment,
		PanelBody: components.PanelBody,
		ToggleControl: components.ToggleControl,
		TextControl: components.TextControl,
		SelectControl: components.SelectControl,
		InspectorControls: blockEditor.InspectorControls,
	}
}

const tbkktAccessibilityPanelResolveAttributeKeys = ( accessibleAttributeKeys ) => {
	if ( accessibleAttributeKeys && typeof accessibleAttributeKeys === 'object' ) {
		return {
			decorative: accessibleAttributeKeys.decorative || 'accessibilityIsDecorative',
			label: accessibleAttributeKeys.label || 'accessibilityLabel',
		}
	}
	return {
		decorative: 'accessibilityIsDecorative',
		label: 'accessibilityLabel',
	}
}

export const tbkktAccessibilityPanelIsInUse = ( attributes, options = {} ) => {
	const { accessibilityPanelMode, accessibleAttributeKeys } = options

	if ( accessibilityPanelMode === 'accessible' ) {
		const attrKeys = tbkktAccessibilityPanelResolveAttributeKeys( accessibleAttributeKeys )
		const isDecorative = !! attributes[ attrKeys.decorative ]
		const label = String( attributes[ attrKeys.label ] || '' ).trim()
		return ! isDecorative || label !== ''
	}

	if ( accessibilityPanelMode === 'semantics' ) {
		const role = String( attributes.accessibilityRole || '' ).trim()
		const nameSource = String( attributes.accessibilityNameSource || 'auto' )
		const label = String( attributes.accessibilityLabel || '' ).trim()
		const ariaModal = !! attributes.accessibilityAriaModal
		const labelledBy = String( attributes.accessibilityLabelledBy || '' ).trim()
		return role !== '' || nameSource !== 'auto' || label !== '' || ariaModal || labelledBy !== ''
	}

	const attrKeys = tbkktAccessibilityPanelResolveAttributeKeys( accessibleAttributeKeys )
	const isDecorative = !! attributes[ attrKeys.decorative ]
	const accessibleLabel = String( attributes[ attrKeys.label ] || '' ).trim()
	const role = String( attributes.accessibilityRole || '' ).trim()
	const nameSource = String( attributes.accessibilityNameSource || 'auto' )
	const semanticsLabel = String( attributes.accessibilityLabel || '' ).trim()
	const ariaModal = !! attributes.accessibilityAriaModal
	const labelledBy = String( attributes.accessibilityLabelledBy || '' ).trim()

	return ! isDecorative
		|| accessibleLabel !== ''
		|| role !== ''
		|| nameSource !== 'auto'
		|| semanticsLabel !== ''
		|| ariaModal
		|| labelledBy !== ''
}

export const tbkktAccessibilityPanelRender = ( {
	attributes,
	setAttributes,
	i18n,
	accessibilityPanelMode,
	accessibleAttributeKeys,
	initialOpen = false,
	isInUse = false,
	inspectorGroup,
} ) => {
	const {
		el,
		Fragment,
		PanelBody,
		ToggleControl,
		TextControl,
		SelectControl,
		InspectorControls,
	} = tbkktAccessibilityPanelBuildResolvedApis()

	if ( ! el || ! PanelBody ) return null

	const resolvedInitialOpen = typeof initialOpen === 'boolean'
		? initialOpen
		: !! isInUse

	const attrKeys = tbkktAccessibilityPanelResolveAttributeKeys( accessibleAttributeKeys )

	const showAccessible = ! accessibilityPanelMode || accessibilityPanelMode === 'accessible'
	const showSemantics = ! accessibilityPanelMode || accessibilityPanelMode === 'semantics'

	const accessibleIsDecorative = !! attributes[ attrKeys.decorative ]
	const accessibleLabel = attributes[ attrKeys.label ] || ''

	const semanticsRole = attributes.accessibilityRole || ''
	const semanticsNameSource = attributes.accessibilityNameSource || 'auto'
	const semanticsLabel = attributes.accessibilityLabel || ''
	const semanticsAriaModal = !! attributes.accessibilityAriaModal
	const semanticsLabelledBy = attributes.accessibilityLabelledBy || ''

	const roleOptions = TBKKT_ACCESSIBILITY_ROLE_OPTIONS( i18n )

	const nameSourceOptions = [
		{ label: i18n.panelAccessibilityNameSourceAuto || 'Automatic (visible content)', value: 'auto' },
		{ label: i18n.panelAccessibilityNameSourceCustom || 'Custom label (aria-label)', value: 'custom' },
		{ label: i18n.panelAccessibilityNameSourceLabelledBy || 'Existing element (aria-labelledby)', value: 'labelledby' },
	]

	const accessibleSection = showAccessible
		? [
			el( ToggleControl, {
				key: 'accessible-decorative',
				label: i18n.panelAccessibilityDecorative,
				__next40pxDefaultSize: true,
				__nextHasNoMarginBottom: true,
				checked: accessibleIsDecorative,
				onChange: ( v ) => setAttributes( { [ attrKeys.decorative ]: v } ),
			} ),
			! accessibleIsDecorative && el( TextControl, {
				key: 'accessible-label',
				label: i18n.panelAccessibilityLabel,
				__next40pxDefaultSize: true,
				__nextHasNoMarginBottom: true,
				value: accessibleLabel,
				onChange: ( v ) => setAttributes( { [ attrKeys.label ]: v } ),
			} ),
		]
		: []

	const semanticsSection = showSemantics && SelectControl
		? [
			showAccessible && el( 'hr', {
				key: 'separator',
				className: 'tbkkt-panel-section-separator',
			} ),
			el( SelectControl, {
				key: 'semantics-role',
				label: i18n.panelAccessibilityRole || 'Role',
				__next40pxDefaultSize: true,
				__nextHasNoMarginBottom: true,
				value: semanticsRole,
				options: roleOptions,
				onChange: ( v ) => setAttributes( { accessibilityRole: v } ),
			} ),
			el( SelectControl, {
				key: 'semantics-name-source',
				label: i18n.panelAccessibilityNameSource || 'Accessible name',
				__next40pxDefaultSize: true,
				__nextHasNoMarginBottom: true,
				value: semanticsNameSource,
				options: nameSourceOptions,
				onChange: ( v ) => setAttributes( { accessibilityNameSource: v || 'auto' } ),
			} ),
			semanticsNameSource === 'custom' && el( TextControl, {
				key: 'semantics-label',
				label: '',
				placeholder: i18n.panelAccessibilityLabelCustom || 'Label text (aria-label)',
				__next40pxDefaultSize: true,
				__nextHasNoMarginBottom: true,
				value: semanticsLabel,
				onChange: ( v ) => setAttributes( { accessibilityLabel: v } ),
			} ),
			semanticsNameSource === 'labelledby' && el( TextControl, {
				key: 'semantics-labelledby',
				label: '',
				placeholder: i18n.panelAccessibilityLabelledBy || 'Element ID (aria-labelledby)',
				__next40pxDefaultSize: true,
				__nextHasNoMarginBottom: true,
				value: semanticsLabelledBy,
				onChange: ( v ) => setAttributes( { accessibilityLabelledBy: v } ),
			} ),
			semanticsRole === 'dialog' && el( ToggleControl, {
				key: 'semantics-aria-modal',
				label: i18n.panelAccessibilityAriaModal || 'Modal dialog',
				help: i18n.panelAccessibilityAriaModalHelp || 'Indicates whether assistive tech should treat the overlay as modal.',
				__next40pxDefaultSize: true,
				__nextHasNoMarginBottom: true,
				checked: semanticsAriaModal,
				onChange: ( v ) => setAttributes( { accessibilityAriaModal: v } ),
			} ),
		]
		: []

	const panelInner = el(
		PanelBody,
		{
			title: i18n.accessibility,
			initialOpen: resolvedInitialOpen,
			className: 'tbkkt-panel tbkkt-panel-accessibility',
		},
		...accessibleSection.filter( Boolean ),
		...semanticsSection.filter( Boolean )
	)

	return tbkktInspectorPanelWrapSlotContent(
		el,
		InspectorControls,
		TBKKT_INSPECTOR_PANEL_GROUP_SETTINGS,
		inspectorGroup,
		panelInner
	)
}