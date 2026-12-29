'use strict';

// Test libraries
const supertest = require('supertest-session');
const async = require('async');

// Test helpers
const authHelper = require('../authHelper');
const placeHelper = require('../placeHelper');
const loggerHelper = require('../loggerHelper');

/** Path to the Logibec Réorientation server. */
const serverModulePath = '../../app.js';
/** Timeout value for long tests/hooks (in milliseconds). */
const LongTimeout = 25000;

// System under test
const roleTypes = require('../../lib/roles').roleTypes;
const placeTypes = require('../../lib/placeTypes');
var server;

describe('Management paths', function() {
	this.timeout(LongTimeout);

	before(() => { loggerHelper.stub(); });

	after(done => {
		async.waterfall([
			function clearTemporaryUsers(callback) {
				authHelper.cleanup(callback);
			},
			function clearTemporaryPlaces(callback) {
				placeHelper.cleanup(callback);
			},
			function restoreLogger(callback) {
				loggerHelper.restore();
				callback();
			}
		], done);
	});

	beforeEach('(Re)start server', () => {
		// Bust require's cache to make sure the server is re-started (for EACH test).
		delete require.cache[require.resolve(serverModulePath)];
		server = require(serverModulePath);
	});

	afterEach('Shut server down', done => {
		server.close(done);
	});

	validateManagementPathAccess('/dashboard', [
		{ role: roleTypes.UNSET, status: 403 },
		{ role: roleTypes.AGENTCLINIC, status: 403 },
		{ role: roleTypes.INFTRIAGE, status: 403 },
		{ role: roleTypes.INFSEARCH, status: 403 },
		{ role: roleTypes.GESTIONNAIRECLINIC, status: 403 },
		{ role: roleTypes.GESTIONNAIREINSTALLATION, status: 403 },
		{ role: roleTypes.GESTIONNAIREETABLISSEMENT, status: 200 },
		{ role: roleTypes.ADMIN, status: 200 }
	]);

	validateManagementPathAccess('/userManagement', [
		{ role: roleTypes.UNSET, status: 403 },
		{ role: roleTypes.AGENTCLINIC, status: 403 },
		{ role: roleTypes.INFTRIAGE, status: 403 },
		{ role: roleTypes.INFSEARCH, status: 403 },
		{ role: roleTypes.GESTIONNAIRECLINIC, status: 200 },
		{ role: roleTypes.GESTIONNAIREINSTALLATION, status: 200 },
		{ role: roleTypes.GESTIONNAIREETABLISSEMENT, status: 200 },
		{ role: roleTypes.ADMIN, status: 200 }
	]);

	validateManagementPathAccess('/placeManagement', [
		{ role: roleTypes.UNSET, status: 403 },
		{ role: roleTypes.AGENTCLINIC, status: 403 },
		{ role: roleTypes.INFTRIAGE, status: 403 },
		{ role: roleTypes.INFSEARCH, status: 403 },
		{ role: roleTypes.GESTIONNAIRECLINIC, status: 200 },
		{ role: roleTypes.GESTIONNAIREINSTALLATION, status: 200 },
		{ role: roleTypes.GESTIONNAIREETABLISSEMENT, status: 200 },
		{ role: roleTypes.ADMIN, status: 200 }
	]);

	validateManagementPathAccess('/advancedManagement',[
		{ role: roleTypes.UNSET, status: 403 },
		{ role: roleTypes.AGENTCLINIC, status: 403 },
		{ role: roleTypes.INFTRIAGE, status: 403 },
		{ role: roleTypes.INFSEARCH, status: 403 },
		{ role: roleTypes.GESTIONNAIRECLINIC, status: 200 },
		{ role: roleTypes.GESTIONNAIREINSTALLATION, status: 200 },
		{ role: roleTypes.GESTIONNAIREETABLISSEMENT, status: 200 },
		{ role: roleTypes.ADMIN, status: 200 }
	]);

	validateManagementPathAccess('/complaintManagement',[
		{ role: roleTypes.UNSET, status: 403 },
		{ role: roleTypes.AGENTCLINIC, status: 403 },
		{ role: roleTypes.INFTRIAGE, status: 403 },
		{ role: roleTypes.INFSEARCH, status: 403 },
		{ role: roleTypes.GESTIONNAIRECLINIC, status: 403 },
		{ role: roleTypes.GESTIONNAIREINSTALLATION, status: 403 },
		{ role: roleTypes.GESTIONNAIREETABLISSEMENT, status: 403 },
		{ role: roleTypes.ADMIN, status: 200 }
	]);

	validateManagementPathAccess('/searchManagement',[
		{ role: roleTypes.UNSET, status: 403 },
		{ role: roleTypes.AGENTCLINIC, status: 403 },
		{ role: roleTypes.INFTRIAGE, status: 403 },
		{ role: roleTypes.INFSEARCH, status: 200 },
		{ role: roleTypes.GESTIONNAIRECLINIC, status: 403 },
		{ role: roleTypes.GESTIONNAIREINSTALLATION, status: 200 },
		{ role: roleTypes.GESTIONNAIREETABLISSEMENT, status: 200 },
		{ role: roleTypes.ADMIN, status: 200 }
	]);

	validateManagementPathAccess('/stats/week', [
		{ role: roleTypes.UNSET, status: 403 },
		{ role: roleTypes.AGENTCLINIC, status: 403 },
		{ role: roleTypes.INFTRIAGE, status: 403 },
		{ role: roleTypes.INFSEARCH, status: 403 },
		{ role: roleTypes.GESTIONNAIRECLINIC, status: 403 },
		{ role: roleTypes.GESTIONNAIREINSTALLATION, status: 403 },
		{ role: roleTypes.GESTIONNAIREETABLISSEMENT, status: 200 },
		{ role: roleTypes.ADMIN, status: 200 }
	]);

});

/**
 * Generates tests for a management `path`. Asserts that unauthenticated requests are redirected to the login page
 * and validates specified `expectations` in response to GET requests.
 * @param {String} path Server path to test or a function that returns the server path to test.
 * @param {Array} expectations Array of expecation objects having `role` and `status` properties.
 */
function validateManagementPathAccess(path, expectations) {

	describe('GET ' + path, () => {

		validateUnauthenticatedRedirectsToLogin(path);

		expectations.forEach(expectation => {
			validateGetPathExpectations(path, expectation.role, expectation.status);
		});

	});

}

/**
 * Validates that an unauthenticated GET request to the specified `path` is redirected to the login.
 * @param {String|Function} path Path to GET or a function that returns the path to GET.
 */
function validateUnauthenticatedRedirectsToLogin(path) {

	describe('unauthenticated', () => {
		it('redirects to /loginRegister', done => {
			supertest(server)
				.get('function' === typeof path ? path() : path)
				.expect('Location', '/loginRegister')
				.expect(302, done);
		});
	});

}

/**
 * Validates that an authenticated GET request to the specified `path` with a user of the specified `role` results in
 * a response with the specified `status` code.
 * @param {String|Function} path Path to GET or a function that returns the path to GET.
 * @param {String} role Role type for authentication.
 * @param {Number} status Expected status.
 */
function validateGetPathExpectations(path, role, status) {

	describe('authenticated as "' + role + '"', () => {
		var session;

		beforeEach(done => {
			session = supertest(server);
			authHelper.login(session, role, done);
		});

		it('responds with ' + status, done => {
			session
				.get('function' === typeof path ? path() : path)
				.expect(status, done);
		});
	});

}