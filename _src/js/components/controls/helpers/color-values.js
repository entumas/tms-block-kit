// --------------------------------------------------
//	Components: Controls: Helpers: Color values
// --------------------------------------------------


export const tbkktColorControlResolvePaletteHex = ( palette, slug ) => {
	if ( ! slug ) return undefined
	const entry = Array.isArray( palette )
		? palette.find( ( colorEntry ) => colorEntry && colorEntry.slug === slug )
		: undefined
	return entry && entry.color
		? entry.color : undefined
}

export const tbkktColorControlResolveSlugFromPickerValue = ( palette, newColor ) => {
	if ( ! newColor ) return ''
	const raw = String( newColor )
	const varMatch = raw.match( /--wp--preset--color--([a-z0-9-]+)/i )
	if ( varMatch ) return varMatch[ 1 ]
	const lower = raw.toLowerCase()
	const entry = Array.isArray( palette )
		? palette.find( ( colorEntry ) => colorEntry && String( colorEntry.color || '' ).toLowerCase() === lower )
		: undefined
	return entry && entry.slug
		? entry.slug
		: ''
}

export const tbkktColorControlNormalizeHoverCssVarValue = ( palette, raw ) => {
	const value = String( raw || '' ).trim()
	if ( ! value ) return ''
	if ( /^var\(/i.test( value ) ) return value
	const directSlugHex = tbkktColorControlResolvePaletteHex( palette, value )
	if ( directSlugHex ) return `var(--wp--preset--color--${ value })`
	if ( /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test( value ) ) {
		return `var(--wp--preset--color--${ value })`
	}
	if ( /^#|^(rgb|hsl)a?\(/i.test( value ) ) {
		const matchedSlug = tbkktColorControlResolveSlugFromPickerValue( palette, value )
		return matchedSlug
			? `var(--wp--preset--color--${ matchedSlug })`
			: value
	}
	const hex = tbkktColorControlResolvePaletteHex( palette, value )
	return hex || ( /^[a-z]{3,40}$/i.test( value ) ? value : '' )
}