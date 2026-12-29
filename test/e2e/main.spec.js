'use strict';

require('dotenv').config();
const async = require('async');
const moment = require('moment');
const sinon = require('sinon');
const expect = require('chai').expect;
const supertest = require('supertest-session');

/** Path to the Logibec Réorientation server. */
const serverModulePath = '../../app.js';

const captchaValidator = require('../../lib/captchaValidator');
const roleTypes = require('../../lib/roles').roleTypes;
const placeTypes = require('../../lib/placeTypes');
const User = require('mongoose').model('User');

/** Timeout value for long tests/hooks (in milliseconds). */
const LONG = 25000;

// Testing helpers
const loggerHelper = require('../loggerHelper');
const placeHelper = require('../placeHelper');
const authHelper = require('../authHelper');

var server;

/*
 * Logibec Réorientation test suite.
 *
 * These are organized by page/function instead of by role. This ensure that every role type is tested for everypage.
 * If it was by role, we could easily forget a page to test for a role. In this mode, we just have to make sure all users are tested (7).
 * It will also be easier to validate tests for an entire section/page once refactored.
 */

describe('General calls and authentication', function () {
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

	//region Basic routes
	describe('Generic routes', function () {
		describe('when unauthenticated', function () {
			it('GET non-existant path yields a 404', function (done) {
				supertest(server)
					.get('/non/existant/path')
					.expect(404, done);
			});
			it('GET / should redirect to /loginRegister', function testRoot(done) {
				supertest(server)
					.get('/')
					.expect('Location', '/loginRegister')
					.expect(302, done);
			});
		});
	});
	//endregion

	//region Auth routes
	describe('Authentication routes', function () {
		//region Login
		describe('Login', function () {
			describe('when unauthenticated', function () {
				describe('Basic calls', function () {
					var session;
					beforeEach('Get user and csrf token', function (done) {
						session = supertest(server);
						done();
					});
					describe('GET /loginRegister', function () {
						it('should land on login-registration page', function (done) {
							session
								.get('/loginRegister')
								.expect(200, done);
						});
					});

					describe('POST /login', function () {
						it('without a payload should return Unauthorized (403, no csrf token)', function (done) {
							session
								.post('/login')
								.expect(403, done);
						});
					});
				});
				describe('Payload content', function () {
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
								authHelper.getOrCreateUser(roleTypes.INFTRIAGE, function (err, userObtained) {
									callback(null, userObtained);
								});
							}
						}, function (err, results) {
							user = results.user;
							csrf = results.csrf;
							done();
						});
					});

					afterEach('Clean INFTRIAGE, so the next one will be fresh!', function (done) {
						authHelper.deleteUser(roleTypes.INFTRIAGE, done);
					});

					describe('POST /login', function () {
						it('with malformed payload should return a loginRequired error', function (done) {
							session
								.post('/login')
								.send({
									_csrf: csrf,
									potato: 'carrot'
								})
								.expect(302)
								.expect('Location', '/loginRegister')
								.end(function (err, result) {
									if (err) return done(err);
									//Find and validate that proper error is displayed after redirect
									var expectedErrorMessage = "Vous devez vous connecter pour accéder à cette section.";
									authHelper.assertLoginErrorMessage(session, expectedErrorMessage, done);
								});
						});
						it('with non existing email should return a failed login error', function (done) {
							session
								.post('/login')
								.send({
									_csrf: csrf,
									login: 'fake@test.test',
									pass: 'anything'
								})
								.expect(302)
								.expect('Location', '/loginRegister')
								.end(function (err, result) {
									if (err) return done(err);
									//Find and validate that proper error is displayed after redirect
									var expectedErrorMessage = "L\'identifiant ou le mot de passe est incorrect.";
									authHelper.assertLoginErrorMessage(session, expectedErrorMessage, done);
								});

						});
						it('with bad password should return a failed login error', function (done) {
							session
								.post('/login')
								.send({
									_csrf: csrf,
									login: user.email,
									pass: 'wrongpassword'
								})
								.expect(302)
								.expect('Location', '/loginRegister')
								.end(function (err, result) {
									if (err) return done(err);
									//Find and validate that proper error is displayed after redirect
									var expectedErrorMessage = "L\'identifiant ou le mot de passe est incorrect.";
									authHelper.assertLoginErrorMessage(session, expectedErrorMessage, done);
								});
						});
						it('with a deleted user should return a user is deleted login error', function (done) {
							function setUser(callback) {
								authHelper.updateOrCreateUser(roleTypes.INFTRIAGE, {deleted: true}, callback);
							}

							function executeTest(user, callback) {
								session
									.post('/login')
									.send({
										_csrf: csrf,
										login: user.email,
										pass: user.password
									})
									.expect(302)
									.expect('Location', '/loginRegister')
									.end(function (err, result) {
										if (err) return callback(err);
										//Find and validate that proper error is displayed after redirect
										var expectedErrorMessage = "Désolé, ce compte a été supprimé.";
										authHelper.assertLoginErrorMessage(session, expectedErrorMessage, done);
									});
							}

							//Set user and run test
							async.waterfall([
								setUser,
								executeTest
							], done);
						});

						describe('for a user which has an inactive place', () => {
							var response;

							before('Deactivates temporary hospital', done => {
								placeHelper.updateOrCreatePlace(placeTypes.hospital, { active: false }, done);
							});

							beforeEach(done => {
								session
									.post('/login')
									.send({
										_csrf: csrf,
										login: user.email,
										pass: user.password
									})
									.end((err, result) => {
										response = result;
										done(err);
									});
							});

							after('Deletes temporary hospital', done => {
								// Prevents other tests from reusing the deactivated place.
								placeHelper.deletePlace(placeTypes.hospital, done);
							});

							it('responds with 302 - Redirect', () => {
								expect(response.status).to.equal(302);
							});

							it('redirects to /loginRegister', () => {
								expect(response.header).to.have.property('location', '/loginRegister');
							});

							it('refuses login with a "deactivated place" message', done => {
								authHelper.assertLoginErrorMessage(
									session,
									'.*lieu de pratique.*désactivé.*',
									done
								);
							});

						});

					});
				});
				describe('Successful Login redirections', function () {
					var csrf, user, session;
					beforeEach('Get user and csrf token', function (done) {
						session = supertest(server);
						authHelper.getCSRF(session, function (err, csrfTokenGenerated) {
							csrf = csrfTokenGenerated;
							done();
						});
					});
					describe('POST /login', function () {
						describe('with a valid user of type ' + roleTypes.INFTRIAGE, function () {
							it('should be redirected to the global algorithm page', function (done) {
								authHelper.getOrCreateUser(roleTypes.INFTRIAGE, function (err, userObtained) {
									session
										.post('/login')
										.send({
											_csrf: csrf,
											login: userObtained.email,
											pass: userObtained.password
										})
										.expect('Location', '/select/Init')
										.expect(302, done);
								});
							});
						});
						describe('with a valid user of type ' + roleTypes.INFSEARCH, function () {
							it('should be redirected to the global algorithm page', function (done) {
								authHelper.getOrCreateUser(roleTypes.INFSEARCH, function (err, userObtained) {
									session
										.post('/login')
										.send({
											_csrf: csrf,
											login: userObtained.email,
											pass: userObtained.password
										})
										.expect('Location', '/select/Init')
										.expect(302, done);
								});
							});
						});
						describe('with a valid user of type ' + roleTypes.GESTIONNAIREINSTALLATION, function () {
							it('should be redirected to the global algorithm page', function (done) {
								authHelper.getOrCreateUser(roleTypes.GESTIONNAIREINSTALLATION, function (err, userObtained) {
									session
										.post('/login')
										.send({
											_csrf: csrf,
											login: userObtained.email,
											pass: userObtained.password
										})
										.expect('Location', '/select/Init')
										.expect(302, done);
								});
							});
						});
						describe('with a valid user of type ' + roleTypes.GESTIONNAIREETABLISSEMENT, function () {
							it('should be redirected to the dashboard', function (done) {
								authHelper.getOrCreateUser(roleTypes.GESTIONNAIREETABLISSEMENT, function (err, userObtained) {
									session
										.post('/login')
										.send({
											_csrf: csrf,
											login: userObtained.email,
											pass: userObtained.password
										})
										.expect('Location', '/dashboard')
										.expect(302, done);
								});
							});
						});
						describe('with a valid user of type ' + roleTypes.ADMIN, function () {
							it('should be redirected to the dashboard', function (done) {

								authHelper.getOrCreateUser(roleTypes.ADMIN, function (err, userObtained) {
									session
										.post('/login')
										.send({
											_csrf: csrf,
											login: userObtained.email,
											pass: userObtained.password
										})
										.expect('Location', '/dashboard')
										.expect(302, done);
								});
							});
						});
						describe('with a valid user of type ' + roleTypes.AGENTCLINIC, function () {
							it('should be redirected to their specific schedule', function (done) {
								authHelper.getOrCreateUser(roleTypes.AGENTCLINIC, function (err, userObtained) {
									session
										.post('/login')
										.send({
											_csrf: csrf,
											login: userObtained.email,
											pass: userObtained.password
										})
										.expect('Location', '/schedule/Specific/' + userObtained.placeId)
										.expect(302, done);
								});
							});
						});
						describe('with a valid user of type ' + roleTypes.GESTIONNAIRECLINIC, function () {
							it('should be redirected to their specific schedule', function (done) {
								authHelper.getOrCreateUser(roleTypes.GESTIONNAIRECLINIC, function (err, userObtained) {
									session
										.post('/login')
										.send({
											_csrf: csrf,
											login: userObtained.email,
											pass: userObtained.password
										})
										.expect('Location', '/schedule/Specific/' + userObtained.placeId)
										.expect(302, done);
								});
							});
						});
					});
				});
			});
		});
		//endregion

		//region Logout
		describe('Logout', function () {
			describe('when authenticated with any user', function () {
				describe('POST /logout (upon user disconnection)', function () {
					it('should succeed, reset session cookie and redirects to /loginRegister', function (done) {
						var session = supertest(server);
						session
							.get('/logout')
							// .expect('Set-Cookie', 'something something') // TODO find value of something something
							.expect(302)
							.expect('Location', '/loginRegister')
							.end(function (err, result) {
								if (err) return done(err);
								//Find and validate that proper error is displayed after redirect
								var expectedErrorMessage = "Déconnexion réussie.";
								authHelper.assertLoginErrorMessage(session, expectedErrorMessage, done);
							});
					});
				});
			});
		});
		//endregion

		//region User registration
		describe('User registration', () => {

			var csrf, session;

			beforeEach('Get csrf token', done => {
				session = supertest(server);
				authHelper.getCSRF(session, (err, result) => {
					if (err) return done(err);
					csrf = result;
					done();
				});
			});

			describe('POST /register', function () {

				/** Temporary place ID. */
				var placeId;

				before('builds a temporary place to test user registration', done => {
					placeHelper.getOrCreatePlace(placeTypes.hospital, (err, place) => {
						if (err) return done(err);
						placeId = place.placeId;
						done();
					});
				});

				after('clean temporary places', done => {
					placeHelper.cleanup(done);
				});

				describe('with an invalid payload', () => {
					/** Number of users before the test. */
					var userCount;
					var response;

					before('Count users', done => {
						User.countDocuments({}, (err, count) => {
							if (err) return done(err);
							userCount = count;
							done();
						});
					});

					beforeEach(done => {
						// Stubs captcha validation
						sinon.stub(captchaValidator, 'validate').callsFake((recaptchaResponse, callback) => {
							callback(null, { success: true });
						});

						// Send the registration request.
						session
							.post('/register')
							.send({
								_csrf: csrf,
								potato: 'carrot',
								lieuPratique: placeId
							})
							.end((err, result) => {
								if (err) return done(err);
								response = result;
								done();
							});
					});

					afterEach(() => {
						captchaValidator.validate.restore();
					});

					it('did not create any new user', done => {
						User.countDocuments({}, (err, count) => {
							if (err) return done(err);
							expect(count).to.equal(userCount);
							done();
						});
					});

					it('responds with 302 - Redirect', () => {
						expect(response.status).to.equal(302);
					});

					it('redirects to /loginRegister', () => {
						expect(response.headers).to.have.property('location', '/loginRegister');
					});

					it('sets an appropriate error message', done => {
						authHelper.assertLoginErrorMessage(
							session,
							'.*Adresse courriel.*Nom.*Prénom.*Mot de passe.*',
							done
						);
					});

				});

				describe('with valid payload', () => {
					var userEmail = '_' + Math.random() + '@' + Math.random() + '.mail';
					var response;

					beforeEach(done => {
						// Stubs captcha validation
						sinon.stub(captchaValidator, 'validate').callsFake((recaptchaResponse, callback) => {
							callback(null, { success: true });
						});

						// Send the registration request.
						session
							.post('/register')
							.send({
								_csrf: csrf,
								email: userEmail,
								nom: 'nom',
								prenom: 'prenom',
								password: 'p@ssw0rD',
								telephone: 'phone',
								poste: 'poste',
								cellulaire: 'cell',
								fax: 'fax',
								lieuPratique: placeId
							})
							.end((err, result) => {
								if (err) return done(err);
								response = result;
								done();
							});
					});

					afterEach(done => {
						captchaValidator.validate.restore();
						User.deleteOne({ email: userEmail }, done);
					});

					it('creates an inactive user', done => {
						User.findOne({ email: userEmail }, (err, user) => {
							if (err) return done(err);

							expect(user).not.to.be.null;
							expect(user).to.have.property('email', userEmail);
							expect(user).to.have.property('activated', false);
							done();
						});
					});

					it('responds with 302 - Redirect', () => {
						expect(response.status).to.equal(302);
					});

					it('redirects to /loginRegister', () => {
						expect(response.headers).to.have.property('location', '/loginRegister');
					});

					it('sets an appropriate information message', done => {
						authHelper.assertLoginErrorMessage(
							session,
							'.*Merci.*enregistrement.*sera validé.*administrateur.*',
							done
						);
					});
				});

			});
		});
		//endregion

		//region Password recovery
		describe('Password recovery', function () {
			describe('when unauthenticated', function () {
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
							authHelper.getOrCreateUser(roleTypes.INFTRIAGE, function (err, userObtained) {
								callback(null, userObtained);
							});
						}
					}, function (err, results) {
						user = results.user;
						csrf = results.csrf;
						done();
					});
				});

				//region POST /submitPassReset
				describe('POST /submitPassReset (upon reset request)', function () {
					it('with a malformed payload should fail (403, invalid csrf)', function (done) {
						session
							.post('/submitPassReset')
							.send({
								anything: "patate"
							})
							.expect(403, done);
					});
					it('with an unexisting user should succes even if email not found', function (done) {
						session
							.post('/submitPassReset')
							.send({
								_csrf: csrf,
								emailForRecovery: 'patate'
							})
							.expect(202, done);
					});
					it('with an existing user should succeed', function (done) {
						session
							.post('/submitPassReset')
							.send({
								_csrf: csrf,
								emailForRecovery: 'patate'
							})
							.expect(202, done);
					});
				});
				//endregion

				//region POST /submitNewPass
				describe('POST /submitNewPass (upon password change)', function () {
					afterEach('Clean INFTRIAGE, so the next one will be fresh!', function (done) {
						authHelper.deleteUser(roleTypes.INFTRIAGE, done);
					});

					it('with a malformed payload should fail (403, invalid csrf)', function (done) {
						session
							.post('/submitNewPass')
							.send({
								anything: "patate"
							})
							//TODO check cookies are empty/reset
							.expect(403, done);
					});
					it('with an invalid url (token) should fail and redirect to login with an error', function(done) {
						session
							.post('/submitNewPass')
							.send({
								_csrf: csrf,
								token: 'badToken',
								newPass: 'p@ssw0rD',
								newPassConfirm: 'p@ssw0rD'
							})
							.expect(302)
							.expect('Location', '/loginRegister')
							.end(function (err, result) {
								if (err) return done(err);
								// Find and validate that proper error is displayed after redirect
								var expectedErrorMessage = '.*jeton de réinitialisation du mot de passe.*invalide.*';
								authHelper.assertLoginErrorMessage(session, expectedErrorMessage, done);
							});
					});
					it('with an expired reset request for the user (token) should fail, eventually with an explanation', function (done) {
						function setUser(callback) {
							authHelper.updateOrCreateUser(roleTypes.INFTRIAGE, {
								resetPassToken: 'testResetToken',
								resetPassExpire: moment().subtract(1, 'day')
							}, callback);
						}

						function executeTest(user, callback) {
							session
								.post('/submitNewPass')
								.send({
									_csrf: csrf,
									token: 'testResetToken',
									newPass: 'p@ssw0rD',
									newPassConfirm: 'p@ssw0rD'
								})
								.expect(302)
								.expect('Location', '/loginRegister')
								.end(function (err, result) {
									if (err) return callback(err);
									// Find and validate that proper error is displayed after redirect
									var expectedErrorMessage = '.*jeton de réinitialisation du mot de passe.*expiré.*';
									authHelper.assertLoginErrorMessage(session, expectedErrorMessage, callback);
								});
						}

						//Set user and run test
						async.waterfall([
							setUser,
							executeTest
						], done);
					});
					it('with a valid new password request should succeed', function (done) {
						function setUser(callback) {
							authHelper.updateOrCreateUser(roleTypes.INFTRIAGE, {
								resetPassToken: 'testResetToken',
								resetPassExpire: moment().add(1, 'hour')
							}, callback);
						}

						function executeTest(user, callback) {
							session
								.post('/submitNewPass')
								.send({
									_csrf: csrf,
									token: user.resetPassToken,
									newPass: 'p@ssw0rD',
									newPassConfirm: 'p@ssw0rD'
								})
								.expect(200)
								.end(function (err, result) {
									if (err) return callback(err);
									expect(result.text).to.match(/<span>.*mot de passe.*changé.*<\/span>/i);
									callback();
								});
						}

						//Set user and run test
						async.waterfall([
							setUser,
							executeTest
						], done);
					});
				});
				//endregion
			});
		});
		//endregion
	});
	//endregion
});

