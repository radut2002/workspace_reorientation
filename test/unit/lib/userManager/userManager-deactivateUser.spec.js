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

// System under test
require('../../../../lib/models/user');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
const emailUtils = require('../../../../lib/emailUtils');
const User = require('mongoose').model('User');
const roleTypes = require('../../../../lib/roles').roleTypes;
const sut = require('../../../../lib/userManager').deactivateUser;

describe('userManager.deactivateUser()', () => {

	let placeId, placeIds, foundUser, updatedUser, email, error, sendConfirmationEmail, lieuPratique, role, msg;
	let resultingError, resultingUser, resultingUpdatedUser;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is 5 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(5);
	});

	describe('when `User.findOne` raises an error', () => {
		before((done) => {
			stubDependencies();

			error = new Error('Some User.findOne low level error');
			User.findOne.callsFake((email, callback) => callback(error));

			sut(email, placeId, placeIds, i18n,
				(err, user, updateUser) => {
					resultingError = err;
					resultingUser = user;
					resultingUpdatedUser = updateUser;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itShouldHaveCalledFindOneOnce();
		itShouldNotHaveCalledFindOneAndUpdate();
		itShouldReturnAnError();
		itResultsInErrorMessage('Some User.findOne low level error');
	});

	describe('when `User.findOne` raises a noSuchUser error', () => {
		before((done) => {
			stubDependencies();

			User.findOne.callsFake((email, callback) => callback(null, null));

			sut(email, placeId, placeIds, i18n,
				(err, user, updateUser) => {
					resultingError = err;
					resultingUser = user;
					resultingUpdatedUser = updateUser;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itShouldHaveCalledFindOneOnce();
		itShouldNotHaveCalledFindOneAndUpdate();
		itShouldReturnAnError();
		itResultsInReorientationErrorCode(errorCodes.NoSuchUser);
		itResultsInErrorMessage('User account not found');
	});

	describe('when `User.findOne` raises a Forbidden error', () => {
		before((done) => {
			stubDependencies();
			//role change is not valid
			foundUser.lieuPratique = "999";

			User.findOne.callsFake((email, callback) => callback(null, foundUser));

			sut(email, placeId, placeIds, i18n,
				(err, user, updateUser) => {
					resultingError = err;
					resultingUser = user;
					resultingUpdatedUser = updateUser;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itShouldHaveCalledFindOneOnce();
		itShouldNotHaveCalledFindOneAndUpdate();
		itShouldReturnAnError();
		itResultsInReorientationErrorCode(errorCodes.Forbidden);
		itResultsInErrorMessage('does not have authority on requested user');
	});

	describe('when `User.findOneAndUpdate` raises an error', () => {
		before((done) => {
			stubDependencies();

			error = new Error('Some User.findOneAndUpdate low level error');
			User.findOneAndUpdate.callsFake((email, doc, options, callback) => callback(error));

			sut(email, placeId, placeIds, i18n,
				(err, user, updateUser) => {
					resultingError = err;
					resultingUser = user;
					resultingUpdatedUser = updateUser;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itShouldHaveCalledFindOneOnce();
		itShouldHaveCalledFindOneAndUpdateOnce();
		itShouldReturnAnError();
		itResultsInErrorMessage('Some User.findOneAndUpdate low level error');
	});

	describe('normally', () => {
		before((done) => {
			stubDependencies();

			sut(email, placeId, placeIds, i18n,
				(err, user, updateUser) => {
					resultingError = err;
					resultingUser = user;
					resultingUpdatedUser = updateUser;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itShouldHaveCalledFindOneOnce();
		itShouldHaveCalledFindOneAndUpdateOnce();
		itShouldHaveCalledFindOneAndUpdateOnceWithSetToProperValues();
		itShouldNotReturnAnError();
		itShouldReturnAResult();
	});

	describe('normally, when inactivating a multiLocationsUser item', () => {
		before((done) => {
			stubDependencies();
			placeId = '102';

			foundUser.multipleLocations = [
				{placeId: '101', status: true, role: roleTypes.INFTRIAGE},
				{placeId: '102', status: true, role: roleTypes.INFSEARCH}
			];

			updatedUser = JSON.parse(JSON.stringify(foundUser));
			updatedUser.multipleLocations[1].status = false;

			User.findOne
				.callsFake((email, callback) => callback(null, foundUser));
			User.findOneAndUpdate
				.callsFake((email, doc, options, callback) => callback(null, foundUser, updatedUser));

			sut(email, placeId, placeIds, i18n,
				(err, user, updateUser) => {
					resultingError = err;
					resultingUser = user;
					resultingUpdatedUser = updateUser;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itShouldHaveCalledFindOneOnce();
		itShouldHaveCalledFindOneAndUpdateWithMultipleLocationsConditions();
		itShouldHaveCalledFindOneAndUpdateWithMultipleLocationsSetToProperValues();
		itShouldNotReturnAnError();
		itShouldReturnAResult();
	});

	describe('normally, when inactivating a multiLocationsUser item matching last user connection', () => {
		before((done) => {
			stubDependencies();

			placeId = '102';
			foundUser.lieuPratique = '102';
			foundUser.role = roleTypes.INFSEARCH;
			foundUser.multipleLocations = [
				{placeId: '101', status: true, role: roleTypes.INFTRIAGE},
				{placeId: '102', status: true, role: roleTypes.INFSEARCH}
			];

			updatedUser = JSON.parse(JSON.stringify(foundUser));
			updatedUser.lieuPratique = foundUser.multipleLocations[0].placeId;
			updatedUser.role = foundUser.multipleLocations[0].role;
			updatedUser.multipleLocations[1].status = false;

			sut(email, placeId, placeIds, i18n,
				(err, user, updateUser) => {
					resultingError = err;
					resultingUser = user;
					resultingUpdatedUser = updateUser;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itShouldHaveCalledFindOneOnce();
		itShouldHaveCalledFindOneAndUpdateWithMultipleLocationsConditions();
		itShouldHaveCalledFindOneAndUpdateWithMultipleLocationsSetToProperValues();
		itShouldHaveCalledFindOneAndUpdateWithCurrentUserConnectionSetToProperValues();
		itShouldNotReturnAnError();
		itShouldReturnAResult();
	});

	describe('normally, when inactivating a multiLocationsUser should inactivate user', () => {
		before((done) => {
			stubDependencies();

			placeId = '102';
			foundUser.lieuPratique = '102';
			foundUser.role = roleTypes.INFSEARCH;
			foundUser.multipleLocations = [
				{placeId: '101', status: false, role: roleTypes.INFTRIAGE},
				{placeId: '102', status: true, role: roleTypes.INFSEARCH}
			];

			updatedUser = JSON.parse(JSON.stringify(foundUser));
			updatedUser.lieuPratique = foundUser.multipleLocations[0].placeId;
			updatedUser.role = foundUser.multipleLocations[0].role;
			updatedUser.multipleLocations[1].status = false;

			sut(email, placeId, placeIds, i18n,
				(err, user, updateUser) => {
					resultingError = err;
					resultingUser = user;
					resultingUpdatedUser = updateUser;
					done();
				}
			);
		});

		after(restoresAllStubs);

		itShouldHaveCalledFindOneOnce();
		itShouldHaveCalledFindOneAndUpdateWithMultipleLocationsConditions();
		itShouldHaveCalledFindOneAndUpdateWithMultipleLocationsSetToProperValues();
		itShouldHaveCalledFindOneAndUpdateOnceWithSetToProperValues();
		itShouldNotReturnAnError();
		itShouldReturnAResult();
	});

	function stubDependencies() {
		msg = 'success';
		placeId = '101';
		placeIds = ['101', '102', '103', '104'];
		lieuPratique = '101';
		email = 'someuser@org.com';
		sendConfirmationEmail = true;
		role= roleTypes.INFTRIAGE;
		foundUser = {
			email: email,
			deleted: false,
			activated: false,
			lieuPratique: lieuPratique,
			role: roleTypes.INFTRIAGE
		};
		updatedUser = JSON.parse(JSON.stringify(foundUser));

		sinon.stub(User, 'findOne')
			.callsFake((email, callback) => callback(null, foundUser));
		sinon.stub(User, 'findOneAndUpdate')
			.callsFake((email, doc, options, callback) => callback(null, foundUser, updatedUser));
	}

	function restoresAllStubs() {
		User.findOne.restore();
		User.findOneAndUpdate.restore();
	}

	function itShouldHaveCalledFindOneOnce() {
		it('should have called findOne once', () => {
			expect(User.findOne).to.have.been.calledOnce;
		});
	}

	function itShouldHaveCalledFindOneAndUpdateOnce() {
		it('should have called findOneAndUpdate once', () => {
			expect(User.findOneAndUpdate).to.have.been.calledOnce;
			expect(User.findOneAndUpdate.getCall(0).args[2])
				.which.has.property("new")
				.which.equals(true);
			expect(User.findOneAndUpdate).to.have.been.calledWithMatch(conditions =>
				conditions.email == email
			);
		});
	}

	function itShouldHaveCalledFindOneAndUpdateOnceWithSetToProperValues() {
		it(`should have call 'User.findOneAndUpdate' with $set property with arguments`, () => {
			expect(User.findOneAndUpdate.getCall(0).args[1]).to.have.property('$set')
				.which.has.property('activated')
				.which.equals(false);
		});
	}

	function itShouldHaveCalledFindOneAndUpdateWithMultipleLocationsConditions() {
		it('should have called findOneAndUpdate with multipleLocations conditions', () => {
			expect(User.findOneAndUpdate).to.have.been.calledOnce;
			expect(User.findOneAndUpdate.getCall(0).args[2])
				.which.has.property("new")
				.which.equals(true);
			expect(User.findOneAndUpdate).to.have.been.calledWithMatch(conditions =>
				conditions.email == email
			);
			expect(User.findOneAndUpdate).to.have.been.calledWithMatch(conditions =>
				conditions['multipleLocations.placeId'] == placeId
			);
		});
	}

	function itShouldHaveCalledFindOneAndUpdateWithMultipleLocationsSetToProperValues() {
		it(`should have call 'User.findOneAndUpdate' with $set property with arguments`, () => {
			expect(User.findOneAndUpdate.getCall(0).args[1]).to.have.property('$set')
				.which.has.property("multipleLocations.$.status")
				.which.equals(false);
		});
	}

	function itShouldHaveCalledFindOneAndUpdateWithCurrentUserConnectionSetToProperValues() {
		it(`should have call 'User.findOneAndUpdate' with $set property with arguments`, () => {
			expect(User.findOneAndUpdate.getCall(0).args[1]).to.have.property('$set')
				.which.has.property("lieuPratique")
				.which.equals(updatedUser.lieuPratique);
			expect(User.findOneAndUpdate.getCall(0).args[1]).to.have.property('$set')
				.which.has.property("role")
				.which.equals(updatedUser.role);
		});
	}


	function itShouldNotHaveCalledFindOneAndUpdate() {
		it('should not have called findOneAndUpdate once', () => {
			expect(User.findOneAndUpdate).to.not.have.been.called;
		});
	}

	function itShouldReturnAResult() {
		it('should return a result', () => {
			expect(resultingUser).to.not.be.null;
			expect(resultingUpdatedUser).to.not.be.null;
		});
	}

	function itShouldReturnAnError() {
		it('should return an error', () => {
			expect(resultingError).to.not.be.null;
		});
	}

	function itShouldNotReturnAnError() {
		it('does not result in an error', () => {
			expect(resultingError).not.to.exist;
		});
	}

	function itResultsInReorientationErrorCode(code) {
		it(`results in "${ code }" error code`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError).with.property('code', code);
		});
	}

	function itResultsInErrorMessage(message) {
		it(`results in error message containing "${ message }"`, () => {
			expect(resultingError).to.have.property('message').which.contains(message);
		});
	}
});