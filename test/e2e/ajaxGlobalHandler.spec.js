'use strict';

require('dotenv').config();
const async = require('async');
const moment = require('moment');
const sinon = require('sinon');
const expect = require('chai').expect;
const supertest = require('supertest-session');

/** Path to the Logibec Réorientation server. */
const serverModulePath = '../../app.js';
const roleTypes = require('../../lib/roles').roleTypes;
/** Timeout value for long tests/hooks (in milliseconds). */
const LONG = 25000;

// Testing helpers
const loggerHelper = require('../loggerHelper');
const authHelper = require('../authHelper');

var server;

describe('General API calls', function () {
	//region Test setup
	this.timeout(LONG);

	before('Hold logger', function () {
		loggerHelper.stub();
	});

	after('Restore logger', function () {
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

	//region api calls
	describe('Api calls', function () {
		describe('when session cookie expired', function () {
			describe('Successful Login redirections', function () {
				//Declare url for every type of api calls
				var apiUrlsForTypeGet = [
					{description: '/scheduleBySector/:sectorId', url: '/scheduleBySector/2'},
					{description: '/scheduleByClinic/:clinicId', url: '/scheduleByClinic/03'},
					{
						description: '/configuredScheduleForClinic/:clinicId/:scheduleId',
						url: '/configuredScheduleForClinic/03/1234567890'
					},
					{description: '/getExclusionBlocksForClinic/:idClinic', url: '/getExclusionBlocksForClinic/03'},
					{description: '/reports/byClinic/:clinicId/html', url: '/reports/byClinic/03/html'},
					{description: '/reports/byClinic/:clinicId/docx', url: '/reports/byClinic/03/docx'},
					{description: '/reports/byClinic/:clinicId/pdf', url: '/reports/byClinic/03/pdf'}
				];

				var apiUrlsForTypePost = [
					{description: '/addHolidays/:idClinic', url: '/addHolidays/03'},
					{description: '/removeHoliday/:idClinic', url: '/removeHoliday/03'},
					{description: '/removePunctual/:idClinic', url: '/removePunctual/03'},
					{description: '/addPunctualOpening/:idClinic', url: '/addPunctualOpening/03'},
					{description: '/removePunctualOpening/:idClinic', url: '/removePunctualOpening/03'},
					{description: '/getBlocked/:clinicId', url: '/getBlocked/03'},
					{description: '/resetDaySchedule/:idClinic', url: '/resetDaySchedule/03'},
					{description: '/savePlannedHoursForClinic/:idClinic', url: '/savePlannedHoursForClinic/03'},
					{description: '/addComplaint', url: '/addComplaint'},
					{description: '/takeRDV', url: '/takeRDV'},
					{description: '/changeStatusRDV', url: '/changeStatusRDV'},
					{description: '/searchRdvById/:idRdv', url: '/searchRdvById/1234567'},
					{description: '/getStatsBySearch', url: '/getStatsBySearch'},
					{description: '/getUserStatsBySearch', url: '/getUserStatsBySearch'},
					{description: '/getComplaintStatsBySearch', url: '/getComplaintStatsBySearch'}
				];

				var apiUrlsForTypePut = [
					{description: '/userManager/deleteUser', url: '/userManager/deleteUser'},
					{description: '/userManager/activateUser', url: '/userManager/activateUser'},
					{description: '/userManager/deactivateUser', url: '/userManager/deactivateUser'},
					{description: '/userManager/setUserLocale', url: '/userManager/setUserLocale'}
				];

				var apiUrlsForTypeDelete = [
					{description: '/removeRDV/:idPatient', url: '/removeRDV/1234567'}
				];

				var csrf, user, session;
				beforeEach('Get user and csrf token', function (done) {
					session = supertest(server);

					async.parallel({
						csrf: function (callback) {
							authHelper.getCSRF(session, function (err, csrfTokenGenerated) {
								callback(null, csrfTokenGenerated);
							});
						},
						user: function (callback) {
							authHelper.getOrCreateUser(roleTypes.ADMIN, function (err, userObtained) {
								callback(null, userObtained);
							});
						}
					}, function (err, results) {
						user = results.user;
						csrf = results.csrf;
						done();
					});

				});

				beforeEach('Create and login with user', function (done) {
					authHelper.login(session, roleTypes.ADMIN, done);

				});

				apiUrlsForTypeGet.forEach(function (apiCall, i) {
					describe('Get ' + apiCall.description, function () {
						it('should be redirected to the login page', function (done) {
							session.agent.jar.setCookie('session=123456789');
							session
								.get(apiCall.url)
								.set('X-Requested-With', 'XMLHttpRequest')
								.send()
								.expect(401)
								.end(done);
						});
					});
				});

				apiUrlsForTypePost.forEach(function (apiCall, i) {
					describe('Post ' + apiCall.description, function () {
						it('should be redirected to the login page', function (done) {
							session.agent.jar.setCookie('session=123456789');
							session
								.post(apiCall.url)
								.set('X-Requested-With', 'XMLHttpRequest')
								.set('x-csrf-token', csrf)
								.send()
								.expect(401)
								.end(done);
						});
					});
				});

				apiUrlsForTypePut.forEach(function (apiCall, i) {
					describe('Put ' + apiCall.description, function () {
						it('should be redirected to the login page', function (done) {
							session.agent.jar.setCookie('session=123456789');
							session
								.put(apiCall.url)
								.set('X-Requested-With', 'XMLHttpRequest')
								.set('x-csrf-token', csrf)
								.send()
								.expect(401)
								.end(done);
						});
					});
				});

				apiUrlsForTypeDelete.forEach(function (apiCall, i) {
					describe('Delete ' + apiCall.description, function () {
						it('should be redirected to the login page', function (done) {
							session.agent.jar.setCookie('session=123456789');
							session
								.delete(apiCall.url)
								.set('X-Requested-With', 'XMLHttpRequest')
								.set('x-csrf-token', csrf)
								.send()
								.expect(401)
								.end(done);
						});
					});
				});
			});
		});
	});
});
