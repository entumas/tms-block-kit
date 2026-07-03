// --------------------------------------------------
//	Tools: Inline icons
// --------------------------------------------------


const tbkktInlineIconsNormalizePath = ( pathEntry ) => {
	if ( typeof pathEntry === 'string' ) {
		return { d: pathEntry }
	}
	if ( pathEntry && typeof pathEntry === 'object' && pathEntry.d ) {
		return pathEntry
	}
	return null
}

const tbkktInlineIconsBuildPathElements = ( paths, el, Path ) => paths
	.map( ( pathEntry ) => {
		const path = tbkktInlineIconsNormalizePath( pathEntry )
		if ( ! path ) return null

		const pathProps = { d: path.d }
		if ( path.fillRule ) pathProps.fillRule = path.fillRule
		if ( path.clipRule ) pathProps.clipRule = path.clipRule

		return el( Path, pathProps )
	} )
	.filter( Boolean )

const TBKKT_INLINE_ICONS_DEFS = {
	arrowRight: {
		viewBox: '0 0 24 24',
		paths: [ 'm14.5 6.5-1 1 3.7 3.7H4v1.6h13.2l-3.7 3.7 1 1 5.6-5.5z' ],
	},
	arrowLeft: {
		viewBox: '0 0 24 24',
		paths: [ 'M20 11.2H6.8l3.7-3.7-1-1L3.9 12l5.6 5.5 1-1-3.7-3.7H20z' ],
	},
	arrowDown: {
		viewBox: '0 0 24 24',
		paths: [ 'm16.5 13.5-3.7 3.7V4h-1.5v13.2l-3.8-3.7-1 1 5.5 5.6 5.5-5.6z' ],
	},
	arrowUp: {
		viewBox: '0 0 24 24',
		paths: [ 'M12 3.9 6.5 9.5l1 1 3.8-3.7V20h1.5V6.8l3.7 3.7 1-1z' ],
	},
	alignNone: {
		viewBox: '0 0 24 24',
		paths: [ 'M19 5.5H5V4h14v1.5ZM19 20H5v-1.5h14V20ZM5 9h14v6H5V9Z' ],
	},
	justifyLeft: {
		viewBox: '0 0 24 24',
		paths: [ 'M9 9v6h11V9H9zM4 20h1.5V4H4v16z' ],
	},
	justifyCenter: {
		viewBox: '0 0 24 24',
		paths: [ 'M12.5 15v5H11v-5H4V9h7V4h1.5v5h7v6h-7Z' ],
	},
	justifyRight: {
		viewBox: '0 0 24 24',
		paths: [ 'M4 15h11V9H4v6zM18.5 4v16H20V4h-1.5z' ],
	},
	justifyStretch: {
		viewBox: '0 0 24 24',
		paths: [ 'M4 4H5.5V20H4V4ZM7 10L17 10V14L7 14V10ZM20 4H18.5V20H20V4Z' ],
	},
	justifySpaceBetween: {
		viewBox: '0 0 24 24',
		paths: [ 'M9 15h6V9H9v6zm-5 5h1.5V4H4v16zM18.5 4v16H20V4h-1.5z' ],
	},
	keyboardReturn: {
		viewBox: '0 0 24 24',
		paths: [ 'm6.734 16.106 2.176-2.38-1.093-1.028-3.846 4.158 3.846 4.158 1.093-1.028-2.176-2.38h2.811c1.125 0 2.25.03 3.374 0 1.428-.001 3.362-.25 4.963-1.277 1.66-1.065 2.868-2.906 2.868-5.859 0-2.479-1.327-4.896-3.65-5.93-1.82-.813-3.044-.8-4.806-.788l-.567.002v1.5c.184 0 .368 0 .553-.002 1.82-.007 2.704-.014 4.21.657 1.854.827 2.76 2.657 2.76 4.561 0 2.472-.973 3.824-2.178 4.596-1.258.807-2.864 1.04-4.163 1.04h-.02c-1.115.03-2.229 0-3.344 0H6.734Z' ],
	},
	stretchWide: {
		viewBox: '0 0 24 24',
		paths: [ 'M16 5.5H8V4h8v1.5ZM16 20H8v-1.5h8V20ZM5 9h14v6H5V9Z' ],
	},
	stretchFullWidth: {
		viewBox: '0 0 24 24',
		paths: [ 'M5 4h14v11H5V4Zm11 16H8v-1.5h8V20Z' ],
	},
	settings: {
		viewBox: '0 0 24 24',
		paths: [
			'm19 7.5h-7.628c-.3089-.87389-1.1423-1.5-2.122-1.5-.97966 0-1.81309.62611-2.12197 1.5h-2.12803v1.5h2.12803c.30888.87389 1.14231 1.5 2.12197 1.5.9797 0 1.8131-.62611 2.122-1.5h7.628z',
			'm19 15h-2.128c-.3089-.8739-1.1423-1.5-2.122-1.5s-1.8131.6261-2.122 1.5h-7.628v1.5h7.628c.3089.8739 1.1423 1.5 2.122 1.5s1.8131-.6261 2.122-1.5h2.128z',
		],
	},
	link: {
		viewBox: '0 0 24 24',
		paths: [ 'M10 17.389H8.444A5.194 5.194 0 1 1 8.444 7H10v1.5H8.444a3.694 3.694 0 0 0 0 7.389H10v1.5ZM14 7h1.556a5.194 5.194 0 0 1 0 10.39H14v-1.5h1.556a3.694 3.694 0 0 0 0-7.39H14V7Zm-4.5 6h5v-1.5h-5V13Z' ],
	},
	linkOff: {
		viewBox: '0 0 24 24',
		paths: [ 'M17.031 4.703 15.576 4l-1.56 3H14v.03l-2.324 4.47H9.5V13h1.396l-1.502 2.889h-.95a3.694 3.694 0 0 1 0-7.389H10V7H8.444a5.194 5.194 0 1 0 0 10.389h.17L7.5 19.53l1.416.719L15.049 8.5h.507a3.694 3.694 0 0 1 0 7.39H14v1.5h1.556a5.194 5.194 0 0 0 .273-10.383l1.202-2.304Z' ],
	},
	spaceBetween: {
		viewBox: '0 0 20 20',
		paths: [ 'M15.417,14.15l-3.3,0l0,-8.3l3.3,0l0,-2.517l1.25,0l0,13.333l-1.25,0l0,-2.517Zm-10.817,0l0,2.517l-1.25,0l0,-13.333l1.25,-0l0,2.517l3.3,0l0,8.3l-3.3,0Z' ],
	},
	spaceAround: {
		viewBox: '0 0 20 20',
		paths: [ 'M16.667,3.333l0,13.333l-1.25,0l0,-13.333l1.25,-0Zm-11.661,2.517l3.3,0l0,8.3l-3.3,0l0,-8.3Zm6.706,0l3.3,0l0,8.3l-3.3,0l0,-8.3Zm-7.111,-2.517l0,13.333l-1.25,0l0,-13.333l1.25,-0Z' ],
	},
	spaceEvenly: {
		viewBox: '0 0 20 20',
		paths: [ 'M16.667,3.333l0,13.333l-1.25,0l0,-13.333l1.25,-0Zm-10.661,2.517l3.3,0l0,8.3l-3.3,0l0,-8.3Zm4.706,0l3.3,0l0,8.3l-3.3,0l0,-8.3Zm-6.111,-2.517l0,13.333l-1.25,0l0,-13.333l1.25,-0Z' ],
	},
	baseline: {
		viewBox: '0 0 20 20',
		paths: [ 'M3.333,16.667l0,-13.333l1.25,-0l0,13.333l-1.25,0Zm2.5,-5.85l8.333,0l0,3.333l-8.333,0l0,-3.333Zm0,-4.967l10.833,0l0,3.333l-10.833,0l0,-3.333Z' ],
	},
	close: {
		viewBox: '0 0 24 24',
		paths: [ 'm13.06 12 6.47-6.47-1.06-1.06L12 10.94 5.53 4.47 4.47 5.53 10.94 12l-6.47 6.47 1.06 1.06L12 13.06l6.47 6.47 1.06-1.06L13.06 12Z' ],
	},
	positionCenter: {
		viewBox: '0 0 24 24',
		paths: [ 'M19 5.5H5V4h14v1.5ZM19 20H5v-1.5h14V20ZM7 9h10v6H7V9Z' ],
	},
	pullRight: {
		viewBox: '0 0 24 24',
		paths: [ 'M14 6v12h6V6h-6zM4 10h7V8.5H4V10zm0 5.5h7V14H4v1.5z' ],
	},
	external: {
		viewBox: '0 0 24 24',
		paths: [ 'M19.5 4.5h-7V6h4.44l-5.97 5.97 1.06 1.06L18 7.06v4.44h1.5v-7Zm-13 1a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3H17v3a.5.5 0 0 1-.5.5h-10a.5.5 0 0 1-.5-.5v-10a.5.5 0 0 1 .5-.5h3V5.5h-3Z' ],
	},
	copy: {
		viewBox: '0 0 24 24',
		paths: [
			{
				d: 'M5 4.5h11a.5.5 0 0 1 .5.5v11a.5.5 0 0 1-.5.5H5a.5.5 0 0 1-.5-.5V5a.5.5 0 0 1 .5-.5ZM3 5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5Zm17 3v10.75c0 .69-.56 1.25-1.25 1.25H6v1.5h12.75a2.75 2.75 0 0 0 2.75-2.75V8H20Z',
				fillRule: 'evenodd',
				clipRule: 'evenodd',
			},
		],
	},
}

