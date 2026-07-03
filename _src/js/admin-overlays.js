// --------------------------------------------------
//	Admin-overlays.js
// --------------------------------------------------


import { tbkktCopyTextToClipboard } from './utils/copy-text-to-clipboard.js'


const tbkktOverlayAdminListInit = () => {
	const i18n = window.tbkktOverlayAdminListI18n || {}
	const table = document.querySelector( 'body.post-type-tms-overlay table.wp-list-table' )
	if ( ! table ) return

	table.addEventListener( 'click', async ( event ) => {
		const target = event.target
		if ( ! target || ! target.closest ) return

		const copyButton = target.closest( '.tbkkt-overlay-list-copy-button' )
		if ( ! copyButton ) return

		event.preventDefault()

		const row = copyButton.closest( 'tr' )
		const codeEl = row && copyButton.dataset.tbkktCopyTarget
			? row.querySelector( copyButton.dataset.tbkktCopyTarget )
			: copyButton.previousElementSibling

		const text = codeEl && codeEl.textContent
			? codeEl.textContent.trim()
			: ''

		const copied = await tbkktCopyTextToClipboard( text )
		if ( ! copied ) return

		const copiedLabel = i18n.copied
		const originalLabel = copyButton.getAttribute( 'aria-label' ) || copyButton.textContent
		copyButton.setAttribute( 'aria-label', copiedLabel )
		copyButton.classList.add( 'is-copied' )
		window.setTimeout( () => {
			copyButton.setAttribute( 'aria-label', originalLabel )
			copyButton.classList.remove( 'is-copied' )
		}, 2000 )
	} )
}


if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', tbkktOverlayAdminListInit )
} else {
	tbkktOverlayAdminListInit()
}