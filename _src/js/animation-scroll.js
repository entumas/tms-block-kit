// --------------------------------------------------
//	Animation-scroll.js
// --------------------------------------------------


;( () => {
	'use strict'

	if ( typeof window === 'undefined' || typeof document === 'undefined' ) return

	const SELECTOR = '.tbkkt-animation[data-tbkkt-animation-scroll-variant]'
	const ROOT_MARGIN = '0px 0px -10% 0px'
	const THRESHOLD = 0.2
	const REDUCED_MOTION = window.matchMedia && window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches
	const IS_EDITOR = !!document.querySelector( '.block-editor-page' )
	const ACTIVE_ANIMATIONS = new WeakMap()
	const PLAYED_ONCE = new WeakSet()
	const REPEAT_IN_VIEW = new WeakSet()

	const tbkktAnimationScrollClearInlineAnimationStyles = ( node ) => {
		if ( ! node || ! node.style ) return
		node.style.opacity = ''
		node.style.transform = ''
	}

	const tbkktAnimationScrollIsAnimating = ( node ) => {
		const animation = ACTIVE_ANIMATIONS.get( node )
		return !!(
			animation
			&& ( animation.playState === 'running' || animation.playState === 'pending' )
		)
	}

	const tbkktAnimationScrollIsFullyHidden = ( entry ) => {
		if ( ! entry || entry.isIntersecting ) return false
		return entry.intersectionRatio <= 0
	}

	const tbkktAnimationScrollQueueRepeatReset = ( node ) => {
		const animation = ACTIVE_ANIMATIONS.get( node )
		const finishReset = () => {
			REPEAT_IN_VIEW.delete( node )
			tbkktAnimationScrollDeactivate( node )
		}

		if ( ! animation ) {
			finishReset()
			return
		}

		if ( animation.playState === 'finished' ) {
			finishReset()
			return
		}

		animation.addEventListener( 'finish', finishReset, { once: true } )
		animation.addEventListener( 'cancel', finishReset, { once: true } )
	}

	const tbkktAnimationScrollReadRuntimeValues = ( node ) => {
		if ( ! node || ! node.dataset ) return null
		const durationRaw = node.dataset
			? Number( node.dataset.tbkktAnimationScrollDuration )
			: NaN
		const delayRaw = node.dataset
			? Number( node.dataset.tbkktAnimationScrollDelay )
			: NaN
		const distanceRaw = node.dataset
			? Number( node.dataset.tbkktAnimationScrollDistance )
			: NaN
		const distanceUnitRaw = node.dataset
			? String( node.dataset.tbkktAnimationScrollDistanceUnit || '' )
			: ''
		const flipReverseRaw = node.dataset
			? String( node.dataset.tbkktAnimationScrollFlipReverse || '0' )
			: '0'
		const easingRaw = node.dataset
			? String( node.dataset.tbkktAnimationScrollEasing || '' )
			: ''
		const variantRaw = node.dataset
			? String( node.dataset.tbkktAnimationScrollVariant || '' )
			: ''
		const duration = Number.isFinite( durationRaw )
			? Math.max( 0, Math.round( durationRaw ) )
			: 400
		const delay = Number.isFinite( delayRaw )
			? Math.max( 0, Math.round( delayRaw ) )
			: 0
		const distance = Number.isFinite( distanceRaw )
			? Math.max( 0, Math.round( distanceRaw ) )
			: 200
		const distanceUnit = [ 'px', '%', 'em', 'rem', 'vw', 'vh' ].includes( distanceUnitRaw )
			? distanceUnitRaw
			: 'px'
		const flipReverse = flipReverseRaw === '1'
		const easing = [ 'linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out' ].includes( easingRaw )
			? easingRaw
			: 'ease'
		const variant = variantRaw.trim().toLowerCase()

		return { duration, delay, easing, variant, distance, distanceUnit, flipReverse }
	}

	const tbkktAnimationScrollActivate = ( node ) => {
		if ( ! node || ! node.classList ) return
		const engine = window.tbkktAnimationEngine
		if ( ! engine || typeof engine.getVariantKeyframes !== 'function' || typeof engine.getWAAPIOptions !== 'function' ) return

		const config = tbkktAnimationScrollReadRuntimeValues( node )
		if ( ! config || ! config.variant ) return
		const prev = ACTIVE_ANIMATIONS.get( node )
		if ( prev && typeof prev.cancel === 'function' ) prev.cancel()
		ACTIVE_ANIMATIONS.delete( node )

		node.classList.remove( 'is-pending' )
		node.classList.remove( 'is-active' )
		tbkktAnimationScrollClearInlineAnimationStyles( node )
		node.classList.add( 'is-active' )
		window.requestAnimationFrame( () => {
			if ( typeof node.animate !== 'function' ) return
			const animation = node.animate(
				engine.getVariantKeyframes( config ),
				engine.getWAAPIOptions( config )
			)
			ACTIVE_ANIMATIONS.set( node, animation )
			animation.onfinish = () => {
				if ( ACTIVE_ANIMATIONS.get( node ) === animation ) ACTIVE_ANIMATIONS.delete( node )
			}
			animation.oncancel = () => {
				if ( ACTIVE_ANIMATIONS.get( node ) === animation ) ACTIVE_ANIMATIONS.delete( node )
			}
		} )
	}

	const tbkktAnimationScrollDeactivate = ( node ) => {
		if ( ! node || ! node.classList ) return
		if ( tbkktAnimationScrollIsAnimating( node ) ) return
		const prev = ACTIVE_ANIMATIONS.get( node )
		if ( prev && typeof prev.cancel === 'function' ) prev.cancel()
		ACTIVE_ANIMATIONS.delete( node )
		tbkktAnimationScrollClearInlineAnimationStyles( node )
		node.classList.remove( 'is-active' )
		node.classList.add( 'is-pending' )
	}

	const tbkktAnimationScrollInitNode = ( node ) => {
		if ( ! node || ! node.dataset ) return false
		const variant = String( node.dataset.tbkktAnimationScrollVariant || '' ).trim()
		if ( ! variant ) return false
		if ( REDUCED_MOTION ) {
			node.classList.remove( 'is-pending' )
			node.classList.add( 'is-active' )
			return false
		}
		if ( IS_EDITOR ) {
			node.classList.remove( 'is-pending' )
			return false
		}
		node.classList.add( 'is-pending' )
		return true
	}

	const tbkktAnimationScrollFindBlockNodeByClientId = ( clientId ) => {
		if ( ! clientId ) return null
		const walk = ( doc, depth ) => {
			if ( ! doc || depth > 10 ) return null
			try {
				const candidates = doc.querySelectorAll( '[data-tbkkt-animation-client-id]' )
				for ( let i = 0; i < candidates.length; i++ ) {
					const n = candidates[ i ]
					if ( n && n.dataset && n.dataset.tbkktAnimationClientId === clientId ) return n
				}
			} catch ( e ) {
				return null
			}
			const frames = doc.querySelectorAll( 'iframe' )
			for ( let f = 0; f < frames.length; f++ ) {
				try {
					const child = frames[ f ].contentDocument
					const hit = walk( child, depth + 1 )
					if ( hit ) return hit
				} catch ( e ) {
					// Cross-origin iframe.
				}
			}
			return null
		}
		return walk( document, 0 )
	}

	const tbkktAnimationScrollBoot = () => {
		const nodes = Array.from( document.querySelectorAll( SELECTOR ) || [] )
		if ( nodes.length === 0 ) return

		if ( typeof IntersectionObserver !== 'function' ) {
			nodes.forEach( ( node ) => {
				if ( IS_EDITOR ) {
					node.classList.remove( 'is-pending' )
					return
				}
				node.classList.add( 'is-active' )
			} )
			return
		}

		const observer = new IntersectionObserver(
			( entries ) => {
				entries.forEach( ( entry ) => {
					const node = entry.target
					const repeat = node && node.dataset && node.dataset.tbkktAnimationScrollRepeat === '1'

					if ( entry.isIntersecting ) {
						if ( ! repeat ) {
							if ( PLAYED_ONCE.has( node ) ) return
							tbkktAnimationScrollActivate( node )
							PLAYED_ONCE.add( node )
							return
						}

						if ( REPEAT_IN_VIEW.has( node ) ) return
						REPEAT_IN_VIEW.add( node )
						tbkktAnimationScrollActivate( node )
						return
					}

					if ( ! repeat || ! tbkktAnimationScrollIsFullyHidden( entry ) ) return
					if ( tbkktAnimationScrollIsAnimating( node ) ) {
						tbkktAnimationScrollQueueRepeatReset( node )
						return
					}

					REPEAT_IN_VIEW.delete( node )
					tbkktAnimationScrollDeactivate( node )
				} )
			},
			{
				root: null,
				rootMargin: ROOT_MARGIN,
				threshold: [ 0, THRESHOLD ],
			}
		)

		nodes.forEach( ( node ) => {
			const canObserve = tbkktAnimationScrollInitNode( node )
			if ( canObserve ) observer.observe( node )
		} )
	}

	window.addEventListener( 'tbkkt:animation-preview', ( ev ) => {
		const clientId = ev && ev.detail ? String( ev.detail.clientId || '' ) : ''
		if ( ! clientId ) return
		const node = tbkktAnimationScrollFindBlockNodeByClientId( clientId )
		if ( ! node ) return
		tbkktAnimationScrollActivate( node )
	} )

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', tbkktAnimationScrollBoot )
	} else {
		tbkktAnimationScrollBoot()
	}
} )()