describe('General calls in PRODUCTION environment', function() {
	//region Test setup
	this.timeout(LONG);

	// Some tests specific to running in a PRODUCTION environment.
	// Mocked by setting `process.env.NODE_ENV` in `beforeEach` hook.

	var originalNodeEnv;

	before('Mock environment and hold logger', function () {
		originalNodeEnv = process.env.NODE_ENV;
		process.env.NODE_ENV = 'production';

		loggerHelper.stub();
	});

	after('Restore environment and logger', function () {
		if (originalNodeEnv === undefined) {
			delete process.env.NODE_ENV;
		} else {
			process.env.NODE_ENV = originalNodeEnv;
		}

		loggerHelper.restore();
	});

	beforeEach('Start server', function () {
		// Bust require's cache to make sure the server is re-started (for EACH test).
		delete require.cache[require.resolve(serverModulePath)];
		server = require(serverModulePath);
	});

	afterEach('Close server', function (done) {
		server.close(done);
	});

	//endregion

	// The x-forwarded-proto header is used to determine the scheme used by the original request
	// (before it was handled the by the upstream router / reverse-proxy).
	// When hosted on Heroku, for instance, all received request are HTTP because it's the router
	// that does the SSL termination and sets that header.

	//region HTTP
	describe('using HTTP', function() {

		// In PRODUCTION, every call using the HTTP (not secure) protocol should be redirected to HTTPS.

		it('GET / should redirect to HTTPS', function(done) {
			supertest(server)
				.get('/')
				.set('x-forwarded-proto', 'http') // Original call in HTTP (not secure)
				.expect(302)
				.expect('Location', /^https:\/\/.+\/$/, done);
		});

		it('GET /loginRegister should redirect to HTTPS', function(done) {
			supertest(server)
				.get('/loginRegister')
				.set('x-forwarded-proto', 'http') // Original call in HTTP (not secure)
				.expect(302)
				.expect('Location', /^https:\/\/.+\/loginRegister$/, done);
		});
	
	});
	//endregion

	//region HTTPS
	describe('using HTTPS', function() {

		// In PRODUCTION, every call using the HTTPS protocol should be processed normally.

		it('GET / redirects to /loginRegister', function(done) {
			supertest(server)
				.get('/')
				.set('x-forwarded-proto', 'https') // Original call in HTTPS
				.expect(302)
				.expect('Location', '/loginRegister', done);
		});
	
		it('GET /loginRegister responds with login page', function(done) {
			supertest(server)
				.get('/loginRegister')
				.set('x-forwarded-proto', 'https') // Original call in HTTPS
				.expect(200)
				.end(function (err, res) {
					if (err) return done(err);
	
					// Make sure the response contains a login form
					if (!res.text.match(/<form.*action="\/login".*>/g)) {
						done(new Error('Response does not contain a "login" <form />.'));
					} else {
						done();
					}
				});
		});
	});
	//endregion

});