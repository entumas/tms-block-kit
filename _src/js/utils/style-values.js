// --------------------------------------------------
// Utils: Style values
// --------------------------------------------------


export const TBKKT_STYLE_VALUE_LENGTH_UNITS = [ 'px', 'em', 'rem', '%', 'vw', 'vh' ]

const LENGTH_TOKEN_PATTERN = /^-?\d+(?:\.\d+)?(?:px|em|rem|%|vw|vh)$/i
const LENGTH_PARSE_PATTERN = /^(-?\d+(?:\.\d+)?)(px|em|rem|%|vw|vh)$/i


export const tbkktStyleValueSanitizeLength = ( raw ) => {
	const value = String( raw || '' ).trim()
	if ( ! value ) return ''
	return LENGTH_TOKEN_PATTERN.test( value )
		? value.toLowerCase()
		: ''
}


export const tbkktStyleValueParseLength = ( raw ) => {
	const value = String( raw || '' ).trim()
	if ( ! value ) return null

	const matched = value.match( LENGTH_PARSE_PATTERN )
	if ( ! matched ) return null

	const numberValue = Number( matched[ 1 ] )
	if ( Number.isNaN( numberValue ) || ! Number.isFinite( numberValue ) ) return null

	const unit = String( matched[ 2 ] ).toLowerCase()
	if ( ! TBKKT_STYLE_VALUE_LENGTH_UNITS.includes( unit ) ) return null

	return { number: numberValue, unit }
}


export const tbkktStyleValueFormatLength = ( number, unit ) => {
	if ( typeof number !== 'number' || Number.isNaN( number ) || ! Number.isFinite( number ) ) return ''
	const safeUnit = TBKKT_STYLE_VALUE_LENGTH_UNITS.includes( unit )
		? unit
		: 'px'
	return tbkktStyleValueSanitizeLength( String( number ) + safeUnit )
}


export const tbkktStyleValueClampInt = ( raw, min, max ) => {
	if ( raw === '' || raw == null ) return undefined

	const numberValue = Number( raw )
	if ( ! Number.isFinite( numberValue ) ) return undefined

	return Math.max( min, Math.min( max, Math.round( numberValue ) ) )
}


export const tbkktStyleValueSanitizeUnit = ( raw, allowedUnits = TBKKT_STYLE_VALUE_LENGTH_UNITS ) => {
	const unit = String( raw || '' ).trim().toLowerCase()
	if ( unit === '%' ) return '%'

	const safe = unit.replace( /[^a-z0-9\-]+/g, '' )
	return allowedUnits.includes( safe )
		? safe
		: 'px'
}