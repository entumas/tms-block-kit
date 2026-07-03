// --------------------------------------------------
//	Components: Shared: Icon
// --------------------------------------------------


export const tbkktIconGetDefaultSlug = () => {
	const s = window.tbkktIconsEditorData && window.tbkktIconsEditorData.defaultIconSlug
	return s && String( s ).trim()
		? String( s ).trim()
		: 'star-filled'
}


export const tbkktIconDefaultAttrMap = Object.freeze( {
	slug: 'iconSlug',
	imageId: 'imageId',
	sourceType: 'iconSourceType',
} )


export const tbkktIconResolveSlugAndImageIdFromAttributes = (
	attributes,
	attrMap = tbkktIconDefaultAttrMap
) => {
	const attrs = attributes && typeof attributes === 'object'
		? attributes
		: {}
	const slug = String( attrs[ attrMap.slug ] || '' ).trim()
		|| tbkktIconGetDefaultSlug()
	const rawImageId = attrs[ attrMap.imageId ]
	const imageIdParsed = typeof rawImageId === 'number' && Number.isFinite( rawImageId )
		? rawImageId
		: parseInt( String( rawImageId || '' ), 10 )
	const imageId = Number.isFinite( imageIdParsed ) && imageIdParsed > 0
		? imageIdParsed
		: 0
	return { slug, imageId }
}


export const tbkktIconBuildVectorSrc = ( slug, svgBaseUrlRaw ) => {
	const id = String( slug || '' ).trim()
	if ( ! id ) return ''
	const raw = svgBaseUrlRaw
		? String( svgBaseUrlRaw )
		: ''
	if ( ! raw ) return ''
	const base = raw.replace( /\/?$/, '/' )
	return `${ base }${ encodeURIComponent( id ) }.svg`
}