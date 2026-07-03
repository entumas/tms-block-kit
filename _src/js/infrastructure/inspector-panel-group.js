// --------------------------------------------------
//	Infrastructure: Inspector panel group
// --------------------------------------------------


export const TBKKT_INSPECTOR_PANEL_GROUP_SETTINGS = 'settings'
export const TBKKT_INSPECTOR_PANEL_GROUP_STYLES = 'styles'

const tbkktInspectorPanelGroupAllowed = Object.freeze( [
	TBKKT_INSPECTOR_PANEL_GROUP_SETTINGS,
	TBKKT_INSPECTOR_PANEL_GROUP_STYLES,
] )


export const tbkktInspectorPanelGroupResolve = ( defaultGroup, inspectorGroup ) => {
	const fallback = tbkktInspectorPanelGroupAllowed.includes( defaultGroup )
		? defaultGroup
		: TBKKT_INSPECTOR_PANEL_GROUP_SETTINGS
	if ( inspectorGroup === undefined || inspectorGroup === null || inspectorGroup === '' ) return fallback
	const next = String( inspectorGroup )
	return tbkktInspectorPanelGroupAllowed.includes( next )
		? next
		: fallback
}


export const tbkktInspectorPanelWrapSlotContent = ( el, InspectorControls, defaultGroup, inspectorGroup, innerNode ) => {
	if ( innerNode == null ) return innerNode
	if ( ! el || ! InspectorControls ) return innerNode
	const group = tbkktInspectorPanelGroupResolve( defaultGroup, inspectorGroup )
	return el( InspectorControls, { group }, innerNode )
}