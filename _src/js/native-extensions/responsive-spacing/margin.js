// --------------------------------------------------
//	Native extensions: Responsive spacing: Margin
// --------------------------------------------------


import { tbkktSpacingEngineCreate } from './engine.js'


;( () => {
	'use strict'
	const engine = tbkktSpacingEngineCreate( {
		propertyKey: 'margin',
		defaultOptionKey: 'default',
		resetKey: 'reset',
	} )
	window.tbkktMarginAxesEngine = {
		createEngine: engine.createEngine,
	}
} )()