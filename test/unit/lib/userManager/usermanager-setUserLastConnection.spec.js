'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
chai.use(require('sinon-chai'));
chai.use(require('chai-things'));
const expect = chai.expect;

// System under test
require('../../../../lib/models/user');
const User = require('mongoose').model('User');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
const roleTypes = require('../../../../lib/roles').roleTypes;
const i18n = require('../../../translationHelper').i18n;
const sut = require('../../../../lib/userManager').setUserLastConnection;

describe('userManager.setUserLastConnection()', () => {
	it('is 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(4);
	});
	
	let placeId, emailUser, error, lieuPratique, role;
	let foundUser, savedUser, resultingUser, resultingError;

	describe('usually', () => {
		before((done) => {
			stubDependencies();

			sut(emailUser, placeId, i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			})			
		});

		after(restoresAllStubs);

		itShouldCallUserFindOneAndUpdateNormally();
		itShouldCallUserSaveNormally();
		itShouldResultWithUser();
		itShouldNotResultWithError();
	});

	describe(`when 'User.findOneAndUpdate' return an error`, () => {
		before((done) => {
			stubDependencies();

			error = new Error("some error");
			User.findOneAndUpdate.callsFake((match, updates, option, callback) => callback(error, null));

			sut(emailUser, placeId, i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			})			
		});

		after(restoresAllStubs);

		itShouldCallUserFindOneAndUpdateNormally();
		itShouldNotCallUserSave();
		itShouldNotResultWithUser();
		itShouldResultWithError();
	});

	describe(`when 'User.save' return an error`, () => {
		before((done) => {
			stubDependencies();

			error = new Error("some error");
			User.prototype.save.callsFake((callback) => callback(error, null));

			sut(emailUser, placeId, i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			})			
		});

		after(restoresAllStubs);

		itShouldCallUserFindOneAndUpdateNormally();
		itShouldCallUserSaveNormally();
		itShouldNotResultWithUser();
		itShouldResultWithError();
	});

	describe(`when 'User.findOneAndUpdate' returns a null user`, () => {
		before((done) => {
			stubDependencies();

			User.findOneAndUpdate.callsFake((match, updates, option, callback) => callback(null, null));

			sut(emailUser, placeId, i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			})			
		});

		after(restoresAllStubs);

		itShouldCallUserFindOneAndUpdateNormally();
		itShouldNotCallUserSave();
		itShouldNotResultWithUser();
		itShouldResultWithReorError(errorCodes.NoSuchUser);
	});

	describe(`when 'User.findOneAndUpdate' returns a user with no matching placeId`, () => {
		before((done) => {
			stubDependencies();

			foundUser.multipleLocations[0].placeId = 'a';
			User.findOneAndUpdate.callsFake((match, updates, option, callback) => callback(null, foundUser));

			sut(emailUser, placeId, i18n, (err, user) => {
				resultingError = err;
				resultingUser = user;
				done();
			})			
		});

		after(restoresAllStubs);

		itShouldCallUserFindOneAndUpdateNormally();
		itShouldNotCallUserSave();
		itShouldNotResultWithUser();
		itShouldResultWithReorError(errorCodes.NoSuchPlace);
	});


    function stubDependencies() {
		placeId = '01';
		lieuPratique = '05';
		emailUser = 'someuser@org.com';
		role= roleTypes.GESTIONNAIREETABLISSEMENT;

		foundUser = new User({
			email: emailUser,
			deleted: false,
			activated: false,
			lieuPratique: lieuPratique,
			role: roleTypes.GESTIONNAIREINSTALLATION,
			multipleLocations: [
				{
					placeId: "01",
					role: "gestInstallation",					
				}
			]
		});

		savedUser = new User({
			email: emailUser,
			deleted: false,
			activated: false,
			lieuPratique: placeId,
			role: roleTypes.GESTIONNAIREINSTALLATION,
			multipleLocations: [
				{
					placeId: "01",
					role: "gestInstallation",					
				}
			]
		});

		sinon.stub(User, 'findOneAndUpdate').callsFake((match, updates, option, callback) => callback(null, foundUser));
		sinon.stub(User.prototype, 'save').callsFake((callback) => callback(null, savedUser));
	}

	function restoresAllStubs() {
		User.findOneAndUpdate.restore();
		User.prototype.save.restore();
	}


	// `User.findOneAndUpdate`

	function itShouldCallUserFindOneAndUpdateNormally() {
		it('should have called findOneAndUpdate once', () => {
			expect(User.findOneAndUpdate).to.have.been.calledOnce;
		});
		it(`should call 'User.findOneAndUpdate' with 4 argument`, () => {
			expect(User.findOneAndUpdate.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'User.findOneAndUpdate' with type matched argument`, () => {
			expect(User.findOneAndUpdate.getCall(0)).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
	}


	// `User.prototype.save`

	function itShouldCallUserSaveNormally() {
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

	function itShouldNotCallUserSave(){
		it(`should not call 'User.save'`, () => {
			expect(User.prototype.save).to.have.not.been.called;
		});
	}


	// `resultingUser`

	function itShouldResultWithUser(){
		it(`should result with user`, () => {
			expect(resultingUser).to.exist;
		});

		it(`should result with changed lieupratique and role for user`, () => {
			expect(resultingUser.lieuPratique).to.equal("01");
			expect(resultingUser.role).to.equal("gestInstallation");
		});
	}

	function itShouldNotResultWithUser(){
		it(`should not result with user`, () => {
			expect(resultingUser).to.be.null;
		});
	}


	// `resultingError`

	function itShouldResultWithReorError(errorCode, message) {
		it(`should result with error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with error of type Reorientation`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError)
		});
		it(`should result with error code '${errorCode}'`, () => {
			expect(resultingError.code).to.deep.equal(errorCode);
		});
	}

	function itShouldResultWithError(){
		it(`should result with error`, () => {
			expect(resultingError).to.exist;
		});
	}

	function itShouldNotResultWithError(){
		it(`should not result with error`, () => {
			expect(resultingError).to.be.null;
		});
	}
});
