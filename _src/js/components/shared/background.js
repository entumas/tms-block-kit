// --------------------------------------------------
//	Components: Shared: Background
// --------------------------------------------------


export const tbkktBackgroundGetOverlayOpacityPercent = ( opacity ) => {
	if ( typeof opacity !== 'number' || Number.isNaN( opacity ) ) return undefined

	const clamped = Math.max( 0, Math.min( 1, opacity ) )
	return Math.round( ( clamped * 100 ) / 5 ) * 5
}