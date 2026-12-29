'use strict';

const sinonExpressMock = require('sinon-express-mock');
const i18n = require('./translationHelper').i18n;

/**
 * Returns a mocked express Request object extended with `options`. This function extends `sinonExpressMock` with
 * support for `i18n-2`'s request binding.
 */
exports.mockReq = function mockReq(options) {
	return sinonExpressMock.mockReq(Object.assign(options || {}, { i18n: i18n }));
}

