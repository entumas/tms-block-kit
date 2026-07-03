// --------------------------------------------------
//	Utils: Scroll control
// --------------------------------------------------


const body = document.body
let scrollPosition = 0


export function tbkktDisableScroll() {
	if ( body.style.position === 'fixed' ) return
	scrollPosition = window.scrollY
	document.documentElement.style.scrollBehavior = 'auto'
	body.style.position = 'fixed'
	body.style.top = `-${ scrollPosition }px`
	body.style.width = '100%'
}

export function tbkktEnableScroll() {
	body.style.position = ''
	body.style.top = ''
	window.scrollTo( 0, scrollPosition )
	document.documentElement.style.scrollBehavior = ''
}

export function tbkktEnableScrollDelayed( delay = 400 ) {
	setTimeout( () => {
		tbkktEnableScroll()
	}, delay )
}