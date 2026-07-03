// --------------------------------------------------
//	Components: Shared: Accessibility
// --------------------------------------------------


const TBKKT_ACCESSIBILITY_VALID_ROLES = [
	'alert', 'alertdialog', 'application', 'article', 'banner', 'cell', 'checkbox', 'columnheader', 'combobox', 'complementary', 'contentinfo', 'definition', 'dialog', 'directory', 'document', 'feed', 'figure', 'form', 'grid', 'gridcell', 'group', 'heading', 'img', 'link', 'list', 'listbox', 'listitem', 'log', 'main', 'math', 'menu', 'menubar', 'menuitem', 'menuitemcheckbox', 'menuitemradio', 'navigation', 'none', 'note', 'option', 'presentation', 'progressbar', 'radio', 'radiogroup', 'region', 'row', 'rowgroup', 'rowheader', 'scrollbar', 'search', 'searchbox', 'separator', 'slider', 'spinbutton', 'status', 'switch', 'tab', 'table', 'tablist', 'tabpanel', 'term', 'textbox', 'timer', 'toolbar', 'tooltip', 'tree', 'treegrid', 'treeitem',
]

const tbkktAccessibilitySanitizeRole = ( role ) => {
	const cleaned = String( role || '' ).trim()
	if ( cleaned === '' ) return ''
	return TBKKT_ACCESSIBILITY_VALID_ROLES.includes( cleaned ) ? cleaned : ''
}

export const tbkktAccessibilityBuildSemanticsDomAttrs = ( attributes ) => {
	const attrs = {}

	if ( ! attributes || typeof attributes !== 'object' ) return attrs

	const role = tbkktAccessibilitySanitizeRole( attributes.accessibilityRole )
	if ( ! role ) return attrs

	attrs.role = role

	const nameSource = String( attributes.accessibilityNameSource || 'auto' ).trim()

	if ( nameSource === 'custom' ) {
		const label = String( attributes.accessibilityLabel || '' ).trim()
		if ( label !== '' ) {
			attrs[ 'aria-label' ] = label
		}
	} else if ( nameSource === 'labelledby' ) {
		const labelledBy = String( attributes.accessibilityLabelledBy || '' ).trim()
		if ( labelledBy !== '' ) {
			attrs[ 'aria-labelledby' ] = labelledBy
		}
	}

	if ( role === 'dialog' && attributes.accessibilityAriaModal === true ) {
		attrs[ 'aria-modal' ] = 'true'
	}

	return attrs
}