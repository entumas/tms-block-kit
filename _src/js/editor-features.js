// --------------------------------------------------
//	Editor-features.js
// --------------------------------------------------


import './infrastructure/supported-blocks.js'
import './native-extensions/responsive-font-size.js'
import './features/animation.js'
import './features/position.js'
import './features/responsive-visibility.js'
import './native-extensions/responsive-spacing/margin.js'
import './native-extensions/responsive-spacing/padding.js'


;( () => {
	'use strict'

	const tbkktEditorFeaturesIsFeatureEnabled = key => {
		const data = window.tbkktSupportedBlocksData
		const flags = data && typeof data === 'object' && data.editorFeatures
			? data.editorFeatures
			: null
		if ( ! flags || typeof flags !== 'object' ) return true

		return flags[ key ] !== false
	}

	const tbkktRegisterFontSizeEngine = () => {
		const engineFactory =
			window.tbkktFontSizeEngine && window.tbkktFontSizeEngine.createEngine
				? window.tbkktFontSizeEngine.createEngine
				: null
		if ( ! engineFactory ) return

		const engine = engineFactory( {
			supportedBlocks:
				typeof window.tbkktSupportedBlocksGetList === 'function'
					? window.tbkktSupportedBlocksGetList( 'responsive_font_size' )
					: [],
			sizeAttrByDevice: {
				mobile: 'fontSizeMobile',
				tablet: 'fontSizeTablet',
			},
			slugAttrByDevice: {
				mobile: 'fontSizeMobileSlug',
				tablet: 'fontSizeTabletSlug',
			},
		} )

		engine.register()
	}

	if ( tbkktEditorFeaturesIsFeatureEnabled( 'responsive_font_size' ) ) tbkktRegisterFontSizeEngine()

	const tbkktRegisterPositionEngine = () => {
		const engineFactory =
			window.tbkktPositionEngine && window.tbkktPositionEngine.createEngine
				? window.tbkktPositionEngine.createEngine
				: null
		if ( ! engineFactory ) return

		const engine = engineFactory( {
			supportedBlocks:
				typeof window.tbkktSupportedBlocksGetList === 'function'
					? window.tbkktSupportedBlocksGetList( 'position' )
					: [],
		} )
		engine.register()
		window.tbkktPositionPanelRender = typeof engine.renderInspectorPanel === 'function'
			? engine.renderInspectorPanel
			: null
	}

	if ( tbkktEditorFeaturesIsFeatureEnabled( 'position' ) ) tbkktRegisterPositionEngine()

	const tbkktRegisterMarginAxesEngine = () => {
		const engineFactory =
			window.tbkktMarginAxesEngine && window.tbkktMarginAxesEngine.createEngine
				? window.tbkktMarginAxesEngine.createEngine
				: null
		if ( ! engineFactory ) return

		const engine = engineFactory( {
			supportedBlocks:
				typeof window.tbkktSupportedBlocksGetList === 'function'
					? window.tbkktSupportedBlocksGetList( 'responsive_margin' )
					: [],
			sideSlugAttrByDevice: {
				mobile: {
					top: 'marginMobileTopSlug',
					right: 'marginMobileRightSlug',
					bottom: 'marginMobileBottomSlug',
					left: 'marginMobileLeftSlug',
				},
				tablet: {
					top: 'marginTabletTopSlug',
					right: 'marginTabletRightSlug',
					bottom: 'marginTabletBottomSlug',
					left: 'marginTabletLeftSlug',
				},
			},
		} )

		engine.register()
	}

	if ( tbkktEditorFeaturesIsFeatureEnabled( 'responsive_spacing' ) ) tbkktRegisterMarginAxesEngine()

	const tbkktRegisterPaddingAxesEngine = () => {
		const engineFactory =
			window.tbkktPaddingAxesEngine && window.tbkktPaddingAxesEngine.createEngine
				? window.tbkktPaddingAxesEngine.createEngine
				: null
		if ( ! engineFactory ) return

		const engine = engineFactory( {
			supportedBlocks:
				typeof window.tbkktSupportedBlocksGetList === 'function'
					? window.tbkktSupportedBlocksGetList( 'responsive_padding' )
					: [],
			sideSlugAttrByDevice: {
				mobile: {
					top: 'paddingMobileTopSlug',
					right: 'paddingMobileRightSlug',
					bottom: 'paddingMobileBottomSlug',
					left: 'paddingMobileLeftSlug',
				},
				tablet: {
					top: 'paddingTabletTopSlug',
					right: 'paddingTabletRightSlug',
					bottom: 'paddingTabletBottomSlug',
					left: 'paddingTabletLeftSlug',
				},
			},
		} )

		engine.register()
	}

	if ( tbkktEditorFeaturesIsFeatureEnabled( 'responsive_spacing' ) ) tbkktRegisterPaddingAxesEngine()

	const tbkktRegisterResponsiveVisibilityEngine = () => {
		const engineFactory =
			window.tbkktResponsiveVisibilityEngine && window.tbkktResponsiveVisibilityEngine.createEngine
				? window.tbkktResponsiveVisibilityEngine.createEngine
				: null
		if ( ! engineFactory ) return

		const engine = engineFactory( {
			supportedBlocks:
				typeof window.tbkktSupportedBlocksGetList === 'function'
					? window.tbkktSupportedBlocksGetList( 'responsive_visibility' )
					: [],
		} )
		engine.register()
	}

	if ( tbkktEditorFeaturesIsFeatureEnabled( 'responsive_visibility' ) ) tbkktRegisterResponsiveVisibilityEngine()

	const tbkktRegisterAnimationEngine = () => {
		const engineFactory =
			window.tbkktAnimationEngine && window.tbkktAnimationEngine.createEngine
				? window.tbkktAnimationEngine.createEngine
				: null
		if ( ! engineFactory ) return

		const engine = engineFactory( {
			supportedBlocks:
				typeof window.tbkktSupportedBlocksGetList === 'function'
					? window.tbkktSupportedBlocksGetList( 'scroll_animation' )
					: [],
		} )

		engine.register()
	}

	if ( tbkktEditorFeaturesIsFeatureEnabled( 'scroll_animation' ) ) tbkktRegisterAnimationEngine()
} )()