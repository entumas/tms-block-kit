// --------------------------------------------------
//	Animation-overlay.js
// --------------------------------------------------


import { tbkktDisableScroll, tbkktEnableScrollDelayed } from './utils/scroll-control.js'


;( () => {
	'use strict'

	if ( typeof window === 'undefined' || typeof document === 'undefined' ) return

	const SELECTOR_SHELL = '.tbkkt-overlay-shell'
	const SELECTOR_TOGGLE = '.tbkkt-overlay-toggle'
	const SELECTOR_LAYER = '.tbkkt-overlay-backdrop, .tbkkt-overlay-panel'
	const TRIGGER_CLASS_PATTERN = /^js-tbkkt-overlay-(open|close)-(\d+)$/
	const IS_EDITOR = !!document.querySelector( '.block-editor-page' )
	const REDUCED_MOTION = window.matchMedia && window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches
	const ACTIVE_ANIMATIONS = new WeakMap()
	const EDITOR_PREVIEW_SHELL_STATE = new WeakMap()

	const STATE_CLOSED = 'is-overlay-closed'
	const STATE_OPENING = 'is-overlay-opening'
	const STATE_OPEN = 'is-overlay-open'
	const STATE_CLOSING = 'is-overlay-closing'
	const ALL_STATES = [ STATE_CLOSED, STATE_OPENING, STATE_OPEN, STATE_CLOSING ]

	const tbkktAnimationOverlaySetShellState = ( shell, state ) => {
		if ( ! shell || ! shell.classList ) return
		ALL_STATES.forEach( ( s ) => shell.classList.remove( s ) )
		if ( state && ALL_STATES.includes( state ) ) shell.classList.add( state )
	}

	const tbkktAnimationOverlayGetCurrentState = ( shell ) => {
		if ( ! shell || ! shell.classList ) return STATE_CLOSED
		for ( let i = 0; i < ALL_STATES.length; i++ ) {
			if ( shell.classList.contains( ALL_STATES[ i ] ) ) return ALL_STATES[ i ]
		}
		return STATE_CLOSED
	}

	const tbkktAnimationOverlayGetLayersForShell = ( shell ) => {
		if ( ! shell ) return []
		const seen = new Set()
		const layers = []
		const pushLayer = ( layer ) => {
			if ( ! layer || seen.has( layer ) ) return
			seen.add( layer )
			layers.push( layer )
		}

		// Always prefer layers inside this shell (backdrop + panel), not a single global match.
		Array.from( shell.querySelectorAll( SELECTOR_LAYER ) || [] ).forEach( pushLayer )
		if ( layers.length ) return layers

		const animationId = shell.dataset && shell.dataset.tbkktAnimationId
		if ( ! animationId ) return layers

		Array.from(
			document.querySelectorAll( `${SELECTOR_LAYER}[data-tbkkt-animation-id="${animationId}"]` ) || []
		).forEach( pushLayer )

		return layers
	}

	const tbkktAnimationOverlayApplyStylesFromKeyframe = ( layer, frame ) => {
		if ( ! layer || ! frame ) return
		if ( frame.opacity !== undefined ) {
			layer.style.opacity = String( frame.opacity )
		}
		if ( frame.transform !== undefined ) {
			layer.style.transform = frame.transform
		} else {
			layer.style.removeProperty( 'transform' )
		}
	}

	const tbkktAnimationOverlayApplyLayerClosedVisual = ( layer ) => {
		if ( ! layer ) return
		const config = tbkktAnimationOverlayReadLayerConfig( layer, 'Open' )
		const engine = window.tbkktAnimationEngine
		if ( ! config || ! config.variant || ! engine || typeof engine.getVariantKeyframes !== 'function' ) {
			layer.style.opacity = '0'
			layer.style.visibility = 'hidden'
			layer.style.pointerEvents = 'none'
			return
		}
		const keyframes = engine.getVariantKeyframes( config )
		if ( ! keyframes.length ) {
			layer.style.opacity = '0'
			layer.style.visibility = 'hidden'
			layer.style.pointerEvents = 'none'
			return
		}
		tbkktAnimationOverlayApplyStylesFromKeyframe( layer, keyframes[ 0 ] )
		const isHidden = keyframes[ 0 ].opacity === 0 || keyframes[ 0 ].opacity === '0'
		layer.style.visibility = isHidden ? 'hidden' : 'visible'
		layer.style.pointerEvents = 'none'
	}

	const tbkktAnimationOverlayApplyLayerOpenVisual = ( layer ) => {
		if ( ! layer ) return
		const config = tbkktAnimationOverlayReadLayerConfig( layer, 'Open' )
		const engine = window.tbkktAnimationEngine
		if ( ! config || ! config.variant || ! engine || typeof engine.getVariantKeyframes !== 'function' ) {
			layer.style.removeProperty( 'opacity' )
			layer.style.removeProperty( 'transform' )
			layer.style.visibility = 'visible'
			layer.style.pointerEvents = ''
			return
		}
		const keyframes = engine.getVariantKeyframes( config )
		if ( ! keyframes.length ) return
		const lastFrame = keyframes[ keyframes.length - 1 ]
		tbkktAnimationOverlayApplyStylesFromKeyframe( layer, lastFrame )
		layer.style.visibility = 'visible'
		layer.style.pointerEvents = ''
	}

	const tbkktAnimationOverlayPrepareLayersForAnimation = ( layers ) => {
		layers.forEach( ( layer ) => {
			if ( ! layer || ! layer.style ) return
			layer.style.visibility = 'visible'
			layer.style.pointerEvents = ''
		} )
	}

	const tbkktAnimationOverlayReadLayerConfig = ( layer, phase ) => {
		if ( ! layer || ! layer.dataset ) return null
		const prefix = `tbkktAnimationOverlay${phase}`
		const variantRaw = layer.dataset[ `${prefix}Variant` ] || ''
		const durationRaw = Number( layer.dataset[ `${prefix}Duration` ] )
		const delayRaw = Number( layer.dataset[ `${prefix}Delay` ] )
		const distanceRaw = Number( layer.dataset[ `${prefix}Distance` ] )
		const distanceUnitRaw = String( layer.dataset[ `${prefix}DistanceUnit` ] || '' )
		const easingRaw = String( layer.dataset[ `${prefix}Easing` ] || '' )
		const flipReverseRaw = String( layer.dataset[ `${prefix}FlipReverse` ] || '0' )

		const duration = Number.isFinite( durationRaw ) ? Math.max( 0, Math.round( durationRaw ) ) : 400
		const delay = Number.isFinite( delayRaw ) ? Math.max( 0, Math.round( delayRaw ) ) : 0
		const distance = Number.isFinite( distanceRaw ) ? Math.max( 0, Math.round( distanceRaw ) ) : 200
		const distanceUnit = [ 'px', '%', 'em', 'rem', 'vw', 'vh' ].includes( distanceUnitRaw ) ? distanceUnitRaw : 'px'
		const easing = [ 'linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out' ].includes( easingRaw ) ? easingRaw : 'ease'
		const flipReverse = flipReverseRaw === '1'
		const variant = variantRaw.trim().toLowerCase()

		return { variant, duration, delay, distance, distanceUnit, easing, flipReverse }
	}

	const tbkktAnimationOverlayAnimateLayer = ( layer, phase, onComplete ) => {
		if ( ! layer ) return
		const engine = window.tbkktAnimationEngine
		if ( ! engine || typeof engine.getVariantKeyframes !== 'function' || typeof engine.getWAAPIOptions !== 'function' ) {
			if ( typeof onComplete === 'function' ) onComplete()
			return
		}

		const config = tbkktAnimationOverlayReadLayerConfig( layer, phase )
		if ( ! config || ! config.variant ) {
			if ( typeof onComplete === 'function' ) onComplete()
			return
		}

		const prev = ACTIVE_ANIMATIONS.get( layer )
		if ( prev && typeof prev.cancel === 'function' ) prev.cancel()

		if ( REDUCED_MOTION ) {
			if ( phase === 'Open' ) {
				tbkktAnimationOverlayApplyLayerOpenVisual( layer )
			} else {
				tbkktAnimationOverlayApplyLayerClosedVisual( layer )
			}
			if ( typeof onComplete === 'function' ) onComplete()
			return
		}

		if ( typeof layer.animate !== 'function' ) {
			if ( typeof onComplete === 'function' ) onComplete()
			return
		}

		const keyframes = phase === 'Open'
			? engine.getVariantKeyframes( config )
			: engine.getVariantKeyframes( config ).slice().reverse()

		const animation = layer.animate( keyframes, engine.getWAAPIOptions( config ) )
		ACTIVE_ANIMATIONS.set( layer, animation )

		if ( typeof onComplete === 'function' ) {
			animation.onfinish = onComplete
		}
	}

	const tbkktAnimationOverlayCancelLayerAnimations = ( layers ) => {
		layers.forEach( ( layer ) => {
			const prev = ACTIVE_ANIMATIONS.get( layer )
			if ( prev && typeof prev.cancel === 'function' ) prev.cancel()
		} )
	}

	const tbkktAnimationOverlayHasActiveShells = () => {
		if ( IS_EDITOR ) return false
		const allShells = Array.from( document.querySelectorAll( SELECTOR_SHELL ) || [] )
		return allShells.some( ( shell ) => {
			const state = tbkktAnimationOverlayGetCurrentState( shell )
			return state === STATE_OPENING || state === STATE_OPEN || state === STATE_CLOSING
		} )
	}

	const tbkktAnimationOverlayGetMaxCloseDuration = ( layers ) => {
		let maxDuration = 400
		layers.forEach( ( layer ) => {
			const config = tbkktAnimationOverlayReadLayerConfig( layer, 'Close' )
			if ( config ) {
				const totalDuration = ( config.duration || 0 ) + ( config.delay || 0 )
				if ( totalDuration > maxDuration ) {
					maxDuration = totalDuration
				}
			}
		} )
		return maxDuration
	}

	const tbkktAnimationOverlayOpen = ( shell, onShellComplete ) => {
		if ( ! shell ) return
		const currentState = tbkktAnimationOverlayGetCurrentState( shell )
		if ( currentState === STATE_OPENING || currentState === STATE_OPEN ) {
			if ( typeof onShellComplete === 'function' ) onShellComplete()
			return
		}

		const layers = tbkktAnimationOverlayGetLayersForShell( shell )

		if ( layers.length === 0 ) {
			tbkktAnimationOverlaySetShellState( shell, STATE_OPEN )
			if ( typeof onShellComplete === 'function' ) onShellComplete()
			return
		}

		tbkktAnimationOverlaySetShellState( shell, STATE_OPENING )
		tbkktAnimationOverlayPrepareLayersForAnimation( layers )

		if ( ! IS_EDITOR ) {
			tbkktDisableScroll()
		}

		let completed = 0
		const onLayerComplete = () => {
			completed++
			if ( completed === layers.length ) {
				tbkktAnimationOverlaySetShellState( shell, STATE_OPEN )
				layers.forEach( ( layer ) => tbkktAnimationOverlayApplyLayerOpenVisual( layer ) )
				if ( typeof onShellComplete === 'function' ) onShellComplete()
			}
		}

		layers.forEach( ( layer ) => tbkktAnimationOverlayAnimateLayer( layer, 'Open', onLayerComplete ) )
	}

	const tbkktAnimationOverlayClose = ( shell, onShellComplete ) => {
		if ( ! shell ) return
		const currentState = tbkktAnimationOverlayGetCurrentState( shell )
		if ( currentState === STATE_CLOSING || currentState === STATE_CLOSED ) {
			if ( typeof onShellComplete === 'function' ) onShellComplete()
			return
		}

		const layers = tbkktAnimationOverlayGetLayersForShell( shell )

		if ( layers.length === 0 ) {
			tbkktAnimationOverlaySetShellState( shell, STATE_CLOSED )
			if ( typeof onShellComplete === 'function' ) onShellComplete()
			return
		}

		tbkktAnimationOverlaySetShellState( shell, STATE_CLOSING )
		tbkktAnimationOverlayPrepareLayersForAnimation( layers )

		const maxCloseDuration = tbkktAnimationOverlayGetMaxCloseDuration( layers )

		let completed = 0
		const onLayerComplete = () => {
			completed++
			if ( completed === layers.length ) {
				tbkktAnimationOverlaySetShellState( shell, STATE_CLOSED )
				layers.forEach( ( layer ) => tbkktAnimationOverlayApplyLayerClosedVisual( layer ) )

				if ( ! IS_EDITOR && ! tbkktAnimationOverlayHasActiveShells() ) {
					tbkktEnableScrollDelayed( maxCloseDuration )
				}

				if ( typeof onShellComplete === 'function' ) onShellComplete()
			}
		}

		layers.forEach( ( layer ) => tbkktAnimationOverlayAnimateLayer( layer, 'Close', onLayerComplete ) )
	}

	const tbkktAnimationOverlayCloseAllExcept = ( exceptShell ) => {
		const allShells = Array.from( document.querySelectorAll( SELECTOR_SHELL ) || [] )
		allShells.forEach( ( shell ) => {
			if ( shell === exceptShell ) return
			const state = tbkktAnimationOverlayGetCurrentState( shell )
			if ( state === STATE_OPEN || state === STATE_OPENING ) {
				tbkktAnimationOverlayClose( shell )
			}
		} )
	}

	const tbkktAnimationOverlayParseClassTrigger = ( element ) => {
		if ( ! element || ! element.classList ) return null
		for ( let i = 0; i < element.classList.length; i++ ) {
			const match = element.classList[ i ].match( TRIGGER_CLASS_PATTERN )
			if ( ! match ) continue
			return {
				targetId: match[ 2 ],
				mode: match[ 1 ],
			}
		}
		return null
	}

	const tbkktAnimationOverlayFindClassTrigger = ( startNode ) => {
		let node = startNode
		while ( node && node !== document.documentElement ) {
			const parsed = tbkktAnimationOverlayParseClassTrigger( node )
			if ( parsed ) return parsed
			node = node.parentElement
		}
		return null
	}

	const tbkktAnimationOverlayToggle = ( targetId, mode ) => {
		const shell = document.querySelector( `${SELECTOR_SHELL}[data-tbkkt-animation-id="${targetId}"]` )
		if ( ! shell ) return

		const currentState = tbkktAnimationOverlayGetCurrentState( shell )

		if ( mode === 'open' ) {
			if ( currentState === STATE_CLOSED || currentState === STATE_CLOSING ) {
				tbkktAnimationOverlayCloseAllExcept( shell )
				tbkktAnimationOverlayOpen( shell )
			}
		} else if ( mode === 'close' ) {
			if ( currentState === STATE_OPEN || currentState === STATE_OPENING ) {
				tbkktAnimationOverlayClose( shell )
			}
		} else {
			if ( currentState === STATE_CLOSED || currentState === STATE_CLOSING ) {
				tbkktAnimationOverlayCloseAllExcept( shell )
				tbkktAnimationOverlayOpen( shell )
			} else {
				tbkktAnimationOverlayClose( shell )
			}
		}
	}

	const tbkktAnimationOverlayNormalizeInitialState = () => {
		const allShells = Array.from( document.querySelectorAll( SELECTOR_SHELL ) || [] )
		allShells.forEach( ( shell ) => {
			if ( EDITOR_PREVIEW_SHELL_STATE.get( shell ) === 'closed' ) return
			const layers = tbkktAnimationOverlayGetLayersForShell( shell )
			if ( IS_EDITOR ) {
				tbkktAnimationOverlaySetShellState( shell, STATE_OPEN )
				layers.forEach( ( layer ) => tbkktAnimationOverlayApplyLayerOpenVisual( layer ) )
			} else {
				tbkktAnimationOverlaySetShellState( shell, STATE_CLOSED )
				layers.forEach( ( layer ) => tbkktAnimationOverlayApplyLayerClosedVisual( layer ) )
			}
		} )
	}

	let tbkktAnimationOverlayEditorNormalizeTimer = null
	const tbkktAnimationOverlayScheduleEditorNormalize = () => {
		if ( ! IS_EDITOR ) return
		if ( tbkktAnimationOverlayEditorNormalizeTimer ) {
			window.clearTimeout( tbkktAnimationOverlayEditorNormalizeTimer )
		}
		tbkktAnimationOverlayEditorNormalizeTimer = window.setTimeout( () => {
			tbkktAnimationOverlayEditorNormalizeTimer = null
			tbkktAnimationOverlayNormalizeInitialState()
		}, 120 )
	}

	const tbkktAnimationOverlayWatchEditorShells = () => {
		if ( ! IS_EDITOR ) return
		const root =
			document.querySelector( '.interface-interface-skeleton__content' )
			|| document.querySelector( '.block-editor-writing-flow' )
			|| document.body
		if ( ! root || typeof MutationObserver === 'undefined' ) return

		const observer = new MutationObserver( () => {
			tbkktAnimationOverlayScheduleEditorNormalize()
		} )
		observer.observe( root, { childList: true, subtree: true } )
	}

	const tbkktAnimationOverlayHandleEscape = ( event ) => {
		if ( IS_EDITOR ) return
		if ( event.key !== 'Escape' && event.key !== 'Esc' ) return

		const openShell = document.querySelector( `${SELECTOR_SHELL}.${STATE_OPEN}` )
		if ( ! openShell ) return

		event.preventDefault()
		tbkktAnimationOverlayClose( openShell )
	}

	const tbkktAnimationOverlayFindBlockNodeByClientId = ( clientId ) => {
		if ( ! clientId ) return null
		const walk = ( doc, depth ) => {
			if ( ! doc || depth > 10 ) return null
			try {
				const candidates = doc.querySelectorAll( '[data-tbkkt-animation-client-id]' )
				for ( let i = 0; i < candidates.length; i++ ) {
					const node = candidates[ i ]
					if ( node && node.dataset && node.dataset.tbkktAnimationClientId === clientId ) return node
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
				} catch ( err ) {
					// Cross-origin iframe
				}
			}
			return null
		}
		return walk( document, 0 )
	}

	const tbkktAnimationOverlayFindShellByClientId = ( clientId ) => {
		const node = tbkktAnimationOverlayFindBlockNodeByClientId( clientId )
		if ( ! node || ! node.closest ) return null
		return node.closest( SELECTOR_SHELL )
	}

	const tbkktAnimationOverlayHandleEditorPreview = ( event ) => {
		if ( ! IS_EDITOR ) return
		const clientId = event && event.detail ? String( event.detail.clientId || '' ) : ''
		if ( ! clientId ) return
		const shell = tbkktAnimationOverlayFindShellByClientId( clientId )
		if ( ! shell ) return
		const layers = tbkktAnimationOverlayGetLayersForShell( shell )
		if ( ! layers.length ) return

		tbkktAnimationOverlayCancelLayerAnimations( layers )

		const state = tbkktAnimationOverlayGetCurrentState( shell )
		const shouldClose = state === STATE_OPEN || state === STATE_OPENING

		if ( shouldClose ) {
			tbkktAnimationOverlayClose( shell, () => {
				EDITOR_PREVIEW_SHELL_STATE.set( shell, 'closed' )
			} )
			return
		}

		tbkktAnimationOverlayOpen( shell, () => {
			EDITOR_PREVIEW_SHELL_STATE.delete( shell )
		} )
	}

	const tbkktAnimationOverlayBoot = () => {
		tbkktAnimationOverlayNormalizeInitialState()

		if ( IS_EDITOR ) {
			tbkktAnimationOverlayWatchEditorShells()
			window.addEventListener( 'tbkkt:animation-overlay-preview', tbkktAnimationOverlayHandleEditorPreview )
		}

		document.addEventListener( 'click', ( event ) => {
			const toggle = event.target.closest( SELECTOR_TOGGLE )
			if ( toggle ) {
				const targetId = toggle.dataset && toggle.dataset.tbkktAnimationOverlayTarget
				const mode = toggle.dataset && toggle.dataset.tbkktAnimationOverlayMode
				if ( ! targetId ) return
				event.preventDefault()
				tbkktAnimationOverlayToggle( targetId, mode )
				return
			}

			if ( IS_EDITOR ) return

			const classTrigger = tbkktAnimationOverlayFindClassTrigger( event.target )
			if ( ! classTrigger || ! classTrigger.targetId ) return

			tbkktAnimationOverlayToggle( classTrigger.targetId, classTrigger.mode )
		} )

		document.addEventListener( 'keydown', tbkktAnimationOverlayHandleEscape )
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', tbkktAnimationOverlayBoot )
	} else {
		tbkktAnimationOverlayBoot()
	}
} )()