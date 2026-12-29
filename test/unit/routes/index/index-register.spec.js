'use strict';
//check this articles : http://bulkan-evcimen.com/testing_with_mocha_sinon.html

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
const mockRes = require('sinon-express-mock').mockRes;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const mockReq = require('../../../requestHelper').mockReq;

// Libraries
const logger = require('../../../../lib/logger');
const errorCodes = require('../../../../lib/errorCodes');
const COMMON_PASSWORD = require('../../../../lib/commonPasswords');
require('../../../../lib/db');
const bcrypt = require("bcryptjs");
const captchaValidator = require('../../../../lib/captchaValidator');
const placeManager = require('../../../../lib/placeManager');
const userManager = require('../../../../lib/userManager');

// System under test
const sut = require('../../../../routes/index').register;

describe('routes/index.js .register()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a function', function () {
		expect(sut).to.be.a('Function');
	});

	let req, res, next, payload, responseOptions, error;

	//region failed request
	describe('on a failed request', () => {
		describe('with a BadRequest error code with password less than 8 char', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				payload.password = '123';

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// `res.redirect`
			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

			// `req.flash`
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithErrorMessage(/Requête.+invalide./);

			// Stubs
			itShouldNotCallBcryptHashSync();
			itShouldNotCallCaptchaValidatorValidate();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`
			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithErrorCode('Mot de passe');
			itShouldCallLoggerLogWithEmail();
		});

		describe('with a BadRequest error code with password with space', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload.password = '123 5678';

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// `res.redirect`
			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

			// `req.flash`
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithErrorMessage(/Requête.+invalide./);

			// Stubs
			itShouldNotCallBcryptHashSync();
			itShouldNotCallCaptchaValidatorValidate();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`
			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithErrorCode('Mot de passe');
			itShouldCallLoggerLogWithEmail();
		});

		describe('with a captchaValidation error code', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				error = new Error('Invalid reCAPTCHA response.');
				error.code === 'invalidReCAPTCHA';

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				captchaValidator.validate.callsFake((captchaResponse, callback) => {
					callback(error);
				});

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// `res.redirect`
			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

			// `req.flash`
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithErrorMessage(/erreur.+survenue.+réessayer/);

			// Stubs
			itShouldNotCallBcryptHashSync();
			itShouldCallCaptchaValidatorOnce();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`
			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithErrorLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithEmail();
		});

		describe('with an error code Conflict', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				userManager.addUser.callsFake((newUser, i18n, callback) => {
					const error = new Error('some conflict error');
					error.code = 'Conflict';
					callback(error);
				});

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// `res.redirect`
			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

			// `req.flash`
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithErrorMessage(/identifiant.+utilisé.+essayer.+autre/);

			// Stubs
			itShouldCallBcryptHashSyncOnce();
			itShouldCallCaptchaValidatorOnce();
			itShouldCallPlaceManagerIsPlaceRegistrableOnce();
			itShouldCallUserManagerAddUserOnce();

			// `logger.log`
			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithEmail();
		});

		describe('with any other error code', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				userManager.addUser.callsFake((user, i18n, callback) => {
					var error = 'whatever';

					callback(error);
				});

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// `res.redirect`
			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

			// `req.flash`
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithErrorMessage(/erreur.+survenue.+réessayer/);

			// Stubs
			itShouldCallBcryptHashSyncOnce();
			itShouldCallCaptchaValidatorOnce();
			itShouldCallPlaceManagerIsPlaceRegistrableOnce();
			itShouldCallUserManagerAddUserOnce();

			// `logger.log`
			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithErrorLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithEmail();
		});

		describe('When checking if place is registrable', () => {
			describe('with an error code PlaceNotRegistrable', () => {
				before(() => {
					loggerHelper.reset();

					stubDependencies();

					req = mockReq({ body: payload });
					res = mockRes(responseOptions);
					next = sinon.spy();

					placeManager.isPlaceRegistrable.callsFake(function (lieuPratique, callback) {
						callback(null, false);
					});

					sut(req, res, next);
				});

				after(restoreAllDependencies);

				// `res.redirect`
				itShouldCallResRedirectOnce();
				itShouldCallResRedirectWithLoginRegister();

				// `req.flash`
				itShouldCallReqFlashWithErrorString();
				itShouldCallReqFlashWithErrorMessage(/emplacement.+sélectionné.+ne peut être utilisé.+nouvel.+utilisateur/);

				// Stubs
				itShouldNotCallBcryptHashSync();
				itShouldCallCaptchaValidatorOnce();
				itShouldCallPlaceManagerIsPlaceRegistrableOnce();
				itShouldNotCallUserManagerAddUser();

				// `logger.log`
				itShouldCallLoggerLogOnce();
				itShouldCallLoggerLogWithWarnLevel();
				itShouldCallLoggerLogWithUserPrefixMsg();
				itShouldCallLoggerLogWithEmail();
				itShouldCallLoggerLogWithLieuPratique();
			});

			describe('with an error code from db', () => {
				before(() => {
					loggerHelper.reset();

					stubDependencies();

					req = mockReq({ body: payload });
					res = mockRes(responseOptions);
					next = sinon.spy();

					placeManager.isPlaceRegistrable.callsFake((lieuPratique, callback) => {
						const error = new Error('db_test_error');
						error.code = 'db_error';

						callback(error);
					});

					sut(req, res, next);
				});

				after(restoreAllDependencies);

				// `res.redirect`
				itShouldCallResRedirectOnce();
				itShouldCallResRedirectWithLoginRegister();

				// `req.flash`
				itShouldCallReqFlashWithErrorString();
				itShouldCallReqFlashWithErrorMessage(/erreur.+survenue.+réessayer/);

				// Stubs
				itShouldNotCallBcryptHashSync();
				itShouldCallCaptchaValidatorOnce();
				itShouldCallPlaceManagerIsPlaceRegistrableOnce();
				itShouldNotCallUserManagerAddUser();

				// `logger.log`
				itShouldCallLoggerLogOnce();
				itShouldCallLoggerLogWithErrorLevel();
				itShouldCallLoggerLogWithUserPrefixMsg();
				itShouldCallLoggerLogWithEmail();
			});
		});

		describe('with an error code sendEmail', () => {
			const lieuPratique = 'xx';
			const encryptPassword = 'encrypt_password';

			const expectedUser = {
				email: 'someuser@org.com',
				lieuPratique: lieuPratique,
				nom: 'aLastName',
				prenom: 'aFirstName',
				password: encryptPassword,
				telephone: '(450) 123-4567',
				poste: '12345',
				cellulaire: 'aCellPhone',
				fax: 'aFaxNumber'
			};

			before(() => {
				loggerHelper.reset();

				stubDependencies();

				req = mockReq({ body: expectedUser });
				res = mockRes(responseOptions);
				next = sinon.spy();

				userManager.addUser.callsFake((user, i18n, callback) => {
					const error = new Error('problem sending email');
					error.code = 'emailError';

					callback(error);
				});

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// `res.redirect`
			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

			// `req.flash`
			itShouldCallReqFlashWithInfoString();
			itShouldCallReqFlashWithErrorMessage(/enregistrement.+validé.+administrateur.+brefs délais/);

			// Stubs
			itShouldCallBcryptHashSyncOnce();
			itShouldNotCallCaptchaValidatorValidate();
			itShouldCallPlaceManagerIsPlaceRegistrableOnce();
			itShouldCallUserManagerAddUserOnce();
			it('does call userManager.addUser using user data', function () {
				expect(userManager.addUser.getCall(0).args[0]).to.deep.equal(expectedUser);
			});

			// `logger.log`
			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithEmail();
		});

		// `_validateRegisterPayload`

		describe('when payload has a null `email` field', () => {

			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload.email = null;

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// stubs

			itShouldNotCallCaptchaValidatorValidate();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallBcryptHashSync();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`

			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithErrorCode('Adresse courriel');

			// `req.flash`

			itShouldCallReqFlashOnce();
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithErrorMessage('Adresse courriel');

			// `res.redirect`

			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

		});

		describe('when payload has an empty `email` field', () => {

			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload.email = '';

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// stubs

			itShouldNotCallCaptchaValidatorValidate();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallBcryptHashSync();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`

			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithErrorCode('Adresse courriel');

			// `req.flash`

			itShouldCallReqFlashOnce();
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithErrorMessage('Adresse courriel');

			// `res.redirect`

			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

		});

		describe('when payload has a null `nom` field', () => {

			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload.nom = null;

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// stubs

			itShouldNotCallCaptchaValidatorValidate();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallBcryptHashSync();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`

			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithErrorCode('Nom');

			// `req.flash`

			itShouldCallReqFlashOnce();
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithErrorMessage('Nom');

			// `res.redirect`

			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

		});

		describe('when payload has an empty `nom` field', () => {

			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload.nom = '';

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// stubs

			itShouldNotCallCaptchaValidatorValidate();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallBcryptHashSync();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`

			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithErrorCode('Nom');

			// `req.flash`

			itShouldCallReqFlashOnce();
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithErrorMessage('Nom');

			// `res.redirect`

			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

		});

		describe('when payload has a `nom` field that exceeds 64 characters', () => {

			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload.nom = 'aaaaaaaaaabbbbbbbbbbccccccccccddddddddddeeeeeeeeeeffffffffffggggg';

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// stubs

			itShouldNotCallCaptchaValidatorValidate();
			itShouldNotCallBcryptHashSync();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`

			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithErrorCode('Nom');

			// `req.flash`

			itShouldCallReqFlashOnce();
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithErrorMessage('Nom');

			// `res.redirect`

			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

		});

		describe('when payload has a `nom` field that contains numbers', () => {

			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload.nom = 'abc123';

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// stubs

			itShouldNotCallCaptchaValidatorValidate();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallBcryptHashSync();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`

			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithErrorCode('Nom (ne devrait contenir que des caractères alphanumériques)');

			// `req.flash`

			itShouldCallReqFlashOnce();
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithErrorMessage('Nom (ne devrait contenir que des caractères alphanumériques)');

			// `res.redirect`

			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

		});

		describe('when payload has a `nom` field that contains special characters', () => {

			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload.nom = 'abc!abc';

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// stubs

			itShouldNotCallCaptchaValidatorValidate();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallBcryptHashSync();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`

			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithErrorCode('Nom (ne devrait contenir que des caractères alphanumériques)');

			// `req.flash`

			itShouldCallReqFlashOnce();
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithErrorMessage('Nom (ne devrait contenir que des caractères alphanumériques)');

			// `res.redirect`

			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

		});

		describe('when payload has a null `prenom` field', () => {

			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload.prenom = null;

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// stubs

			itShouldNotCallCaptchaValidatorValidate();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallBcryptHashSync();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`

			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithErrorCode('Prénom');

			// `req.flash`

			itShouldCallReqFlashOnce();
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithErrorMessage('Prénom');

			// `res.redirect`

			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

		});

		describe('when payload has an empty `prenom` field', () => {

			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload.prenom = '';

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// stubs

			itShouldNotCallCaptchaValidatorValidate();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallBcryptHashSync();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`

			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithErrorCode('Prénom');

			// `req.flash`

			itShouldCallReqFlashOnce();
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithErrorMessage('Prénom');

			// `res.redirect`

			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

		});

		describe('when payload has a `prenom` field that exceeds 64 characters', () => {

			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload.prenom = 'aaaaaaaaaabbbbbbbbbbccccccccccddddddddddeeeeeeeeeeffffffffffggggg';

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// stubs

			itShouldNotCallCaptchaValidatorValidate();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallBcryptHashSync();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`

			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithErrorCode('Prénom');

			// `req.flash`

			itShouldCallReqFlashOnce();
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithErrorMessage('Prénom');

			// `res.redirect`

			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

		});

		describe('when payload has a `prenom` field that contains numbers', () => {

			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload.prenom = 'abcd123';

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// stubs

			itShouldNotCallCaptchaValidatorValidate();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallBcryptHashSync();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`

			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithErrorCode('Prénom (ne devrait contenir que des caractères alphanumériques)');

			// `req.flash`

			itShouldCallReqFlashOnce();
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithErrorMessage('Prénom (ne devrait contenir que des caractères alphanumériques)');

			// `res.redirect`

			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

		});

		describe('when payload has a `prenom` field that contains special characters', () => {

			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload.prenom = 'abcd!abcd';

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// stubs

			itShouldNotCallCaptchaValidatorValidate();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallBcryptHashSync();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`

			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithErrorCode('Prénom (ne devrait contenir que des caractères alphanumériques)');

			// `req.flash`

			itShouldCallReqFlashOnce();
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithErrorMessage('Prénom (ne devrait contenir que des caractères alphanumériques)');

			// `res.redirect`

			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

		});

		describe('when payload has a null `password` field', () => {

			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload.password = null;

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// stubs

			itShouldNotCallCaptchaValidatorValidate();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallBcryptHashSync();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`

			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithErrorCode('Mot de passe');

			// `req.flash`

			itShouldCallReqFlashOnce();
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithErrorMessage('Mot de passe');

			// `res.redirect`

			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

		});

		describe('when payload has an empty `password` field', () => {

			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload.password = '';

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// stubs

			itShouldNotCallCaptchaValidatorValidate();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallBcryptHashSync();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`

			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithErrorCode('Mot de passe');

			// `req.flash`

			itShouldCallReqFlashOnce();
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithErrorMessage('Mot de passe');

			// `res.redirect`

			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

		});

		describe('when payload has a `password` field with xss-like value', () => {

			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload.password = '<script>alert("hello")</script>';

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// stubs

			itShouldNotCallCaptchaValidatorValidate();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallBcryptHashSync();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`

			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithErrorCode('Mot de passe');

			// `req.flash`

			itShouldCallReqFlashOnce();
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithErrorMessage('Mot de passe');

			// `res.redirect`

			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

		});

		describe('when payload has a null `lieuPratique` field', () => {

			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload.lieuPratique = null;

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// stubs

			itShouldNotCallCaptchaValidatorValidate();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallBcryptHashSync();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`

			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithErrorCode('Lieu de pratique');

			// `req.flash`

			itShouldCallReqFlashOnce();
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithErrorMessage('Lieu de pratique');

			// `res.redirect`

			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

		});

		describe('when payload has an empty `lieuPratique` field', () => {

			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload.lieuPratique = '';

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// stubs

			itShouldNotCallCaptchaValidatorValidate();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallBcryptHashSync();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`

			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithErrorCode('Lieu de pratique');

			// `req.flash`

			itShouldCallReqFlashOnce();
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithErrorMessage('Lieu de pratique');

			// `res.redirect`

			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

		});

		describe('when payload has an incomplete `telephone` field', () => {

			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload.telephone = '(450) 123';

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// stubs

			itShouldNotCallCaptchaValidatorValidate();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallBcryptHashSync();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`

			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithErrorCode('téléphone');

			// `req.flash`

			itShouldCallReqFlashOnce();
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithErrorMessage('téléphone');

			// `res.redirect`

			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

		});

		describe('when payload has an `extension` field different of number', () => {

			before(() => {
				loggerHelper.reset();

				stubDependencies();

				payload.extension = 'not a number';

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// stubs

			itShouldNotCallCaptchaValidatorValidate();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallBcryptHashSync();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`

			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithErrorCode('nombre');

			// `req.flash`

			itShouldCallReqFlashOnce();
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithErrorMessage('nombre');

			// `res.redirect`

			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

		});

	});
	//endregion

	describe(`credentials validation - invalid password`, () => {
		describe('when the password is part of the most common password list', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				payload.password = COMMON_PASSWORD[0];

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// `res.redirect`
			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

			// `req.flash`
			itShouldCallReqFlashOnce();
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithLocalizedMessage('_AUTH_PASSWORD_TOO_COMMON_ERROR_MSG');

			// Stubs
			itShouldNotCallBcryptHashSync();
			itShouldCallCaptchaValidatorOnce();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`
			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithErrorCode(errorCodes.PasswordTooCommon);
			itShouldCallLoggerLogWithEmail();
		});
		describe('when the password contains a REOR keyword', () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				payload.password = "reorlogibec";

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// `res.redirect`
			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

			// `req.flash`
			itShouldCallReqFlashOnce();
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithLocalizedMessage('_AUTH_PASSWORD_CONTAINS_REOR_KEYWORD_ERROR_MSG');

			// Stubs
			itShouldNotCallBcryptHashSync();
			itShouldCallCaptchaValidatorOnce();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`
			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithErrorCode(errorCodes.PasswordContainsReorKeywords);
			itShouldCallLoggerLogWithEmail();
		});
		describe(`when the password contains the user's email prefix`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				payload.password = "someuserpassword";

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// `res.redirect`
			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

			// `req.flash`
			itShouldCallReqFlashOnce();
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithLocalizedMessage('_AUTH_PASSWORD_CONTAINS_EMAIL_PREFIX_ERROR_MSG');

			// Stubs
			itShouldNotCallBcryptHashSync();
			itShouldCallCaptchaValidatorOnce();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`
			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithErrorCode(errorCodes.PasswordContainsEmailPrefix);
			itShouldCallLoggerLogWithEmail();
		});
		describe(`when the password contains the user's email domain`, () => {
			before(() => {
				loggerHelper.reset();

				stubDependencies();
				payload.password = "orgministere";

				req = mockReq({ body: payload });
				res = mockRes(responseOptions);
				next = sinon.spy();

				sut(req, res, next);
			});

			after(restoreAllDependencies);

			// `res.redirect`
			itShouldCallResRedirectOnce();
			itShouldCallResRedirectWithLoginRegister();

			// `req.flash`
			itShouldCallReqFlashOnce();
			itShouldCallReqFlashWithErrorString();
			itShouldCallReqFlashWithLocalizedMessage('_AUTH_PASSWORD_CONTAINS_EMAIL_DOMAIN_ERROR_MSG');

			// Stubs
			itShouldNotCallBcryptHashSync();
			itShouldCallCaptchaValidatorOnce();
			itShouldNotCallPlaceManagerIsPlaceRegistrable();
			itShouldNotCallUserManagerAddUser();

			// `logger.log`
			itShouldCallLoggerLogOnce();
			itShouldCallLoggerLogWithWarnLevel();
			itShouldCallLoggerLogWithUserPrefixMsg();
			itShouldCallLoggerLogWithErrorCode(errorCodes.PasswordContainsEmailDomain);
			itShouldCallLoggerLogWithEmail();
		});
	});

	//region successfull request
	describe('on a successfull request', function () {
		var expectedUser, stubPlaceManager, stubUserManager, encryptPasswordSub, req, res, next, captchaValidatorStub;
		var lieuPratique = 'xx';
		//prepare user expected result
		var encryptPassword = 'encrypt_password';

		expectedUser = {
			email: 'someuser@org.com',
			lieuPratique: lieuPratique,
			nom: 'aLastName',
			prenom: 'aFirstName',
			password: encryptPassword,
			telephone: '(450) 123-4567',
			poste: '12345',
			cellulaire: 'aCellPhone',
			fax: 'aFaxNumber'
		};

		beforeEach('Stub and act', function () {
			// Arrange

			req = mockReq({
				body: {
					email: 'someuser@org.com',
					lieuPratique: lieuPratique,
					nom: 'aLastName',
					prenom: 'aFirstName',
					password: 'aloehdbtqz',
					telephone: '(450) 123-4567',
					poste: '12345',
					cellulaire: 'aCellPhone',
					fax: 'aFaxNumber'
				}
			});
			res = mockRes(responseOptions);
			next = sinon.spy();

			//Mock function in the SUT
			captchaValidatorStub = sinon.stub(captchaValidator, 'validate').callsFake((captchaResponse, callback) => callback(null, { success: true }));
			encryptPasswordSub = sinon.stub(bcrypt, 'hashSync').returns(encryptPassword);
			stubPlaceManager = sinon.stub(placeManager, 'isPlaceRegistrable').callsFake((lieuPratique, callback) => callback(null, true));
			stubUserManager = sinon.stub(userManager, 'addUser').callsFake((user, i18n, callback) => callback());

			sut(req, res, next);
		});

		afterEach('restore', function () {
			captchaValidatorStub.restore();
			stubPlaceManager.restore();
			stubUserManager.restore();
			encryptPasswordSub.restore();
		});

		it('redirects to the login page', function () {
			expect(res.redirect).to.have.been.calledWith('/loginRegister');
		});
		it('sets an appropriate flash error message', function () {
			expect(req.flash).to.have.been.calledWith(
				'info',
				sinon.match(/enregistrement.+validé.+administrateur.+brefs délais/)
			);
		});
		it('does call placeManager.isPlaceRegistrable once with lieuPratique', function () {
			expect(stubPlaceManager).to.have.been.calledOnceWith(lieuPratique);
		});
		it('does call userManager.addUser once with user', function () {
			expect(stubUserManager).to.have.been.calledOnce;
		});
		it('does call userManager.addUser using user data', function () {
			expect(stubUserManager.getCall(0).args[0]).to.deep.equal(expectedUser);
		});
	});

	//endregion

	function stubDependencies() {
		payload = {
			email: 'someuser@org.com',
			nom: 'nom',
			prenom: 'prenom',
			password: 'amekducq',
			telephone: '(450) 123-4567',
			poste: '12345',
			cellulaire: '450-987-6543',
			fax: '450-159-7531',
			lieuPratique: 'xx',
			isCaptchaValidation: 'true'
		};
		responseOptions = {
			locals: {
				reorInstance: 'NA'
			}
		}
		sinon.stub(captchaValidator, 'validate').callsFake((captchaResponse, callback) => callback(null, { success: true }));
		sinon.stub(placeManager, 'isPlaceRegistrable').callsFake((lieuPratique, callback) => callback(null, true));
		sinon.stub(bcrypt, 'hashSync').returns('encrypt_password');
		sinon.stub(userManager, 'addUser').callsFake((user, i18n, callback) => callback());
	}

	function restoreAllDependencies() {
		captchaValidator.validate.restore();
		placeManager.isPlaceRegistrable.restore();
		bcrypt.hashSync.restore();
		userManager.addUser.restore();
	}

	// Stubs function

	function itShouldCallCaptchaValidatorOnce() {
		it('should call `captchaValidator.validate` once', () => {
			expect(captchaValidator.validate).to.have.been.calledOnce;
		});
	}

	function itShouldNotCallCaptchaValidatorValidate() {
		it('should not call `captchaValidator.validate`', () => {
			expect(captchaValidator.validate).to.not.have.been.called;
		});
	}

	function itShouldCallPlaceManagerIsPlaceRegistrableOnce() {
		it('should call `placeManager.isPlaceRegistrable` once', () => {
			expect(placeManager.isPlaceRegistrable).to.have.been.calledOnce;
		});
	}

	function itShouldNotCallPlaceManagerIsPlaceRegistrable() {
		it('should not call `placeManager.isPlaceRegistrable`', () => {
			expect(placeManager.isPlaceRegistrable).to.not.have.been.called;
		});
	}

	function itShouldCallBcryptHashSyncOnce() {
		it('should call `bcrypt.hashSync` once', () => {
			expect(bcrypt.hashSync).to.have.been.calledOnce;
		});
	}

	function itShouldNotCallBcryptHashSync() {
		it('should not call `bcrypt.hashSync`', () => {
			expect(bcrypt.hashSync).to.not.have.been.called;
		});
	}

	function itShouldCallUserManagerAddUserOnce() {
		it('should call `userManager.addUser` once', () => {
			expect(userManager.addUser).to.have.been.calledOnce;
		});
	}

	function itShouldNotCallUserManagerAddUser() {
		it('should not call `userManager.addUser`', () => {
			expect(userManager.addUser).to.not.have.been.called;
		});
	}

	// `logger.log` assert functions

	function itShouldCallLoggerLogOnce() {
		it('should call `logger.log` once', () => {
			expect(logger.log).to.have.been.calledOnce;
		});
	}

	function itShouldCallLoggerLogWithWarnLevel() {
		it('should call `logger.log` with a `warn` level', () => {
			expect(logger.log).to.have.been.calledWith('warn', sinon.match.string);
		});
	}

	function itShouldCallLoggerLogWithErrorLevel() {
		it('should call `logger.log` with a `error` level', () => {
			expect(logger.log).to.have.been.calledWith('error', sinon.match.string);
		});
	}

	function itShouldCallLoggerLogWithUserPrefixMsg() {
		it('should call `logger.log` with a `User` prefix message', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[User]'));
		});
	}

	function itShouldCallLoggerLogWithErrorCode(errorCode) {
		it(`should call 'logger.log' with error code "${errorCode}"`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(errorCode));
		});
	}

	function itShouldCallLoggerLogWithEmail() {
		it(`should call 'logger.log' with email`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(payload.email));
		});
	}

	function itShouldCallLoggerLogWithLieuPratique() {
		it(`should call 'logger.log' with lieuPratique`, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(payload.lieuPratique));
		});
	}


	// `req.flash`

	function itShouldCallReqFlashOnce() {
		it('should call `req.flash` once', () => {
			expect(req.flash).to.have.been.calledOnce;
		});
	}

	function itShouldCallReqFlashWithInfoString() {
		it('should call `req.flash` with `info` in params', () => {
			expect(req.flash).to.have.been.calledWith('info');
		});
	}

	function itShouldCallReqFlashWithErrorString() {
		it('should call `req.flash` with `error` in params', () => {
			expect(req.flash).to.have.been.calledWith('error');
		});
	}

	function itShouldCallReqFlashWithErrorMessage(errorMsg) {
		it(`should call 'req.flash' with "${errorMsg}" in params`, () => {
			expect(req.flash).to.have.been.calledWith(sinon.match.string, sinon.match(errorMsg));
		});
	}

	function itShouldCallReqFlashWithLocalizedMessage(key) {
		it(`should call 'req.flash' with "${key}" localizedmessage`, () => {
			expect(req.flash).to.have.been.calledWith(sinon.match.string, sinon.match(req.i18n.__(key)));
		});
	}


	// `res.redirect`

	function itShouldCallResRedirectOnce() {
		it('should call `res.redirect` once', () => {
			expect(res.redirect).to.have.been.calledOnce;
		});
	}

	function itShouldCallResRedirectWithLoginRegister() {
		it('should call `res.redirect` with `/loginRegister`', () => {
			expect(res.redirect).to.have.been.calledWith('/loginRegister');
		});
	}
});
