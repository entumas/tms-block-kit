// --------------------------------------------------
//	Block: Container: View.js
// --------------------------------------------------


;( () => {
	const config = [
		{
			selector: '.wp-block-tbkkt-container.tbkkt-container',
			leftVar: '--tbkkt--container--spacing-left',
			rightVar: '--tbkkt--container--spacing-right',
		},
		{
			selector: '.wp-block-tbkkt-container > .tbkkt-container-inner',
			leftVar: '--tbkkt--content--spacing-left',
			rightVar: '--tbkkt--content--spacing-right',
		},
	]

	let resizeTimeout = null

	const updateElementSpacing = ( element, config ) => {
		const parent = element.parentElement
		if ( ! parent ) return

		const parentStyles = window.getComputedStyle( parent )
		element.style.setProperty( config.leftVar, parentStyles.paddingLeft )
		element.style.setProperty( config.rightVar, parentStyles.paddingRight )
	}

	const updateAll = () => {
		config.forEach( ( config ) => {
			document
				.querySelectorAll( config.selector )
				.forEach( ( el ) => updateElementSpacing( el, config ) )
		} )
	}

	const onResize = () => {
		clearTimeout( resizeTimeout )
		resizeTimeout = setTimeout( updateAll, 100 )
	}

	const init = () => {
		updateAll()
		window.addEventListener( 'resize', onResize )
	}

	// ready
	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', init )
	} else {
		init()
	}
} )()