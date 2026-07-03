// --------------------------------------------------
//	Post types: Overlay: Panel inner blocks
// --------------------------------------------------


const TBKKT_OVERLAY_PANEL_TOGGLE_BLOCK_SELECTOR = '.block-editor-block-list__block[data-type="tbkkt/overlay-toggle"]'

export const tbkktOverlayPanelMoveToggleBlocksToBranch = ( innerRoot, branchRoot ) => {
	if ( ! innerRoot || ! branchRoot ) return

	const toggleBlocks = innerRoot.querySelectorAll( TBKKT_OVERLAY_PANEL_TOGGLE_BLOCK_SELECTOR )
	if ( ! toggleBlocks.length ) return

	toggleBlocks.forEach( ( blockEl ) => {
		if ( branchRoot.contains( blockEl ) ) return
		branchRoot.appendChild( blockEl )
	} )
}