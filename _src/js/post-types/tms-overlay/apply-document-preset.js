// --------------------------------------------------
//	Post types: Overlay: Apply document preset
// --------------------------------------------------


const TBKKT_OVERLAY_SHELL_BLOCK       = 'tbkkt/overlay-shell'
const TBKKT_OVERLAY_PANEL_BLOCK       = 'tbkkt/overlay-panel'
const TBKKT_OVERLAY_TOGGLE_BLOCK      = 'tbkkt/overlay-toggle'
const TBKKT_OVERLAY_PRESET_ATTR_UNSET = '__tbkkt_unset__'


const tbkktOverlayFindShellBlockClientId = ( select ) => {
	const blockEditor = select( 'core/block-editor' )
	if ( ! blockEditor || typeof blockEditor.getBlocks !== 'function' ) return null

	const topBlocks = blockEditor.getBlocks()
	const shellBlock = topBlocks.find( ( block ) => block.name === TBKKT_OVERLAY_SHELL_BLOCK )
	return shellBlock
		? shellBlock.clientId
		: null
}


const tbkktOverlayFindPanelAndToggleClientIds = ( select, shellClientId ) => {
	const blockEditor = select( 'core/block-editor' )
	if ( ! blockEditor || ! shellClientId ) return { panelClientId: null, toggleClientId: null }

	const shellChildren = blockEditor.getBlocks( shellClientId )
	const panelBlock = shellChildren.find( ( block ) => block.name === TBKKT_OVERLAY_PANEL_BLOCK )
	if ( ! panelBlock ) return { panelClientId: null, toggleClientId: null }

	const panelChildren = blockEditor.getBlocks( panelBlock.clientId )
	const toggleBlock = panelChildren.find( ( block ) => block.name === TBKKT_OVERLAY_TOGGLE_BLOCK )

	return {
		panelClientId: panelBlock.clientId,
		toggleClientId: toggleBlock
			? toggleBlock.clientId
			: null,
	}
}


const tbkktOverlayNormalizePresetAttrs = ( attrs ) => {
	if ( ! attrs || typeof attrs !== 'object' ) return attrs

	const normalized = {}
	Object.entries( attrs ).forEach( ( [ key, value ] ) => {
		normalized[ key ] = value === null || value === TBKKT_OVERLAY_PRESET_ATTR_UNSET
			? undefined
			: value
	} )
	return normalized
}


export const tbkktOverlayApplyDocumentPreset = ( preset, documentEditorConfig = {} ) => {
	const select = window.wp.data.select
	const dispatch = window.wp.data.dispatch
	if ( ! select || ! dispatch ) return

	const presets = documentEditorConfig.presets && typeof documentEditorConfig.presets === 'object'
		? documentEditorConfig.presets
		: {}
	const presetPayload = presets[ preset ]
	if ( ! presetPayload || typeof presetPayload !== 'object' ) return

	const shellClientId = tbkktOverlayFindShellBlockClientId( select )
	if ( ! shellClientId ) return

	const { panelClientId, toggleClientId } = tbkktOverlayFindPanelAndToggleClientIds( select, shellClientId )
	const blockEditor = dispatch( 'core/block-editor' )
	if ( ! blockEditor || typeof blockEditor.updateBlockAttributes !== 'function' ) return

	if ( presetPayload.shell && typeof presetPayload.shell === 'object' ) {
		blockEditor.updateBlockAttributes( shellClientId, tbkktOverlayNormalizePresetAttrs( presetPayload.shell ) )
	}

	if ( panelClientId && presetPayload.panel && typeof presetPayload.panel === 'object' ) {
		blockEditor.updateBlockAttributes( panelClientId, tbkktOverlayNormalizePresetAttrs( presetPayload.panel ) )
	}

	if ( toggleClientId && presetPayload.toggle && typeof presetPayload.toggle === 'object' ) {
		blockEditor.updateBlockAttributes( toggleClientId, tbkktOverlayNormalizePresetAttrs( presetPayload.toggle ) )
	}
}