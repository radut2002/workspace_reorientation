'use strict';

const supportedLocales = require('../lib/supportedLocales');
const i18n = new (require('i18n-2'))({
	locales: supportedLocales.map(locale => locale.code.toLowerCase()),
	defaultLocale: supportedLocales[0].code.toLowerCase(),
	directory: './locales',
	extension: '.json'
});

exports.i18n = i18n;
