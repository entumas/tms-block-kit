// --------------------------------------------------
//	Post types: Overlay: Animation attrs
// --------------------------------------------------


const TBKKT_OVERLAY_ANIMATION_ALLOWED_TYPES = [
	'fade',
	'slide',
	'zoom',
	'flip',
	'rotate',
	'bounce',
]

const tbkktOverlayAnimationGetSafeSlug = ( value ) => {
	const slug = String( value || '' ).trim().toLowerCase().replace( /[^a-z0-9-]/g, '' )
	return TBKKT_OVERLAY_ANIMATION_ALLOWED_TYPES.includes( slug ) ? slug : ''
}

const tbkktOverlayAnimationBuildVariant = ( type, direction ) => {
	const safeType = tbkktOverlayAnimationGetSafeSlug( type )
	if ( ! safeType ) return ''
	const dir = String( direction || 'normal' ).trim().toLowerCase()
	const suffixMap = {
		normal: '',
		top: 'down',
		bottom: 'up',
		left: 'left',
		right: 'right',
	}
	const suffix = suffixMap[ dir ] || ''
	return suffix
		? `${ safeType }-${ suffix }`
		: safeType
}

const tbkktOverlayAnimationBuildPhaseDataAttrs = ( attrs, phaseKey ) => {
	const prefix = phaseKey === 'close'
		? 'tbkktAnimationOverlayClose'
		: 'tbkktAnimationOverlayOpen'
	const dataPrefix = phaseKey === 'close'
		? 'data-tbkkt-animation-overlay-close'
		: 'data-tbkkt-animation-overlay-open'

	const type = tbkktOverlayAnimationGetSafeSlug( attrs[ `${ prefix }Type` ] || '' )
	if ( ! type ) return {}

	const variant = tbkktOverlayAnimationBuildVariant( type, attrs[ `${ prefix }Direction` ] || 'normal' )
	if ( ! variant ) return {}

	const durationRaw = Number( attrs[ `${ prefix }Duration` ] )
	const delayRaw = Number( attrs[ `${ prefix }Delay` ] )
	const distanceRaw = Number( attrs[ `${ prefix }Distance` ] )
	const distanceUnitRaw = String( attrs[ `${ prefix }DistanceUnit` ] || 'px' )
	const easingRaw = String( attrs[ `${ prefix }Easing` ] || 'ease' )

	const duration = Number.isFinite( durationRaw )
		? Math.max( 0, Math.round( durationRaw ) )
		: 400
	const delay = Number.isFinite( delayRaw )
		? Math.max( 0, Math.round( delayRaw ) )
		: 0
	const distance = Number.isFinite( distanceRaw )
		? Math.max( 0, Math.round( distanceRaw ) )
		: 200
	const allowedUnits = [ 'px', '%', 'em', 'rem', 'vw', 'vh' ]
	const distanceUnit = allowedUnits.includes( distanceUnitRaw )
		? distanceUnitRaw
		: 'px'
	const allowedEasing = [ 'linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out' ]
	const easing = allowedEasing.includes( easingRaw )
		? easingRaw
		: 'ease'
	const flipReverse = attrs[ `${ prefix }FlipReverse` ]
		? '1'
		: '0'

	return {
		[ `${ dataPrefix }-variant` ]: variant,
		[ `${ dataPrefix }-duration` ]: String( duration ),
		[ `${ dataPrefix }-delay` ]: String( delay ),
		[ `${ dataPrefix }-distance` ]: String( distance ),
		[ `${ dataPrefix }-distance-unit` ]: distanceUnit,
		[ `${ dataPrefix }-easing` ]: easing,
		[ `${ dataPrefix }-flip-reverse` ]: flipReverse,
	}
}

export const tbkktOverlayBuildOverlayPhaseDataAttrs = ( blockAttrs ) => {
	const attrs = blockAttrs || {}
	return {
		...tbkktOverlayAnimationBuildPhaseDataAttrs( attrs, 'open' ),
		...tbkktOverlayAnimationBuildPhaseDataAttrs( attrs, 'close' ),
	}
}

export const tbkktOverlayGetAnimationIdDataAttrs = ( overlayPostId ) => {
	const id = Number( overlayPostId ) || 0
	if ( id <= 0 ) return {}
	return { 'data-tbkkt-animation-id': String( id ) }
}