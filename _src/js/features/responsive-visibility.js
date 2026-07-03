// --------------------------------------------------
//	Features: Responsive visibility
// --------------------------------------------------


import {
	tbkktEditorPreviewDeviceGetTypeFromStore,
	tbkktEditorPreviewDeviceNormalizeValue,
	tbkktEditorPreviewDeviceGetPanelClass,
} from '../infrastructure/editor-preview-device.js'


;( () => {
	'use strict'

	const el = wp.element.createElement
	const { addFilter } = wp.hooks
	const { InspectorControls } = wp.blockEditor
	const { PanelBody, ToggleControl } = wp.components
	const { useState, useEffect } = wp.element

	const i18n = window.tbkktI18n || {}

	const tbkktResponsiveVisibilityCreateEngine = ( config ) => {
		const supportedBlocks = ( config && config.supportedBlocks ) || []
		const isSupportedBlock = ( name ) => supportedBlocks.indexOf( name ) !== -1

		const responsiveVisibilityBuildRenderProps = ( attrs ) => {
			const classes = []
			if ( attrs && attrs.tbkktHideDesktop ) classes.push( 'is-hidden-desktop' )
			if ( attrs && attrs.tbkktHideTablet ) classes.push( 'is-hidden-tablet' )
			if ( attrs && attrs.tbkktHideMobile ) classes.push( 'is-hidden-mobile' )
			if ( classes.length > 0 ) classes.unshift( 'tbkkt-responsive-visibility' )
			return classes.length > 0
				? { classes }
				: null
		}
		const responsiveVisibilityIsInUse = ( attrs ) =>
			!!( attrs && ( attrs.tbkktHideDesktop || attrs.tbkktHideTablet || attrs.tbkktHideMobile ) )

		const ResponsiveVisibilityControls = ( props ) => {
			const [ previewDevice, setPreviewDevice ] = useState( () =>
				tbkktEditorPreviewDeviceNormalizeValue( tbkktEditorPreviewDeviceGetTypeFromStore() )
			)

			useEffect( () => {
				const sync = () => {
					setPreviewDevice( tbkktEditorPreviewDeviceNormalizeValue( tbkktEditorPreviewDeviceGetTypeFromStore() ) )
				}
				sync()
				if ( ! wp.data || typeof wp.data.subscribe !== 'function' ) return undefined
				const unsub = wp.data.subscribe( sync )
				return () => {
					if ( typeof unsub === 'function' ) unsub()
				}
			}, [] )

			const rootClasses = [ 'tbkkt-panel-responsive-visibility' ]
			const deviceClass = tbkktEditorPreviewDeviceGetPanelClass( previewDevice )
			if ( deviceClass ) rootClasses.push( deviceClass )

			return el(
				'div',
				{ className: rootClasses.join( ' ' ) },
				el(
					PanelBody,
					{
						title: i18n.panelResponsiveVisibility,
						initialOpen: responsiveVisibilityIsInUse( props.attributes || {} ),
						className: 'tbkkt-panel tbkkt-panel-responsive-visibility',
					},
					el( ToggleControl, {
						label: i18n.panelResponsiveVisibilityHideDesktop,
						__next40pxDefaultSize: true,
						__nextHasNoMarginBottom: true,
						checked: !!( props.attributes && props.attributes.tbkktHideDesktop ),
						onChange: ( v ) => props.setAttributes( { tbkktHideDesktop: !!v } ),
					} ),
					el( ToggleControl, {
						label: i18n.panelResponsiveVisibilityHideTablet,
						__next40pxDefaultSize: true,
						__nextHasNoMarginBottom: true,
						checked: !!( props.attributes && props.attributes.tbkktHideTablet ),
						onChange: ( v ) => props.setAttributes( { tbkktHideTablet: !!v } ),
					} ),
					el( ToggleControl, {
						label: i18n.panelResponsiveVisibilityHideMobile,
						__next40pxDefaultSize: true,
						__nextHasNoMarginBottom: true,
						checked: !!( props.attributes && props.attributes.tbkktHideMobile ),
						onChange: ( v ) => props.setAttributes( { tbkktHideMobile: !!v } ),
					} )
				)
			)
		}

		const responsiveVisibilityRegisterHooks = () => {
			addFilter( 'blocks.registerBlockType', 'tbkkt/responsive-visibility-register-attributes', ( settings, name ) => {
				if ( ! isSupportedBlock( name ) ) return settings
				const existing = settings.attributes || {}
				if ( existing.tbkktHideDesktop || existing.tbkktHideTablet || existing.tbkktHideMobile ) return settings
				return Object.assign( {}, settings, {
					attributes: Object.assign( {}, existing, {
						tbkktHideDesktop: { type: 'boolean', default: false },
						tbkktHideTablet: { type: 'boolean', default: false },
						tbkktHideMobile: { type: 'boolean', default: false },
					} ),
				} )
			} )

			addFilter( 'editor.BlockEdit', 'tbkkt/responsive-visibility-controls', ( BlockEditComponent ) => ( props ) => {
				if ( ! isSupportedBlock( props.name ) ) return el( BlockEditComponent, props )
				return el( wp.element.Fragment, {}, el( BlockEditComponent, props ), el( InspectorControls, { group: 'settings' }, el( ResponsiveVisibilityControls, props ) ) )
			} )

			addFilter( 'blocks.getSaveContent.extraProps', 'tbkkt/responsive-visibility-extra-props', ( props, block, attrs ) => {
				if ( ! block || ! isSupportedBlock( block.name ) ) return props
				const p = responsiveVisibilityBuildRenderProps( attrs || {} )
				if ( ! p ) return props
				const existing = props.className ? props.className + ' ' : ''
				return Object.assign( {}, props, { className: existing + p.classes.join( ' ' ) } )
			} )

			addFilter( 'editor.BlockListBlock', 'tbkkt/responsive-visibility-editor-props', ( BlockListBlock ) => ( props ) => {
				if ( ! isSupportedBlock( props.name ) ) return el( BlockListBlock, props )
				const p = responsiveVisibilityBuildRenderProps( props.attributes || {} )
				if ( ! p ) return el( BlockListBlock, props )
				const existing = props.className ? props.className + ' ' : ''
				return el( BlockListBlock, Object.assign( {}, props, { className: existing + p.classes.join( ' ' ) } ) )
			} )
		}
		return { register: responsiveVisibilityRegisterHooks }
	}
	window.tbkktResponsiveVisibilityEngine = { createEngine: tbkktResponsiveVisibilityCreateEngine }
} )()