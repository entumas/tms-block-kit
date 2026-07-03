// --------------------------------------------------
//	Components: Shared: Shape dividers
// --------------------------------------------------


const tbkktShapeDividersSanitizeSlug = ( raw ) => {
	const s = String( raw || '' ).trim().toLowerCase().replace( /[^a-z0-9-]+/g, '' )
	return s || ''
}

const TBKKT_SHAPE_DIVIDERS_PRESET_ALIASES = {
	tilt: 'tilt',
	'tilt-opacity': 'tilt-opacity',
	triangle: 'triangle',
	'triangle-opacity': 'triangle-opacity',
	'triangle-asymmetrical': 'triangle-asymmetrical',
	triangles: 'triangles',
	'triangle-curved': 'triangle-curved',
	curve: 'curve',
	'curve-asymmetrical': 'curve-asymmetrical',
	'curve-reverse': 'curve-reverse',
	'curve-asymmetrical-reverse': 'curve-asymmetrical-reverse',
	curves: 'curves',
	'curves-opacity': 'curves-opacity',
}

const TBKKT_SHAPE_DIVIDERS_PRESETS = {
	tilt: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 100" preserveAspectRatio="none"> <path d="M0,0L1000,100L0,100L0,0Z" fill="currentColor"></path> </svg>',
	'tilt-opacity': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 100" preserveAspectRatio="none"> <path d="M0,50l1000,-50l0,100l-1000,0l0,-50Z" opacity="0.25" fill="currentColor"/> <path d="M0,50l1000,-17l0,67l-1000,0l0,-50Z" opacity="0.25" fill="currentColor"/> <path d="M0,50l1000,16l0,34l-1000,0l0,-50Z" opacity="0.25" fill="currentColor"/> <path d="M0,50l1000,50l-1000,0l0,-50Z" fill="currentColor"/> </svg>',
	triangle: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 100" preserveAspectRatio="none"> <path d="M0,100l500,-100l500,100l-1000,0Z" fill="currentColor"/> </svg>',
	'triangle-opacity': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 100" preserveAspectRatio="none"> <path d="M0,0l500,60l500,-60l0,100l-1000,0l0,-100Z" opacity="0.25" fill="currentColor"/> <path d="M0,25l500,35l500,-35l0,75l-1000,0l0,-75Z" opacity="0.25" fill="currentColor"/> <path d="M0,50l500,10l500,-10l0,50l-1000,0l0,-50Z" opacity="0.25" fill="currentColor"/> <path d="M0,100l500,-40l500,40l-1000,0Z" fill="currentColor"/> </svg>',
	'triangle-asymmetrical': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 100" preserveAspectRatio="none"> <path d="M0,100l250,-100l750,100l-1000,0Z" fill="currentColor"/> </svg>',
	triangles: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 100" preserveAspectRatio="none"> <path d="M0,100l220,-61.452l120,43.452l320,-82l340,100l-1000,0Z" fill="currentColor"/> </svg>',
	'triangle-curved': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 100" preserveAspectRatio="none"> <path d="M1000,100l-1000,0c0,0 247.163,-6.557 355,-30c107.837,-23.443 145,-70 145,-70c0,0 37.163,46.557 145,70c107.837,23.443 355,30 355,30Z" fill="currentColor"/> </svg>',
	curve: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 100" preserveAspectRatio="none"> <path d="M0,100c332.431,-134.103 665.785,-132.588 1000,0l-1000,0Z" fill="currentColor"/> </svg>',
	'curve-asymmetrical': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 100" preserveAspectRatio="none"> <path d="M0,100c40,-45 180,-102 320,-100c265.465,4.424 505,62 680,100l-1000,0Z" fill="currentColor"/> </svg>',
	'curve-reverse': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 100" preserveAspectRatio="none"> <path d="M1000,0l0,100l-1000,-0l0,-100c334.215,131.93 667.569,133.428 1000,0Z" fill="currentColor"/> </svg>',
	'curve-asymmetrical-reverse': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 100" preserveAspectRatio="none"> <path d="M999.764,-0l0.236,0l0,100l-1000,0l0,-100l0.046,0c40.061,44.992 180.008,100.281 319.954,98.282c265.346,-4.422 504.785,-60.282 679.764,-98.282Z" fill="currentColor"/> </svg>',
	curves: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 100" preserveAspectRatio="none"> <path d="M0,30c0,0 80.035,-31.781 167.63,-30c181.766,3.695 282.422,98.384 390.334,94c160,-6.5 163.757,-40.512 270,-54.266c109.002,-14.111 172.036,30.266 172.036,30.266l0,30l-1000,0l0,-70Z" fill="currentColor"/> </svg>',
	'curves-opacity': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 100" preserveAspectRatio="none"> <path d="M0,40c0,0 73.068,-42.892 134.426,-24.526c61.358,18.367 69.321,64.737 175.644,77.383c106.323,12.646 247.307,-98.126 340.047,-92.857c92.74,5.269 138.173,41.255 172.834,41.061c34.66,-0.194 55.269,-33.45 103.513,-30.171c48.244,3.279 73.536,29.11 73.536,29.11l0,59.998l-1000,0l0,-59.998Z" opacity="0.33" fill="currentColor"/> <path d="M0,60c0,0 32.319,22.084 101.171,22.084c68.852,0 122.248,-49.18 167.681,-50.117c45.433,-0.937 109.133,56.206 211.241,42.623c102.108,-13.583 151.288,-42.623 205.621,-54.801c54.333,-12.178 60.422,20.141 83.372,20.141c22.951,0 58.548,-32.319 122.717,-20.609c64.169,11.71 108.197,40.679 108.197,40.679l0,39.998l-1000,0.002l0,-40Z" opacity="0.33" fill="currentColor"/> <path d="M0,100c0,0 17.33,-45.55 100.234,-50c82.904,-4.45 129.274,31.148 236.534,35.363c107.26,4.215 147.073,-47.386 221.077,-44.302c74.005,3.084 145.199,47.581 197.658,48.049c52.459,0.468 125.995,-44.496 163.934,-43.091c37.939,1.405 80.562,53.98 80.562,53.98l-1000,0.002Z" fill="currentColor"/> </svg>',
}

