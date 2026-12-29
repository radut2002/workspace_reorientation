'use strict';

require('dotenv').config();
const async = require('async');

const supertest = require('supertest-session');
const authHelper = require('../authHelper');

/** Path to the Logibec Réorientation server. */
const serverModulePath = '../../app.js';

const roleTypes = require('../../lib/roles').roleTypes;

/** Timeout value for long tests/hooks (in milliseconds). */
const LONG = 25000;

// Testing helpers
const loggerHelper = require('../loggerHelper');

let server;

describe('Medical algorithm section', function () {
	//region Test setup
	this.timeout(LONG);

	before('Hold logger', function() {
		loggerHelper.stub();
	});

	after('Restore logger', function() {
		loggerHelper.restore();
	});

	beforeEach('Restarting the server', function () {
		// Bust require's cache to make sure the server is re-started (for EACH test).
		delete require.cache[require.resolve(serverModulePath)];
		server = require(serverModulePath);
	});

	afterEach('Close server', function (done) {
		server.close(done);
	});

	after('Clean up temporary users created', function (done) {
		authHelper.cleanup(done);
	});
	//endregion

	//region Global criteria page
	describe('Global criteria page', function () {
		let session;
		describe('when unauthenticated', function () {
			it('GET /select/Init redirects to /loginRegister', function (done) {
				supertest(server)
					.get('/select/Init')
					.expect('Location', '/loginRegister')
					.expect(302, done);
				//check error message
			});
		});

		describe('when authenticated', function () {
			//Declare access for every roles
			const rolesExpectations = [
				{roleType: roleTypes.INFTRIAGE, expectedStatus: 200},
				{roleType: roleTypes.INFSEARCH, expectedStatus: 200},
				{roleType: roleTypes.GESTIONNAIREINSTALLATION, expectedStatus: 200},
				{roleType: roleTypes.GESTIONNAIREETABLISSEMENT, expectedStatus: 200},
				{roleType: roleTypes.ADMIN, expectedStatus: 200},
				{roleType: roleTypes.AGENTCLINIC, expectedStatus: 403},
				{roleType: roleTypes.GESTIONNAIRECLINIC, expectedStatus: 403},
				{roleType: roleTypes.UNSET, expectedStatus: 403}
			];
			const currentRoute = '/select/Init';

			after('Validate all roles were tested', function () {
				if (rolesExpectations.length != Object.keys(roleTypes).length) {
					console.warn('Untested roles detected, only ' + rolesExpectations.length + ' roles were tested out of ' + Object.keys(roleTypes).length);
				}
			});

			rolesExpectations.forEach(function (role, i) {
				if (role && role.roleType) {
					describe('with ' + role.roleType, function () {
						beforeEach('Create and login with user', function (done) {
							session = supertest(server);
							authHelper.login(session, role.roleType, done);
						});

						(role.expectedStatus ? it : it.skip)('GET ' + currentRoute + ' responds with ' + role.expectedStatus, function (done) {
							session.get(currentRoute).expect(role.expectedStatus, done);
						});
					});
				}
				else {throw(new Error('Wrong or No role specified at index: ' + i));}
			});
		});
	});
	//endregion

	//region Pathology selection page
	describe('Pathology selection page', function () {
		let session;
		describe('when unauthorized', function () {
			it('GET /select/Category redirects to /loginRegister', function (done) {
				supertest(server)
					.get('/select/Category')
					.expect('Location', '/loginRegister')
					.expect(302, done);
				//check error message
			});
		});
		describe('when authenticated', function (done) {
			//Declare access for every roles
			const rolesExpectations = [
				{roleType: roleTypes.INFTRIAGE, expectedStatus: 200},
				{roleType: roleTypes.INFSEARCH, expectedStatus: 200},
				{roleType: roleTypes.GESTIONNAIREINSTALLATION, expectedStatus: 200},
				{roleType: roleTypes.GESTIONNAIREETABLISSEMENT, expectedStatus: 200},
				{roleType: roleTypes.ADMIN, expectedStatus: 200},
				{roleType: roleTypes.AGENTCLINIC, expectedStatus: 403},
				{roleType: roleTypes.GESTIONNAIRECLINIC, expectedStatus: 403},
				{roleType: roleTypes.UNSET, expectedStatus: 403}
			];
			const currentRoute = '/select/Category';

			after('Validate all roles were tested', function () {
				if (rolesExpectations.length != Object.keys(roleTypes).length) {
					console.warn('Untested roles detected, only ' + rolesExpectations.length + ' roles were tested out of ' + Object.keys(roleTypes).length);
				}
			});

			rolesExpectations.forEach(function (role, i) {
				if (role && role.roleType) {
					describe('with ' + role.roleType, function () {
						beforeEach('Create and login with user', function (done) {
							session = supertest(server);
							authHelper.login(session, role.roleType, done);
						});

						(role.expectedStatus ? it : it.skip)('GET ' + currentRoute + ' responds with ' + role.expectedStatus, function (done) {
							session.get(currentRoute).expect(role.expectedStatus, done);
						});
					});
				}
				else {throw(new Error('Wrong or No role specified at index: ' + i));}
			});
		});
	});
	//endregion

	//region Specific criteria page
	describe('Specific criteria page', function () {
		let session;
		describe('when unauthorized', function () {
			it('GET /select/Specific/101 redirects to /loginRegister', function (done) {
				supertest(server)
					.get('/select/Specific/101')
					.expect('Location', '/loginRegister')
					.expect(302, done);
					//check error message
			});
			it('GET /select/Specific/1002 (another pathology with id of 4 numbers) redirects to /loginRegister', function (done) {
				supertest(server)
					.get('/select/Specific/1002')
					.expect('Location', '/loginRegister')
					.expect(302, done);
				//check error message
			});
		});
		describe('when authenticated', function () {
			//Declare access for every roles
			const rolesExpectations = [
				{roleType: roleTypes.INFTRIAGE, expectedStatus: 200},
				{roleType: roleTypes.INFSEARCH, expectedStatus: 200},
				{roleType: roleTypes.GESTIONNAIREINSTALLATION, expectedStatus: 200},
				{roleType: roleTypes.GESTIONNAIREETABLISSEMENT, expectedStatus: 200},
				{roleType: roleTypes.ADMIN, expectedStatus: 200},
				{roleType: roleTypes.AGENTCLINIC, expectedStatus: 403},
				{roleType: roleTypes.GESTIONNAIRECLINIC, expectedStatus: 403},
				{roleType: roleTypes.UNSET, expectedStatus: 403}
			];
			const currentRoutes = ['/select/Specific/101', '/select/Specific/1002'];	//Another pathology with 4 digits

			after('Validate all roles were tested', function () {
				if (rolesExpectations.length != Object.keys(roleTypes).length) {
					console.warn('Untested roles detected, only ' + rolesExpectations.length + ' roles were tested out of ' + Object.keys(roleTypes).length);
				}
			});

			rolesExpectations.forEach(function (role, i) {
				if (role && role.roleType) {
					describe('with ' + role.roleType, function () {
						beforeEach('Create and login with user', function (done) {
							session = supertest(server);
							authHelper.login(session, role.roleType, done);
						});

						currentRoutes.forEach(function (route) {
							(role.expectedStatus ? it : it.skip)('GET ' + route + ' responds with ' + role.expectedStatus, function (done) {
								session.get(route).expect(role.expectedStatus, done);
							});
						});
					});
				}
				else {throw(new Error('Wrong or No role specified at index: ' + i));}
			});
		});
	});
	//endregion

	//region Algorithm export
	describe('Algorithm export', function () {
		let session;
		describe('when unauthorized', function () {
			it('GET /complaint/export redirects to /loginRegister', function (done) {
				supertest(server)
					.get('/complaint/export')
					.expect('Location', '/loginRegister')
					.expect(302, done);
				//check error message
			});
		});

		describe('when authenticated', function () {
			//Declare access for every roles
			const rolesExpectations = [
				{roleType: roleTypes.INFTRIAGE, expectedStatus: 403, expectedDownload: false},
				{roleType: roleTypes.INFSEARCH, expectedStatus: 403, expectedDownload: false},
				{roleType: roleTypes.GESTIONNAIREINSTALLATION, expectedStatus: 403, expectedDownload: false},
				{roleType: roleTypes.GESTIONNAIREETABLISSEMENT, expectedStatus: 403,  expectedDownload: false},
				{roleType: roleTypes.ADMIN, expectedStatus: 200, expectedDownload: true},
				{roleType: roleTypes.AGENTCLINIC, expectedStatus: 403, expectedDownload: false},
				{roleType: roleTypes.GESTIONNAIRECLINIC, expectedStatus: 403, expectedDownload: false},
				{roleType: roleTypes.UNSET, expectedStatus: 403, expectedDownload: false}
			];
			const currentRoute = '/complaint/export';
			//Another pathology with 4 digits

			after('Validate all roles were tested', function () {
				if (rolesExpectations.length != Object.keys(roleTypes).length) {
					console.warn('Untested roles detected, only ' + rolesExpectations.length + ' roles were tested out of ' + Object.keys(roleTypes).length);
				}
			});

			rolesExpectations.forEach(function (role, i) {
				if (role && role.roleType) {
					describe('with ' + role.roleType, function () {
						beforeEach('Create and login with user', function (done) {
							session = supertest(server);
							authHelper.login(session, role.roleType, done);
						});

						(role.expectedStatus ? it : it.skip)('GET ' + currentRoute + ' responds with ' + role.expectedStatus, function (done) {
							session.get(currentRoute).expect(role.expectedStatus, done);
						});

						it('GET ' + currentRoute + (role.expectedDownload ? ' should' : ' should NOT') + ' return the downloadable algorithm', function (done) {
							session.get(currentRoute)
								.end(function (err, response) {
									if (err) return done(err);

									let isDownloadAttached = (response.header['content-disposition'] === 'attachment; filename="complaints-fr.docx"');
									if (role.expectedDownload) {
										done((isDownloadAttached ? null : new Error('download attachment is expected but not found')));
									}
									else {
										done((isDownloadAttached ? new Error('download attachment was found but shouldnt be included') : null));
									}
								});
						});
					});
				}
				else {throw(new Error('Wrong or No role specified at index: ' + i));}
			});
		});
	});
	//endregion
});
