// --------------------------------------------------
//	Editor-toolbar.js
// --------------------------------------------------


;( () => {
	'use strict'

	const TBKKT_EDITOR_TOOLBAR_MOUNT_CLASS = 'tbkkt-editor-toolbar-mount'
	const TBKKT_EDITOR_TOOLBAR_POST_TYPES = [ 'wp_block', 'wp_template_part' ]

	if ( ! wp.element || typeof wp.element.createElement !== 'function' ) return
	if ( ! wp.data || typeof wp.data.select !== 'function' ) return

	const { createElement: el, render } = wp.element
	const { useSelect } = wp.data
	const { DropdownMenu, MenuGroup, MenuItemsChoice } = wp.components || {}
	const { __ } = wp.i18n || { __: ( text ) => text }

	if ( ! DropdownMenu || ! MenuGroup || ! MenuItemsChoice ) return

	const TBKKT_EDITOR_TOOLBAR_DEVICE_CHOICES = [
		{ value: 'Desktop', label: __( 'Desktop', 'default' ) },
		{ value: 'Tablet', label: __( 'Tablet', 'default' ) },
		{ value: 'Mobile', label: __( 'Mobile', 'default' ) },
	]

	const tbkktEditorToolbarIsSupportedContext = ( select ) => {
		if ( ! select ) return false
		const editor = select( 'core/editor' )
		if ( ! editor || typeof editor.getCurrentPostType !== 'function' ) return false
		return TBKKT_EDITOR_TOOLBAR_POST_TYPES.indexOf( editor.getCurrentPostType() ) !== -1
	}

	const tbkktEditorToolbarGetNativeToggle = () => {
		if ( ! document || ! document.querySelector ) return null
		return document.querySelector( '.editor-preview-dropdown__toggle[aria-disabled="true"]' )
			|| document.querySelector( '.editor-preview-dropdown__toggle:not(.tbkkt-editor-toolbar-dropdown-toggle)' )
	}


	const tbkktEditorToolbarCloneNativeDeviceIcon = () => {
		const toggle = tbkktEditorToolbarGetNativeToggle()
		if ( ! toggle ) return null

		const svgs = toggle.querySelectorAll( 'svg' )
		if ( ! svgs.length ) return null

		// First SVG is the device icon; a second one is usually the chevron.
		const sourceSvg = svgs[0]
		if ( ! sourceSvg || ! sourceSvg.outerHTML ) return null

		return el( 'span', {
			className: 'tbkkt-editor-toolbar-cloned-icon',
			dangerouslySetInnerHTML: { __html: sourceSvg.outerHTML },
			'aria-hidden': true,
		} )
	}

	const tbkktEditorToolbarSetDeviceType = ( deviceType ) => {
		const dispatch = wp.data && wp.data.dispatch
		if ( ! dispatch || deviceType == null || deviceType === '' ) return
		const editorDispatch = dispatch( 'core/editor' )
		if ( ! editorDispatch || typeof editorDispatch.setDeviceType !== 'function' ) return
		editorDispatch.setDeviceType( deviceType )
	}

	const tbkktEditorToolbarDeviceSelector = () => {
		const isSupportedContext = useSelect( ( select ) => {
			return tbkktEditorToolbarIsSupportedContext( select )
		}, [] )

		const deviceType = useSelect( ( select ) => {
			const editor = select( 'core/editor' )
			if ( editor && typeof editor.getDeviceType === 'function' ) {
				const value = editor.getDeviceType()
				if ( value != null && value !== '' ) return value
			}
			return 'Desktop'
		}, [] )

		if ( ! isSupportedContext ) return null

		const toggleIcon = tbkktEditorToolbarCloneNativeDeviceIcon()

		return el(
			DropdownMenu,
			{
				className: 'tbkkt-editor-toolbar-device-dropdown',
				icon: toggleIcon,
				label: __( 'View', 'default' ),
				popoverProps: { placement: 'bottom-end' },
				toggleProps: {
					className: 'editor-preview-dropdown__toggle tbkkt-editor-toolbar-dropdown-toggle',
					iconPosition: 'right',
					size: 'compact',
				},
				menuProps: {
					'aria-label': __( 'View options', 'default' ),
				},
			},
			( { onClose } ) => el(
				MenuGroup,
				null,
				el( MenuItemsChoice, {
					choices: TBKKT_EDITOR_TOOLBAR_DEVICE_CHOICES,
					value: deviceType,
					onSelect: ( nextDeviceType ) => {
						tbkktEditorToolbarSetDeviceType( nextDeviceType )
						if ( typeof onClose === 'function' ) onClose()
					},
				} )
			)
		)
	}

	let tbkktEditorToolbarMountRendered = false

	const tbkktEditorToolbarEnsureMountRendered = ( mount ) => {
		if ( ! mount || tbkktEditorToolbarMountRendered ) return
		render( el( tbkktEditorToolbarDeviceSelector ), mount )
		tbkktEditorToolbarMountRendered = true
	}

	const tbkktEditorToolbarResetNativeToggle = ( toggle ) => {
		if ( ! toggle ) return
		toggle.style.removeProperty( 'display' )
	}

	const tbkktEditorToolbarSync = () => {
		const toggle = tbkktEditorToolbarGetNativeToggle()
		if ( ! toggle || ! toggle.parentNode ) return

		const isSupportedContext = tbkktEditorToolbarIsSupportedContext( wp.data.select )

		if ( ! isSupportedContext ) {
			tbkktEditorToolbarResetNativeToggle( toggle )
			return
		}

		const parent = toggle.parentNode

		const staleDebugLabel = parent.querySelector( '.tbkkt-editor-toolbar-debug' )
		if ( staleDebugLabel ) staleDebugLabel.remove()

		toggle.style.display = 'none'

		let mount = parent.querySelector( '.' + TBKKT_EDITOR_TOOLBAR_MOUNT_CLASS )
		if ( ! mount ) {
			mount = document.createElement( 'span' )
			mount.className = TBKKT_EDITOR_TOOLBAR_MOUNT_CLASS
			mount.style.display = 'inline-flex'
			mount.style.verticalAlign = 'middle'
			tbkktEditorToolbarMountRendered = false
		}

		parent.insertBefore( mount, toggle )

		tbkktEditorToolbarEnsureMountRendered( mount )
	}

	tbkktEditorToolbarSync()

	if ( typeof wp.data.subscribe === 'function' ) {
		wp.data.subscribe( tbkktEditorToolbarSync )
	}

	window.setInterval( tbkktEditorToolbarSync, 1000 )
} )()