export const tbkktShapeDividersPresetSlugs = Object.freeze( Object.keys( TBKKT_SHAPE_DIVIDERS_PRESETS ) )

export const tbkktShapeDividersResolvePresetSlug = ( raw ) => {
	const type = tbkktShapeDividersSanitizeSlug( raw )
	if ( ! type || type === 'none' || type === 'custom' ) return ''
	const compact = type.replace( /-/g, '' )
	const aliases = TBKKT_SHAPE_DIVIDERS_PRESET_ALIASES
	if ( Object.prototype.hasOwnProperty.call( aliases, type ) ) return aliases[ type ]
	if ( Object.prototype.hasOwnProperty.call( aliases, compact ) ) return aliases[ compact ]
	return type
}

export const tbkktShapeDividersBuildPresetSvgBySlug = ( raw ) => {
	const type = tbkktShapeDividersSanitizeSlug( raw )
	if ( ! type || type === 'none' || type === 'custom' ) return ''
	const resolved = tbkktShapeDividersResolvePresetSlug( raw )
	return TBKKT_SHAPE_DIVIDERS_PRESETS[ resolved ] || ''
}

const tbkktShapeDividersInvokeIfPresent = ( fn ) => {
	if ( fn ) fn()
}

export const tbkktShapeDividersReadSvgFromUrl = ( url, onSuccess, onError ) => {
	const cleanUrl = String( url || '' ).trim()
	if ( ! cleanUrl ) {
		tbkktShapeDividersInvokeIfPresent( onError )
		return
	}
	window.fetch( cleanUrl, { credentials: 'same-origin' } )
		.then( ( response ) => response.ok ? response.text() : Promise.reject( new Error( 'SVG request failed' ) ) )
		.then( ( markup ) => {
			const svgMarkup = String( markup || '' ).trim()
			if ( ! svgMarkup || svgMarkup.toLowerCase().indexOf( '<svg' ) === -1 ) throw new Error( 'Invalid SVG markup' )
			if ( onSuccess ) onSuccess( svgMarkup )
		} )
		.catch( () => tbkktShapeDividersInvokeIfPresent( onError ) )
}