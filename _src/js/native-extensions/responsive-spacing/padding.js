// --------------------------------------------------
//	Native extensions: Responsive spacing: Padding
// --------------------------------------------------


import { tbkktSpacingEngineCreate } from './engine.js'


;( () => {
	'use strict'
	const engine = tbkktSpacingEngineCreate( {
		propertyKey: 'padding',
		defaultOptionKey: 'default',
		resetKey: 'reset',
	} )
	window.tbkktPaddingAxesEngine = {
		createEngine: engine.createEngine,
	}
} )()