const TBKKT_INLINE_ICONS_KEYS = Object.freeze( Object.keys( TBKKT_INLINE_ICONS_DEFS ) )

export const tbkktInlineIconsResolveApis = ( apis ) => {
	if ( apis && typeof apis.el === 'function' && apis.SVG && apis.Path ) {
		return apis
	}
	const wp = typeof window !== 'undefined' ? window.wp : undefined
	if ( ! wp || ! wp.element || typeof wp.element.createElement !== 'function' ) {
		return null
	}
	if ( ! wp.primitives || ! wp.primitives.SVG || ! wp.primitives.Path ) {
		return null
	}
	return {
		el: wp.element.createElement,
		SVG: wp.primitives.SVG,
		Path: wp.primitives.Path,
	}
}

export const tbkktInlineIconsGetDef = ( key ) => {
	const def = TBKKT_INLINE_ICONS_DEFS[ key ]
	if ( ! def ) return undefined
	return { viewBox: def.viewBox, paths: [ ...def.paths ] }
}

export const tbkktInlineIconsHas = ( key ) =>
	Object.prototype.hasOwnProperty.call( TBKKT_INLINE_ICONS_DEFS, key )

export const tbkktInlineIconsBuildElement = ( key, apis ) => {
	const def = TBKKT_INLINE_ICONS_DEFS[ key ]
	if ( ! def ) return null
	const resolved = tbkktInlineIconsResolveApis( apis )
	if ( ! resolved ) return null
	const { el, SVG, Path } = resolved
	const svgProps = {
		xmlns: 'http://www.w3.org/2000/svg',
		viewBox: def.viewBox,
		'aria-hidden': 'true',
		focusable: 'false',
	}
	const children = tbkktInlineIconsBuildPathElements( def.paths, el, Path )
	return el( SVG, svgProps, ...children )
}

export const tbkktInlineIconsPick = ( keys, apis ) => {
	const out = {}
	if ( ! Array.isArray( keys ) ) return out
	for ( const key of keys ) {
		if ( tbkktInlineIconsHas( key ) ) {
			out[ key ] = tbkktInlineIconsBuildElement( key, apis )
		}
	}
	return out
}

export const tbkktInlineIconsAll = ( apis ) =>
	tbkktInlineIconsPick( [ ...TBKKT_INLINE_ICONS_KEYS ], apis )