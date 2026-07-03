// --------------------------------------------------
//	Tools: Block root classes
// --------------------------------------------------


export const tbkktBlockEditorOrderRootClassName = ( className, blockSlug ) => {
	const slug = String( blockSlug || '' ).trim().toLowerCase().replace( /[^a-z0-9-]+/g, '' )
	if ( ! slug ) return String( className || '' ).trim()

	const wpClass = 'wp-block-tbkkt-' + slug
	const rootClass = 'tbkkt-' + slug
	const tokens = String( className || '' ).trim().split( /\s+/ ).filter( Boolean )
	const seen = new Set()
	const out = []
	const push = ( t ) => {
		if ( ! t || seen.has( t ) ) return
		seen.add( t )
		out.push( t )
	}

	for ( let i = 0; i < tokens.length; i += 1 ) {
		if ( tokens[ i ] === wpClass ) push( tokens[ i ] )
	}
	for ( let i = 0; i < tokens.length; i += 1 ) {
		if ( tokens[ i ] === rootClass ) push( tokens[ i ] )
	}
	for ( let i = 0; i < tokens.length; i += 1 ) {
		if ( tokens[ i ] !== wpClass && tokens[ i ] !== rootClass ) push( tokens[ i ] )
	}

	return out.join( ' ' )
}