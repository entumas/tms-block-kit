// --------------------------------------------------
//	Admin-settings.js
// --------------------------------------------------


;( () => {
	'use strict'

	const cfg = typeof window.tbkktSettingsCards === 'object' && window.tbkktSettingsCards
		? window.tbkktSettingsCards
		: {}
	const QUERY_VAR = cfg.queryVar || 'tbkkt_cards'
	const VALID = [ 'all', 'active', 'inactive' ]
	const HIDE_MS = 280

	const parseFilterFromUrl = () => {
		let v = 'all'
		try {
			const u = new URL( window.location.href )
			v = ( u.searchParams.get( QUERY_VAR ) || 'all' ).toLowerCase()
		} catch ( e ) {
			v = 'all'
		}
		return VALID.indexOf( v ) !== -1 ? v : 'all'
	}

	const cleanupCardTransitions = ( card ) => {
		if ( card._tbkktLeaveHandler ) {
			card.removeEventListener( 'transitionend', card._tbkktLeaveHandler )
			card._tbkktLeaveHandler = null
		}
		if ( card._tbkktLeaveFallback ) {
			window.clearTimeout( card._tbkktLeaveFallback )
			card._tbkktLeaveFallback = null
		}
		card.classList.remove( 'is-leaving' )
	}

	const cardShouldShow = ( card, filter ) => {
		const on = card.getAttribute( 'data-tbkkt-active' ) === '1'
		if ( filter === 'active' ) return on
		if ( filter === 'inactive' ) return ! on
		return true
	}

	const updateCounts = ( panel ) => {
		const cards = panel.querySelectorAll( '.tbkkt-settings-card.is-filterable' )
		let total = cards.length
		let active = 0
		cards.forEach( ( card ) => {
			if ( card.getAttribute( 'data-tbkkt-active' ) === '1' ) active++
		} )
		const inactive = total - active
		const setParen = ( sel, n ) => {
			const el = panel.querySelector( sel )
			if ( el ) el.textContent = '(' + n + ')'
		}
		setParen( '.tbkkt-filter-count-all', total )
		setParen( '.tbkkt-filter-count-active', active )
		setParen( '.tbkkt-filter-count-inactive', inactive )
	}

	const applyCardVisibility = ( panel, filter ) => {
		const f = VALID.indexOf( filter ) !== -1 ? filter : 'all'
		const cards = panel.querySelectorAll( '.tbkkt-settings-card.is-filterable' )
		const reduced =
			typeof window.matchMedia === 'function' &&
			window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches

		if ( reduced ) {
			cards.forEach( ( card ) => {
				cleanupCardTransitions( card )
				const show = cardShouldShow( card, f )
				card.classList.remove(
					'is-leaving',
					'is-gone',
					'is-enter-prep'
				)
				card.hidden = ! show
				card.style.display = show ? '' : 'none'
			} )
			return
		}

		panel._tbkktVisGen = ( panel._tbkktVisGen || 0 ) + 1
		const gen = panel._tbkktVisGen

		cards.forEach( ( card ) => {
			cleanupCardTransitions( card )
			const show = cardShouldShow( card, f )
			const wasGone = card.classList.contains( 'is-gone' )

			if ( show ) {
				card.classList.remove( 'is-leaving' )
				if ( wasGone ) {
					card.classList.remove( 'is-gone' )
					card.style.display = ''
					card.hidden = false
					card.classList.add( 'is-enter-prep' )
					requestAnimationFrame( () => {
						requestAnimationFrame( () => {
							if ( panel._tbkktVisGen !== gen ) return
							card.classList.remove( 'is-enter-prep' )
						} )
					} )
				} else {
					card.classList.remove(
						'is-gone',
						'is-enter-prep'
					)
					card.style.display = ''
					card.hidden = false
				}
				return
			}

			if ( wasGone && card.hidden ) return

			const finishHide = () => {
				if ( panel._tbkktVisGen !== gen ) return
				card.classList.add( 'is-gone' )
				card.hidden = true
				card.style.display = 'none'
				card.classList.remove( 'is-leaving' )
				card._tbkktLeaveHandler = null
			}

			const handler = ( e ) => {
				if ( e && e.propertyName && e.propertyName !== 'opacity' && e.propertyName !== 'transform' ) return
				card.removeEventListener( 'transitionend', handler )
				finishHide()
			}

			card._tbkktLeaveHandler = handler
			card.addEventListener( 'transitionend', handler )
			card.classList.remove( 'is-gone', 'is-enter-prep' )
			card.hidden = false
			card.style.display = ''
			void card.offsetWidth
			requestAnimationFrame( () => {
				if ( panel._tbkktVisGen !== gen ) return
				card.classList.add( 'is-leaving' )
			} )

			card._tbkktLeaveFallback = window.setTimeout( () => {
				card.removeEventListener( 'transitionend', handler )
				finishHide()
			}, HIDE_MS )
		} )
	}

	const setCurrentFilterClass = ( panel, filter ) => {
		const fl = VALID.indexOf( filter ) !== -1
			? filter
			: 'all'
		panel.querySelectorAll( '.subsubsub a[data-tbkkt-filter]' ).forEach( ( a ) => {
			const isCur = a.getAttribute( 'data-tbkkt-filter' ) === fl
			a.classList.toggle( 'current', isCur )
			if ( isCur ) a.setAttribute( 'aria-current', 'page' )
			else a.removeAttribute( 'aria-current' )
		} )
	}

	const runFilter = ( panel, filter ) => {
		const f = VALID.indexOf( filter ) !== -1
			? filter
			: 'all'
		updateCounts( panel )
		applyCardVisibility( panel, f )
		setCurrentFilterClass( panel, f )
	}

	const onSwitchChange = ( ev ) => {
		const input = ev.target
		if ( ! input || ! input.classList || ! input.classList.contains( 'tbkkt-settings-switch-input' ) ) return
		const card = input.closest( '.tbkkt-settings-card.is-filterable' )
		if ( ! card ) return
		const panel = input.closest( '.tbkkt-settings-cards-panel' )
		if ( ! panel ) return
		const on = !! input.checked
		card.setAttribute( 'data-tbkkt-active', on ? '1' : '0' )
		input.setAttribute( 'aria-checked', on ? 'true' : 'false' )

		runFilter( panel, parseFilterFromUrl() )
	}

	const bindPanel = ( panel ) => {
		panel.querySelectorAll( '.subsubsub a[data-tbkkt-filter]' ).forEach( ( a ) => {
			a.addEventListener( 'click', ( e ) => {
				const href = a.getAttribute( 'href' )
				if ( ! href ) return
				e.preventDefault()
				const filter = a.getAttribute( 'data-tbkkt-filter' ) || 'all'
				const next = VALID.indexOf( filter ) !== -1 ? filter : 'all'
				if ( window.history && typeof window.history.pushState === 'function' ) {
					window.history.pushState( { tbkktCardFilter: next }, '', href )
				} else {
					window.location.assign( href )
					return
				}
				runFilter( panel, next )
			} )
		} )
	}

	const initSettingsBreakpointsForm = ( wrap ) => {
		const form = wrap.querySelector( '#tbkkt-settings-settings' )
		if ( ! form ) return

		const switchInput = form.querySelector( '.tbkkt-settings-breakpoints-switch' )
		const controlRows = form.querySelectorAll( '.tbkkt-breakpoints-option' )
		if ( ! switchInput || ! controlRows.length ) return

		const setControlRowsMuted = ( muted ) => {
			controlRows.forEach( ( row ) => {
				row.classList.toggle( 'is-muted', muted )
				const fs = row.querySelector( 'fieldset' )
				if ( fs ) {
					fs.disabled = muted
					return
				}
				row.querySelectorAll( 'input, select, textarea' ).forEach( ( el ) => {
					el.disabled = muted
				} )
			} )
		}

		const sync = () => {
			const on = !! switchInput.checked
			setControlRowsMuted( ! on )
			switchInput.setAttribute( 'aria-checked', on ? 'true' : 'false' )
		}

		sync()
		switchInput.addEventListener( 'change', sync )
		form.addEventListener( 'submit', () => {
			setControlRowsMuted( false )
		} )
	}

	const initFormSubmitSpinners = ( wrap ) => {
		wrap.querySelectorAll( 'form.tbkkt-settings-form' ).forEach( ( form ) => {
			form.addEventListener( 'submit', () => {
				const sp = form.querySelector( 'p.submit .spinner' )
				const btn = form.querySelector(
					'p.submit input[type="submit"], p.submit button[type="submit"]'
				)
				if ( sp ) sp.classList.add( 'is-active' )
				if ( btn ) btn.disabled = true
			} )
		} )
	}

	const init = () => {
		const wrap = document.querySelector( '.tbkkt-settings' )
		if ( ! wrap ) return

		wrap.addEventListener( 'change', onSwitchChange )

		const panel = document.querySelector( '.tbkkt-settings-cards-panel' )
		if ( panel ) {
			const initial = parseFilterFromUrl()
			bindPanel( panel )
			runFilter( panel, initial )
			window.addEventListener( 'popstate', () => {
				runFilter( panel, parseFilterFromUrl() )
			} )
		}

		initSettingsBreakpointsForm( wrap )
		initFormSubmitSpinners( wrap )
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', init )
	} else {
		init()
	}
} )()