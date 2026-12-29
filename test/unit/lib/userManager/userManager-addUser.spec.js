'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
chai.use(require('sinon-chai'));
chai.use(require('chai-things'));
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const i18n = require('../../../translationHelper').i18n;

// Libraries
require('../../../../lib/models/user');
const mongoose = require('mongoose');
const placeTypes = require('../../../../lib/placeTypes');
const emailUtils = require('../../../../lib/emailUtils');
const User = mongoose.model('User');
const placeManager = require('../../../../lib/placeManager');
const roleTypes = require('../../../../lib/roles').roleTypes;

// System under test
const sut = require('../../../../lib/userManager').addUser;

describe('userManager.addUser()', () => {
	let placeId, rootPlaceId, userPlace, rootPlace, msg;
	let userEmail, newUser, createdUser, error, resultingError, resultingUser;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	describe(`when 'placeManager.getRootPlaceId' raises an error`, () => {
		before((done) => {
			stubDependencies();

			error = new Error('Some `placeManager.getRootPlaceId` low level error');
			placeManager.getRootPlaceId.callsFake((userLieuPratique, callback) => callback(error, null));

			sut(
				newUser,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingUser = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getPlaceById`
		itShouldNotCallPlaceManagerGetPlaceById();

		// `User.prototype.save`
		itShouldNotCallUserSave();

		// `emailUtils.sendEmail`
		itShouldNotCallEmailUtilsSendEmail();

		// `resultingError`
		itShouldReturnAnError('Some `placeManager.getRootPlaceId` low level error');
	});

	describe(`when 'Place.getPlaceById' first call raises an error`, () => {
		before((done) => {
			stubDependencies();

			error = new Error('Some `Place.getPlaceById` low level error');
			placeManager.getPlaceById.onCall(0).callsFake((rootPlaceId, select, i18n, callback) => callback(error, null));

			sut(
				newUser,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingUser = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdOnceNormally();

		// `User.prototype.save`
		itShouldNotCallUserSave();

		// `emailUtils.sendEmail`
		itShouldNotCallEmailUtilsSendEmail()

		// `resultingError`
		itShouldReturnAnError('Some `Place.getPlaceById` low level error');
	});

	describe(`when 'Place.getPlaceById' second call raises an error`, () => {
		before((done) => {
			stubDependencies();

			error = new Error('Some `Place.getPlaceById` low level error');
			placeManager.getPlaceById.onCall(1).callsFake((rootPlaceId, select, i18n, callback) => callback(error, null));

			sut(
				newUser,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingUser = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdTwiceNormally();

		// `User.prototype.save`
		itShouldNotCallUserSave();

		// `emailUtils.sendEmail`
		itShouldNotCallEmailUtilsSendEmail()

		// `resultingError`
		itShouldReturnAnError('Some `Place.getPlaceById` low level error');
	});

	describe(`when 'User.save' raises a duplicate key error`, () => {
		before((done) => {
			stubDependencies();

			error = new Error(`Cannot create user with email '${ userEmail }' It is already used.`);
			error.code = 11000;
			User.prototype.save.callsFake((callback) => callback(error, null));

			sut(
				newUser,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingUser = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdTwiceNormally();

		// `User.prototype.save`
		itShouldCallUserSave();

		// `emailUtils.sendEmail`
		itShouldNotCallEmailUtilsSendEmail()

		// `resultingError`
		itShouldReturnAnError("Cannot create user with email someemail@someorganization.com. It is already used.");
	});

	describe(`when 'User.save' raises a db error`, () => {
		before((done) => {
			stubDependencies();

			error = new Error("Some db error");
			User.prototype.save.callsFake((callback) => callback(error, null));

			sut(
				newUser,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingUser = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdTwiceNormally();

		// `User.prototype.save`
		itShouldCallUserSave();

		// `emailUtils.sendEmail`
		itShouldNotCallEmailUtilsSendEmail();

		// `resultingError`
		itShouldReturnAnError('Database error: Some db error');
	});

	describe(`when 'User.save' raises a db error`, () => {
		before((done) => {
			stubDependencies();

			placeManager.getPlaceById.onCall(0).callsFake((rootPlaceId, select, i18n, callback) => callback(null, rootPlace));
			placeManager.getPlaceById.onCall(1).callsFake((rootPlaceId, select, i18n, callback) => callback(null, userPlace));

			error = new Error("Some db error");
			User.prototype.save.callsFake((callback) => callback(error, null));

			sut(
				newUser,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingUser = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdTwiceNormally();

		// `User.prototype.save`
		itShouldCallUserSave();

		// `emailUtils.sendEmail`
		itShouldNotCallEmailUtilsSendEmail();

		// `resultingError`
		itShouldReturnAnError('Database error: Some db error');
	});

	describe(`when 'emailUtils.sendEmail' raises an error`, () => {
		before((done) => {
			stubDependencies();

			placeManager.getPlaceById.onCall(0).callsFake((rootPlaceId, select, i18n, callback) => callback(null, rootPlace));
			placeManager.getPlaceById.onCall(1).callsFake((rootPlaceId, select, i18n, callback) => callback(null, userPlace));

			error = new Error("Some emailUtils.sendEmail error");
			emailUtils.sendEmail.callsFake((user, template, locales, callback) => callback(error, null));

			sut(
				newUser,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingUser = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdTwiceNormally();

		// `User.prototype.save`
		itShouldCallUserSave();

		// `emailUtils.sendEmail`
		itShouldCallEmailUtilsSendEmailNormally();

		// `resultingError`
		itShouldReturnAnError('Some emailUtils.sendEmail error');
	});

	describe(`usually, when 'clinic.locale' is define`, () => {
		before(done => {
			stubDependencies();
			placeManager.getPlaceById.onCall(1).callsFake((userPlaceId, select, i18n, callback) => callback(null, userPlace));

			sut(
				newUser,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingUser = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdTwiceNormally();

		// `User.prototype.save`
		itShouldCallUserSave();
		itShouldSetTheProperLocale('en');

		// `emailUtils.sendEmail`
		itShouldCallEmailUtilsSendEmailNormally();

		// `resultingError`
		itShouldNotResultWithAnError();
	});

	describe(`usually, when 'clinic.locale' is not define`, () => {
		before(done => {
			stubDependencies();

			delete userPlace.locale;
			placeManager.getPlaceById.onCall(1).callsFake((userPlaceId, select, i18n, callback) => callback(null, userPlace));

			sut(
				newUser,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingUser = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();
		
		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdTwiceNormally();
		
		// `User.prototype.save`
		itShouldCallUserSave();
		itShouldSetTheProperLocale('fr');
		
		// `emailUtils.sendEmail`
		itShouldCallEmailUtilsSendEmailNormally();
		
		// `resultingError`
		itShouldNotResultWithAnError();
	});

	describe(`usually, when root place has 'sendEmail' set to false`, () => {
		before(done => {
			stubDependencies();

			rootPlace.sendEmail = false;

			placeManager.getPlaceById.callsFake((placeId, select, i18n, callback) => callback(null, rootPlace));

			sut(
				newUser,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingUser = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdTwiceNormally();

		// `User.prototype.save`
		itShouldCallUserSave();
		itShouldSetTheProperLocale('fr');

		// `emailUtils.sendEmail`
		itShouldNotCallEmailUtilsSendEmail();

		// `resultingError`
		itShouldNotResultWithAnError();
	});

	describe(`usually, when the created user has no 'locale'`, () => {
		before(done => {
			stubDependencies();

			delete createdUser.locale;
			User.prototype.save.callsFake((callback) => callback(null, createdUser));

			sut(
				newUser,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingUser = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `placeManager.getRootPlaceId`
		itShouldCallPlaceManagerGetRootPlaceIdNormally();

		// `placeManager.getPlaceById`
		itShouldCallPlaceManagerGetPlaceByIdTwiceNormally();

		// `User.prototype.save`
		itShouldCallUserSave();
		itShouldSetTheProperLocale('fr');

		// `emailUtils.sendEmail`
		itShouldCallEmailUtilsSendEmailNormally();

		// `resultingError`
		itShouldNotResultWithAnError();
	});

	function stubDependencies() {
		placeId = 'xx';
		rootPlaceId = 'yy';
		userEmail = "someemail@someorganization.com";
		userPlace = {
			placeId: placeId,
			locale: 'en',
			placeType: placeTypes.clinic
		};
		rootPlace = {
			placeId: rootPlaceId,
			sendEmail: true,
			locale: 'fr'
		};
		newUser = {
			email: userEmail,
			nom: "some last name",
			prenom: "some first name",
			password: "some password",
			telephone: "some phone",
			lieuPratique: placeId
		};
		createdUser = {
			email: newUser.email,
			nom: newUser.nom,
			prenom: newUser.prenom,
			password: newUser.password,
			telephone: newUser.telephone,
			activated: false,
			lieuPratique: newUser.lieuPratique,
			locale: "fr",
			role: roleTypes.UNSET,
			dateRegistered: new Date()
		};
		msg = 'success';

		sinon.stub(placeManager, 'getRootPlaceId')
			.callsFake((placeId, callback) => callback(null, rootPlaceId));
		sinon.stub(placeManager, 'getPlaceById')
			.callsFake((placeId, select, i18n, callback) => callback(null, rootPlace));
		sinon.stub(User.prototype, 'save')
			.callsFake((callback) => callback(null, createdUser));
		sinon.stub(emailUtils,'sendEmail')
			.callsFake((user, template, locales, callback) => callback(null, msg));
	}

	function restoresAllStubs() {
		placeManager.getRootPlaceId.restore();
		placeManager.getPlaceById.restore();
		User.prototype.save.restore();
		emailUtils.sendEmail.restore();
	}


	// `placeManager.getRootPlaceId`

	function itShouldCallPlaceManagerGetRootPlaceIdNormally() {
		it('should have called `placeManager.getRootPlaceId` once', () => {
			expect(placeManager.getRootPlaceId).to.have.been.calledOnce;
		});
		it('should have called `placeManager.getRootPlaceId` with 2 arguments', () => {
			expect(placeManager.getRootPlaceId.getCall(0).args).to.have.lengthOf(2);
		});
		it('should have called `placeManager.getRootPlaceId` with type matched arguments', () => {
			expect(placeManager.getRootPlaceId).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.func
			);
		});
	}


	// `placeManager.getPlaceById`

	function itShouldCallPlaceManagerGetPlaceByIdOnceNormally() {
		it('should have called `placeManager.getPlaceById` once', () => {
			expect(placeManager.getPlaceById).to.have.been.calledOnce;
		});
		it('should have called `placeManager.getPlaceById` with 4 arguments on first call', () => {
			expect(placeManager.getPlaceById.getCall(0).args).to.have.lengthOf(4);
		});
		it('should have called `placeManager.getPlaceById` with type matched arguments on first call', () => {
			expect(placeManager.getPlaceById.getCall(0)).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
	}

	function itShouldCallPlaceManagerGetPlaceByIdTwiceNormally() {
		it('should have called `placeManager.getPlaceById` twice', () => {
			expect(placeManager.getPlaceById).to.have.been.calledTwice;
		});
		it('should have called `placeManager.getPlaceById` with 4 arguments on first call', () => {
			expect(placeManager.getPlaceById.getCall(0).args).to.have.lengthOf(4);
		});
		it('should have called `placeManager.getPlaceById` with type matched arguments on first call', () => {
			expect(placeManager.getPlaceById.getCall(0)).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
		it('should have called `placeManager.getPlaceById` with 4 arguments on second call', () => {
			expect(placeManager.getPlaceById.getCall(1).args).to.have.lengthOf(4);
		});
		it('should have called `placeManager.getPlaceById` with type matched arguments on second call', () => {
			expect(placeManager.getPlaceById.getCall(1)).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
	}

	function itShouldNotCallPlaceManagerGetPlaceById() {
		it('should not have called `placeManager.getPlaceById`', () => {
			expect(placeManager.getPlaceById).to.not.have.been.called;
		});
	}


	// `User.prototype.save`

	function itShouldCallUserSave() {
		it(`should call 'User.save' once`, () => {
			expect(User.prototype.save).to.have.been.calledOnce;
		});
		it(`should call 'User.save' with 1 argument`, () => {
			expect(User.prototype.save.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'User.save' with type matched argument`, () => {
			expect(User.prototype.save.getCall(0)).to.have.been.calledWith(
				sinon.match.func
			);
		});
	}

	function itShouldSetTheProperLocale(expectedLocale) {
		it(`should call 'User.save' with the good locale value`, () => {
			expect(User.prototype.save.getCall(0).thisValue.locale).to.deep.equal(expectedLocale);
		});
	}

	function itShouldNotCallUserSave() {
		it(`should not call 'User.save'`, () => {
			expect(User.prototype.save).to.have.not.been.called;
		});
	}


	// `emailUtils.sendEmail`

	function itShouldCallEmailUtilsSendEmailNormally() {
		it('should have call `emailUtils.sendEmail` once', () => {
			expect(emailUtils.sendEmail).to.have.been.calledOnce;
		});
		it('should have call `emailUtils.sendEmail` with 4 arguments', () => {
			expect(emailUtils.sendEmail.getCall(0).args).to.have.lengthOf(4);
		});
		it('should have call `emailUtils.sendEmail` with type matched arguments', () => {
			expect(emailUtils.sendEmail.getCall(0)).to.have.have.been.calledWith(
				sinon.match.object,
				sinon.match.string,
				sinon.match.object,
				sinon.match.func
			);
		});
	}

	function itShouldNotCallEmailUtilsSendEmail() {
		it('should not call `emailUtils.sendEmail`', () => {
			expect(emailUtils.sendEmail).not.to.have.been.called;
		});
	}


	// `resultingError`

	function itShouldReturnAnError(message) {
		it('should return an error', () => {
			expect(resultingError).to.exist
		});
		it(`should result with an error message containing "${message}"`, () => {
			expect(resultingError).to.have.property('message').which.contains(message);
		});
	}

	function itResultsInErrorMessage(message) {
		it(`should result with an error message containing "${ message }"`, () => {
			expect(resultingError).to.have.property('message').which.contains(message);
		});
	}

	function itShouldNotResultWithAnError() {
		it('should not result with an error', () => {
			expect(resultingError).to.not.exist;
		});
	}
});
