'use strict';

/**
 * Array of locales supported by the application.
 *
 * The first entry is the _de facto_ default language of the application, i.e. the language that the application will
 * fallback to when being requested a language that is not supported.
 */
const supportedLocales = [{
	code: 'fr',
	display: 'Français'
},{
	code: 'fr-FR',
	display: 'Français'
}, {
	code: 'en',
	display: 'English'
}];

module.exports = supportedLocales;
