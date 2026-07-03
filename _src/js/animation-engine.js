// --------------------------------------------------
//	Animation-engine.js
// --------------------------------------------------


;( () => {
	'use strict'

	if ( typeof window === 'undefined' || typeof document === 'undefined' ) return

	const tbkktAnimationEngineGetVariantKeyframes = ( config ) => {
		const variant = config && config.variant
			? config.variant
			: ''
		if ( ! variant ) return [ { opacity: 0 }, { opacity: 1 } ]

		const allowedDirections = [ 'down', 'up', 'left', 'right' ]
		const endsWithDirection = allowedDirections.some( ( dir ) => variant.endsWith( '-' + dir ) )
		const direction = endsWithDirection
			? variant.split( '-' ).pop()
			: ''
		const type = direction
			? variant.slice( 0, -1 * ( direction.length + 1 ) )
			: variant
		const distance = `${config.distance}${config.distanceUnit}`
		const translateByDirection = {
			down: `translate3d(0, -${distance}, 0)`,
			up: `translate3d(0, ${distance}, 0)`,
			left: `translate3d(-${distance}, 0, 0)`,
			right: `translate3d(${distance}, 0, 0)`,
		}
		const translate = direction && translateByDirection[ direction ]
			? translateByDirection[ direction ]
			: ''
		const transformFromParts = []
		const transformToParts = []
		const pushTransformPart = ( fromPart, toPart ) => {
			if ( fromPart ) transformFromParts.push( fromPart )
			if ( toPart ) transformToParts.push( toPart )
		}

		if ( type === 'slide' ) {
			if ( ! translate ) return [ { opacity: 0 }, { opacity: 1 } ]
			return [ { transform: translate }, { transform: 'translate3d(0, 0, 0)' } ]
		}

		if ( translate ) {
			pushTransformPart( translate, 'translate3d(0, 0, 0)' )
		}

		if ( type === 'zoom-in' ) {
			pushTransformPart( 'scale3d(.8, .8, 1)', 'scale3d(1, 1, 1)' )
		}
		if ( type === 'zoom-out' ) {
			pushTransformPart( 'scale3d(1.2, 1.2, 1)', 'scale3d(1, 1, 1)' )
		}
		if ( type === 'flip-x' || type === 'flip-y' ) {
			const axis = type === 'flip-x'
				? 'X'
				: 'Y'
			const sign = config.flipReverse
				? 1
				: -1
			const angle = sign * 56
			pushTransformPart( `perspective(700px) rotate${axis}(${angle}deg)`, `perspective(700px) rotate${axis}(0deg)` )
		}

		const transformFrom = transformFromParts.join( ' ' )
		const transformTo = transformToParts.join( ' ' )
		const fromFrame = { opacity: 0 }
		const toFrame = { opacity: 1 }
		if ( transformFrom ) fromFrame.transform = transformFrom
		if ( transformTo ) toFrame.transform = transformTo
		return [ fromFrame, toFrame ]
	}

	const tbkktAnimationEngineGetWAAPIOptions = ( config ) => {
		return {
			duration: config.duration,
			delay: config.delay,
			easing: config.easing,
			fill: 'both',
		}
	}

	if ( typeof window !== 'undefined' ) {
		window.tbkktAnimationEngine = {
			getVariantKeyframes: tbkktAnimationEngineGetVariantKeyframes,
			getWAAPIOptions: tbkktAnimationEngineGetWAAPIOptions,
		}
	}
} )()
