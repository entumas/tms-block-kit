// --------------------------------------------------
//	Components: Canvas: Icon
// --------------------------------------------------


import { tbkktIconBuildVectorSrc } from '../shared/icon.js'
import {
	tbkktAppearanceMergeOpeningTargetTag,
	tbkktAppearanceApplyInnerSurfaceToElementProps,
} from '../panels/appearance.js'


export const tbkktIconCanvasRender = ( {
	i18n,
	attributes,
	slug,
	imageId,
	selectedImageUrl,
	inlineSvgSlug,
	inlineSvgHtml,
	appearanceSurfaces,
	svgBaseUrl,
} ) => {
	const elementApi = window.wp && window.wp.element
		? window.wp.element
		: {}
	const el = typeof elementApi.createElement === 'function'
		? elementApi.createElement
		: null
	if ( ! el ) return null

	const hasLinkUrl = String( attributes.linkUrl || '' ).trim() !== ''
	const vectorSrc = imageId <= 0
		? tbkktIconBuildVectorSrc( slug, svgBaseUrl )
		: ''
	const vectorInlineRaw = inlineSvgSlug === slug && String( inlineSvgHtml || '' ).trim() !== ''
		? String( inlineSvgHtml ).trim()
		: ''
	let vectorInline = ''
	if ( vectorInlineRaw ) {
		const { innerStyle, innerClassName } = appearanceSurfaces
		vectorInline = ( ! Object.keys( innerStyle ).length && ! innerClassName )
			? vectorInlineRaw
			: tbkktAppearanceMergeOpeningTargetTag( vectorInlineRaw, innerStyle, innerClassName, 'svg' )
	}

	const previewVector = vectorInline
		? el( 'div', {
			key: 'tbkkt-icon-canvas-svg-' + slug,
			className: 'tbkkt-icon-editor-vector',
			dangerouslySetInnerHTML: { __html: vectorInline },
		} )
		: vectorSrc
			? el( 'img', tbkktAppearanceApplyInnerSurfaceToElementProps(
				appearanceSurfaces,
				'tbkkt-icon-graphic tbkkt-icon-svg tbkkt-icon-editor-vector',
				{
					key: 'tbkkt-icon-canvas-img-' + slug,
					src: vectorSrc,
					alt: '',
					loading: 'eager',
					decoding: 'async',
					fetchPriority: 'high',
				}
			) )
			: el( 'span', { className: 'tbkkt-icon-editor-vector-placeholder' }, i18n.loading )

	const previewInner = imageId > 0 && selectedImageUrl
		? el( 'img', tbkktAppearanceApplyInnerSurfaceToElementProps(
			appearanceSurfaces,
			'tbkkt-icon-graphic tbkkt-icon-img',
			{ src: selectedImageUrl, alt: '' }
		) )
		: previewVector

	return hasLinkUrl
		? el(
			'a',
			{
				href: String( attributes.linkUrl || '' ).trim(),
				className: 'tbkkt-icon-link',
				onClick: ( ev ) => ev.preventDefault(),
			},
			previewInner
		)
		: previewInner
}