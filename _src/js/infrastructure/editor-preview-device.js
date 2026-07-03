// --------------------------------------------------
//	Infrastructure: Editor preview device
// --------------------------------------------------


export const TBKKT_EDITOR_PREVIEW_DEVICE_MOBILE_CLASS = 'is-device-mobile'
export const TBKKT_EDITOR_PREVIEW_DEVICE_TABLET_CLASS = 'is-device-tablet'
export const TBKKT_EDITOR_PREVIEW_DEVICE_DESKTOP_CLASS = 'is-device-desktop'
export const TBKKT_EDITOR_PREVIEW_DEVICE_ROOT_CLASSES  = [
	TBKKT_EDITOR_PREVIEW_DEVICE_MOBILE_CLASS,
	TBKKT_EDITOR_PREVIEW_DEVICE_TABLET_CLASS,
	TBKKT_EDITOR_PREVIEW_DEVICE_DESKTOP_CLASS,
]


// Falsy or unknown → undefined (for chained fallbacks)
export const tbkktEditorPreviewDeviceParseValue = ( deviceType ) => {
	if ( deviceType == null || deviceType === '' ) return undefined
	const device = String( deviceType ).toLowerCase()
	if ( device === 'mobile' || device === 'tablet' || device === 'desktop' ) return device
	return undefined
}


// Falsy or unknown → `'desktop'` (React state, labels)
export const tbkktEditorPreviewDeviceNormalizeValue = ( deviceType ) => tbkktEditorPreviewDeviceParseValue( deviceType ) || 'desktop'


// Raw value from core/editor (may be undefined)
export const tbkktEditorPreviewDeviceGetTypeFromStore = () => {
	const select = wp.data && wp.data.select
	if ( ! select ) return undefined
	// core/editor first: getDeviceType is the modern API (WP 6.5+) and avoids __experimentalGetPreviewDeviceType deprecation warnings
	const stores = [ 'core/editor', 'core/edit-post', 'core/edit-site' ]
	const getters = [ 'getDeviceType', 'getPreviewDeviceType', '__experimentalGetPreviewDeviceType' ]
	for ( let i = 0; i < stores.length; i++ ) {
		const store = select( stores[ i ] )
		if ( ! store ) continue
		for ( let j = 0; j < getters.length; j++ ) {
			const getterName = getters[ j ]
			if ( typeof store[ getterName ] !== 'function' ) continue
			try {
				const value = store[ getterName ]()
				if ( value != null && value !== '' ) return value
			} catch ( e ) {
				// Ignore store/method mismatches across WP versions
			}
		}
	}
	return undefined
}


// Fallback when the data store has not updated yet (toolbar device buttons)
export const tbkktEditorPreviewDeviceGetTypeFromUi = () => {
	if ( ! document || ! document.querySelector ) return undefined
	const isPressed = ( selector ) => {
		try {
			return !! document.querySelector( selector )
		} catch ( e ) {
			return false
		}
	}
	if ( isPressed( 'button[aria-pressed="true"][aria-label*="mobile" i]' ) ) {
		return 'mobile'
	}
	if ( isPressed( 'button[aria-pressed="true"][aria-label*="tablet" i]' ) ) {
		return 'tablet'
	}
	if ( isPressed( 'button[aria-pressed="true"][aria-label*="desktop" i]' ) ) {
		return 'desktop'
	}
	return undefined
}

export const tbkktEditorPreviewDeviceRemoveClassesFromElement = ( el ) => {
	if ( ! el || ! el.classList ) return
	TBKKT_EDITOR_PREVIEW_DEVICE_ROOT_CLASSES.forEach( ( c ) => el.classList.remove( c ) )
}


// Panel/sidebar roots: only mobile + tablet get an extra class (matches prior engine + font-size behaviour)
export const tbkktEditorPreviewDeviceApplyClassesToPanelRoot = ( el, device ) => {
	if ( ! el || ! el.classList ) return
	tbkktEditorPreviewDeviceRemoveClassesFromElement( el )
	if ( device === 'mobile' ) el.classList.add( TBKKT_EDITOR_PREVIEW_DEVICE_MOBILE_CLASS )
	else if ( device === 'tablet' ) el.classList.add( TBKKT_EDITOR_PREVIEW_DEVICE_TABLET_CLASS )
}


// Class name for panel wrapper arrays, or null on desktop
export const tbkktEditorPreviewDeviceGetPanelClass = ( device ) => {
	if ( device === 'mobile' ) return TBKKT_EDITOR_PREVIEW_DEVICE_MOBILE_CLASS
	if ( device === 'tablet' ) return TBKKT_EDITOR_PREVIEW_DEVICE_TABLET_CLASS
	return null
}