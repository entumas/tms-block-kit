// --------------------------------------------------
//	Components: Controls: Copyable code
// --------------------------------------------------


import { tbkktCopyTextToClipboard } from '../../utils/copy-text-to-clipboard.js'
import { tbkktInlineIconsBuildElement, tbkktInlineIconsResolveApis } from '../../tools/inline-icons.js'


const tbkktCopyableCodeControl = ( {
	Button,
	text,
	i18n = {},
	className = '',
} ) => {
	const { createElement: el, useState } = window.wp.element
	const [ copied, setCopied ] = useState( false )
	const copyLabel = i18n.copy
	const copiedLabel = i18n.copied
	const codeText = String( text || '' )
	const iconApis = tbkktInlineIconsResolveApis()
	const copyIcon = tbkktInlineIconsBuildElement( 'copy', iconApis )

	const onCopyClick = async () => {
		const didCopy = await tbkktCopyTextToClipboard( codeText )
		if ( ! didCopy ) return
		setCopied( true )
		window.setTimeout( () => setCopied( false ), 2000 )
	}

	return el(
		'div',
		{ className: [ 'tbkkt-copyable-code', className || '' ].filter( Boolean ).join( ' ' ) },
		el( 'code', { className: 'tbkkt-copyable-code-text' }, codeText ),
		Button && el(
			Button,
			{
				className: 'tbkkt-copyable-code-button',
				variant: 'tertiary',
				size: 'small',
				icon: copyIcon || undefined,
				onClick: onCopyClick,
				'aria-label': copied ? copiedLabel : copyLabel,
				title: copied ? copiedLabel : copyLabel,
			}
		)
	)
}


export const tbkktCopyableCodeRender = ( props ) => {
	const { createElement: el } = window.wp.element
	return el( tbkktCopyableCodeControl, props )
}