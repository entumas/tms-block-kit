// --------------------------------------------------
//	Utils: Copy text to clipboard
// --------------------------------------------------


export const tbkktCopyTextToClipboard = async ( text ) => {
	const value = String( text || '' )
	if ( value === '' ) return false

	if ( typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function' ) {
		try {
			await navigator.clipboard.writeText( value )
			return true
		} catch ( error ) {
			// Fall through to legacy copy
		}
	}

	try {
		const textarea = document.createElement( 'textarea' )
		textarea.value = value
		textarea.setAttribute( 'readonly', '' )
		textarea.style.position = 'fixed'
		textarea.style.left = '-9999px'
		document.body.appendChild( textarea )
		textarea.select()
		const copied = document.execCommand( 'copy' )
		document.body.removeChild( textarea )
		return !! copied
	} catch ( error ) {
		return false
	}
}