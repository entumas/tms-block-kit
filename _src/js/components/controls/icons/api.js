// --------------------------------------------------
//	Components: Controls: Icons: API
// --------------------------------------------------


const manifestCache = Object.create( null )
const svgTextCache = Object.create( null )

const iconsGetManifestCacheKey = () => {
	const ver = window.tbkktIconsEditorData && window.tbkktIconsEditorData.iconsManifestVer != null
		? String( window.tbkktIconsEditorData.iconsManifestVer ).trim()
		: ''
	return ver
		? `manifest-${ ver }`
		: 'manifest'
}

export const tbkktIconsApiFetchManifest = async () => {
	const key = iconsGetManifestCacheKey()
	if ( manifestCache[ key ] ) {
		return manifestCache[ key ]
	}
	const base = window.tbkktIconsEditorData && window.tbkktIconsEditorData.manifestBaseUrl
		? String( window.tbkktIconsEditorData.manifestBaseUrl )
		: ''
	const ver = window.tbkktIconsEditorData && window.tbkktIconsEditorData.iconsManifestVer != null
		? String( window.tbkktIconsEditorData.iconsManifestVer ).trim()
		: ''
	const url = ver
		? `${ base }manifest.json?ver=${ encodeURIComponent( ver ) }`
		: `${ base }manifest.json`
	const res = await fetch( url, {
		credentials: 'same-origin',
		cache: 'default',
	} )
	if ( ! res.ok ) {
		throw new Error( 'Manifest' )
	}
	const data = await res.json()
	manifestCache[ key ] = data
	return data
}

export const tbkktIconsApiFetchSvgTextById = async ( id ) => {
	const key = String( id || '' )
	if ( svgTextCache[ key ] ) {
		return svgTextCache[ key ]
	}
	const base = window.tbkktIconsEditorData && window.tbkktIconsEditorData.svgBaseUrl
		? String( window.tbkktIconsEditorData.svgBaseUrl )
		: ''
	const url = `${ base }${ encodeURIComponent( id ) }.svg`
	const res = await fetch( url, {
		credentials: 'same-origin',
		cache: 'force-cache',
	} )
	if ( ! res.ok ) {
		throw new Error( `SVG ${ id }` )
	}
	const text = await res.text()
	svgTextCache[ key ] = text
	return text
}

export const tbkktIconsApiClearCaches = () => {
	for ( const k of Object.keys( manifestCache ) ) delete manifestCache[ k ]
	for ( const k of Object.keys( svgTextCache ) ) delete svgTextCache[ k ]
}