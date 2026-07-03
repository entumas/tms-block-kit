// --------------------------------------------------
//	Block: Overlay shell: Editor.js
// --------------------------------------------------


import { tbkktBackgroundPanelRender } from '../../js/components/panels/background.js'
import { tbkktBackgroundCanvasRender } from '../../js/components/canvas/background.js'
import {
	tbkktLayoutPanelBuildClassNames,
	tbkktLayoutPanelRender,
} from '../../js/components/panels/layout.js'
import { tbkktBlockEditorOrderRootClassName } from '../../js/tools/block-root-classes.js'
import {
	tbkktOverlayBuildOverlayPhaseDataAttrs,
	tbkktOverlayGetAnimationIdDataAttrs,
} from '../../js/post-types/tms-overlay/animation-attrs.js'


if ( window.tbkktAnimationEngine && typeof window.tbkktAnimationEngine.createEngine === 'function' ) {
	window.tbkktAnimationEngine.createEngine( {
		supportedBlocks: [ 'tbkkt/overlay-shell' ],
		animationPanelMode: 'overlay',
		panelGroup: 'settings',
	} ).register()
}


;( ( wp ) => {
	const { registerBlockType } = wp.blocks
	const { useBlockProps, useInnerBlocksProps, InnerBlocks } = wp.blockEditor
	const { createElement: el, Fragment, useEffect, useLayoutEffect } = wp.element
	const { useSelect, useDispatch } = wp.data

	const TBKKT_OVERLAY_PANEL_BLOCK_NAME = 'tbkkt/overlay-panel'
	const TBKKT_OVERLAY_LAYOUT_BLOCK_LOCK = { move: true, remove: true }
	const i18n = window.tbkktOverlayShellEditorI18n || {}
	const shellEditorConfig = window.tbkktOverlayShellEditorConfig || {}
	const shellPresetAttrs = shellEditorConfig.shellAttrs && typeof shellEditorConfig.shellAttrs === 'object'
		? shellEditorConfig.shellAttrs
		: {}
	const shellBlockType = wp.blocks.getBlockType( 'tbkkt/overlay-shell' )
	const shellBackgroundTypeDefault = shellBlockType
		&& shellBlockType.attributes
		&& shellBlockType.attributes.backgroundType
		&& shellBlockType.attributes.backgroundType.default
		? shellBlockType.attributes.backgroundType.default
		: 'image'
	const shellBackgroundPanelMode = shellBackgroundTypeDefault === 'image' || shellBackgroundTypeDefault === 'video'
		? shellBackgroundTypeDefault
		: undefined

	const TBKKT_OVERLAY_LAYOUT_BLOCK_ICON_SVG_PATH = 'M21.3 10.8l-5.6-5.6c-.7-.7-1.8-.7-2.5 0l-5.6 5.6c-.7.7-.7 1.8 0 2.5l5.6 5.6c.3.3.8.5 1.2.5s.9-.2 1.2-.5l5.6-5.6c.8-.7.8-1.9.1-2.5zm-17.6 1L10 5.5l-1-1-6.3 6.3c-.7.7-.7 1.8 0 2.5L9 19.5l1.1-1.1-6.3-6.3c-.2 0-.2-.2-.1-.3z'

	const tbkktOverlayLayoutBlockIconSvg = ( pathD ) => el(
		'svg',
		{ xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24', 'aria-hidden': 'true' },
		el( 'path', { fill: 'currentColor', d: pathD } )
	)

	const tbkktOverlayLayoutBlockIcon = {
		foreground: '#1e1e1e',
		src: tbkktOverlayLayoutBlockIconSvg( TBKKT_OVERLAY_LAYOUT_BLOCK_ICON_SVG_PATH ),
	}

	const tbkktOverlayShellResolvePostId = ( blockContext ) => {
		const fromContext = blockContext && blockContext.postId
			? Number( blockContext.postId )
			: 0
		if ( fromContext > 0 ) return fromContext

		const editor = wp.data.select( 'core/editor' )
		if ( editor && typeof editor.getCurrentPostType === 'function' && editor.getCurrentPostType() === 'tms-overlay' ) {
			const currentId = editor.getCurrentPostId ? Number( editor.getCurrentPostId() ) : 0
			if ( currentId > 0 ) return currentId
		}

		return 0
	}

	const tbkktOverlayShellBuildBackdropClassName = ( postId ) => {
		const classes = [ 'tbkkt-overlay-backdrop' ]
		if ( postId > 0 ) {
			classes.push( `js-tbkkt-overlay-close-${ postId }` )
		}
		return classes.join( ' ' )
	}

	const tbkktOverlayShellApplyPresetBackgroundAttrs = ( attributes, presetAttrs ) => {
		if ( ! presetAttrs || typeof presetAttrs !== 'object' ) return {}

		const nextAttrs = {}

		if (
			! attributes.backgroundOverlayColorSlug
			&& presetAttrs.backgroundOverlayColorSlug
		) {
			nextAttrs.backgroundOverlayColorSlug = presetAttrs.backgroundOverlayColorSlug
		}

		const currentOpacity = attributes.backgroundOverlayOpacity
		if ( typeof currentOpacity === 'number' && currentOpacity > 1 ) {
			nextAttrs.backgroundOverlayOpacity = Math.min( 1, currentOpacity / 100 )
		} else if (
			typeof currentOpacity !== 'number'
			&& typeof presetAttrs.backgroundOverlayOpacity === 'number'
		) {
			nextAttrs.backgroundOverlayOpacity = presetAttrs.backgroundOverlayOpacity
		}

		return nextAttrs
	}

	registerBlockType( 'tbkkt/overlay-shell', {
		icon: tbkktOverlayLayoutBlockIcon,
		edit: ( props ) => {
			const { attributes, setAttributes } = props
			const { updateBlockLock } = useDispatch( 'core/block-editor' )
			const overlayPostId = tbkktOverlayShellResolvePostId( props.context )

			const overlayPanelClientId = useSelect( ( select ) => {
				const blockEditor = select( 'core/block-editor' )
				if ( ! blockEditor || typeof blockEditor.getBlocks !== 'function' ) return null
				const panelBlock = blockEditor.getBlocks( props.clientId ).find( ( block ) => (
					block && block.name === TBKKT_OVERLAY_PANEL_BLOCK_NAME
				) )
				return panelBlock ? panelBlock.clientId : null
			}, [ props.clientId ] )

			useLayoutEffect( () => {
				if ( typeof updateBlockLock !== 'function' ) return
				updateBlockLock( props.clientId, TBKKT_OVERLAY_LAYOUT_BLOCK_LOCK )
				if ( overlayPanelClientId ) {
					updateBlockLock( overlayPanelClientId, TBKKT_OVERLAY_LAYOUT_BLOCK_LOCK )
				}
			}, [ props.clientId, overlayPanelClientId, updateBlockLock ] )

			useEffect( () => {
				const nextAttrs = tbkktOverlayShellApplyPresetBackgroundAttrs( attributes, shellPresetAttrs )
				if ( Object.keys( nextAttrs ).length > 0 ) {
					setAttributes( nextAttrs )
				}
			}, [
				attributes.backgroundType,
				attributes.backgroundOverlayColorSlug,
				attributes.backgroundOverlayOpacity,
			] )

			const themeColors = useSelect( ( select ) => {
				const blockEditor = select( 'core/block-editor' )
				const settings = blockEditor && typeof blockEditor.getSettings === 'function'
					? blockEditor.getSettings()
					: {}
				return settings && Array.isArray( settings.colors )
					? settings.colors
					: []
			}, [] )

			const layoutClassNames = tbkktLayoutPanelBuildClassNames( attributes )
			const shellAnimationIdAttrs = tbkktOverlayGetAnimationIdDataAttrs( overlayPostId )
			const shellOverlayPhaseAttrs = tbkktOverlayBuildOverlayPhaseDataAttrs( attributes )
			const backdropWrapperExtraProps = {
				...shellAnimationIdAttrs,
				...shellOverlayPhaseAttrs,
			}

			const blockPropsRaw = useBlockProps( {
				className: [
					'tbkkt-overlay-shell',
					'is-overlay-open',
					...layoutClassNames,
				].filter( Boolean ).join( ' ' ),
				...shellAnimationIdAttrs,
				'data-tbkkt-animation-client-id': props.clientId || '',
			} )
			const blockProps = {
				...blockPropsRaw,
				className: tbkktBlockEditorOrderRootClassName( blockPropsRaw.className, 'overlay-shell' ) || blockPropsRaw.className,
			}

			const innerBlocksProps = useInnerBlocksProps( {}, {
				allowedBlocks: [ TBKKT_OVERLAY_PANEL_BLOCK_NAME ],
				templateLock: false,
			} )

			const backgroundEditorLayer = tbkktBackgroundCanvasRender( attributes, {
				backgroundAlwaysRender: true,
				backgroundWrapperClassName: tbkktOverlayShellBuildBackdropClassName( overlayPostId ),
				backgroundWrapperExtraProps: backdropWrapperExtraProps,
			} )

			return el(
				Fragment,
				null,
				el( tbkktLayoutPanelRender, {
					i18n,
					attributes,
					setAttributes,
				} ),
				el( tbkktBackgroundPanelRender, {
					attributes,
					setAttributes,
					themeColors,
					i18n,
					backgroundPanelMode: shellBackgroundPanelMode,
				} ),
				el(
					'div',
					blockProps,
					backgroundEditorLayer,
					el( 'div', innerBlocksProps )
				)
			)
		},
		save: () => el( InnerBlocks.Content, null ),
	} )
} )( window.wp )