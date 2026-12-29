require('dotenv').config();
const logger = require('../lib/logger');
const supportedLocales = require('./supportedLocales');

module.exports.computeSupportedLanguages = function(){
	let result = [];
	let appSupportedLanguages = [];
	if (process.env.APP_SUPPORTED_LANGUAGES){
		appSupportedLanguages = process.env.APP_SUPPORTED_LANGUAGES.toLowerCase().split(/[\s,]+/);
	}
	if (appSupportedLanguages && appSupportedLanguages.length && appSupportedLanguages[0] !== ''){
		result = supportedLocales.filter(item => appSupportedLanguages.indexOf(item.code.toLowerCase()) > -1);
		//check if all items from env. var are valid items define in supportedLocales, if not raise error
		let unsupportedItems = appSupportedLanguages.filter(item => !supportedLocales.find(x => x.code.toLowerCase() === item));
		if(unsupportedItems.length){
			logger.error('[App] The following item(s) `' + unsupportedItems.join(', ') + '` defined in `APP_SUPPORTED_LANGUAGES` is/are not yet supported, please remove it/them.');
		}
	}
	//no supportedlocales found from env var, fallback to default supportedLocales in our case french
	if (!result.length){
		logger.warn('[App] Unable to compute supported locales from values provided by environnement variable `APP_SUPPORTED_LANGUAGES`, falling back to default language.');
		result.push(supportedLocales[0]);
	}
	return result;
}
