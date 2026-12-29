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
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
const User = require('mongoose').model('User');

// System under test
const sut = require('../../../../lib/userManager').deleteUser;

describe('userManager.deleteUser()', () => {
	let placeIds, deletedUser, updatedUser, emailUserToDelete, error;
	let resultingError, resultingUser, resultingUpdatedUser;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is 4 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(4);
	});

	describe(`when 'User.findOne' raises an error`, () => {
		before((done) => {
			stubDependencies();

			error = new Error('Some User.findOne low level error');
			User.findOne.callsFake((email, callback) => callback(error, null));

			sut(
				emailUserToDelete,
				placeIds,
				i18n,
				(err, result, resultUpdatedUser) => {
					resultingError = err;
					resultingUser = result;
					resultingUpdatedUser = resultUpdatedUser;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `User.findOne`
		itShouldCallUserFindOneNormally();

		// `User.findOneAndUpdate`
		itShouldNotCallUserFindOneAndUpdate();

		// `resultingUser`
		itShouldNotResultWithUser();

		// `resultingError`
		itShouldResultWithError('Some User.findOne low level error');
	});

	describe(`when 'User.findOne' does not find a user`, () => {
		before((done) => {
			stubDependencies();

			User.findOne.callsFake((email, callback) => callback(null, null));

			sut(
				emailUserToDelete,
				placeIds,
				i18n,
				(err, result, resultUpdatedUser) => {
					resultingError = err;
					resultingUser = result;
					resultingUpdatedUser = resultUpdatedUser;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `User.findOne`
		itShouldCallUserFindOneNormally();
		
		// `User.findOneAndUpdate`
		itShouldNotCallUserFindOneAndUpdate();

		// `resultingUser`
		itShouldNotResultWithUser();
		
		// `resultingError`
		itShouldResultWithReorError(errorCodes.NoSuchUser, 'could not be found.', 404);
	});

	describe(`when 'User.findOne' does find a user but is already deleted`, () => {
		before((done) => {
			stubDependencies();

			deletedUser.deleted = true;
			User.findOne.callsFake((email, callback) => callback(null, deletedUser));

			sut(
				emailUserToDelete,
				placeIds,
				i18n,
				(err, result, resultUpdatedUser) => {
					resultingError = err;
					resultingUser = result;
					resultingUpdatedUser = resultUpdatedUser;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `User.findOne`
		itShouldCallUserFindOneNormally();
		
		// `User.findOneAndUpdate`
		itShouldNotCallUserFindOneAndUpdate();
		
		// `resultingUser`
		itShouldNotResultWithUser();
		
		// `resultingError`
		itShouldResultWithReorError(errorCodes.Gone, 'is already deleted.', 410);
	});

	describe(`when 'User.findOne' does find a user not yet deleted, but lieuPratique is not in placeIds`, () => {
		before((done) => {
			stubDependencies();

			deletedUser.lieuPratique = '999';
			User.findOne.callsFake((email, callback) => callback(null, deletedUser));

			sut(
				emailUserToDelete,
				placeIds,
				i18n,
				(err, result, resultUpdatedUser) => {
					resultingError = err;
					resultingUser = result;
					resultingUpdatedUser = resultUpdatedUser;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `User.findOne`
		itShouldCallUserFindOneNormally();
		
		// `User.findOneAndUpdate`
		itShouldNotCallUserFindOneAndUpdate();
		
		// `resultingUser`
		itShouldNotResultWithUser();
		
		// `resultingError`
		itShouldResultWithReorError(errorCodes.Forbidden, 'does not have authority on requested user', 403);
	});

	describe(`when 'User.findOne' return a user that has more than one active place`, () => {
		before((done) => {
			stubDependencies();

			deletedUser.multipleLocations = [{ placeId: '101', status: true }, { placeId: '102', status: true }];
			User.findOne.callsFake((email, callback) => callback(null, deletedUser));
			updatedUser.multipleLocations = [{ placeId: '101', status: true }, { placeId: '102', status: true }];
			User.findOneAndUpdate.callsFake((email, doc, options, callback) => callback(null, updatedUser));

			sut(
				emailUserToDelete,
				placeIds,
				i18n,
				(err, result, resultUpdatedUser) => {
					resultingError = err;
					resultingUser = result;
					resultingUpdatedUser = resultUpdatedUser;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `User.findOne`
		itShouldCallUserFindOneNormally();
		
		// `User.findOneAndUpdate`
		itShouldNotCallUserFindOneAndUpdate();
		
		// `resultingUser`
		itShouldNotResultWithUser();
		
		// `resultingError`
		itShouldResultWithReorError(errorCodes.TooManyActivePlaces, 'is active in more than one place.', 403);
	});

	describe(`when 'User.findOneAndUpdate' raises an error`, () => {
		before((done) => {
			stubDependencies();

			error = new Error('Some User.findOneAndUpdate low level error');
			User.findOneAndUpdate.callsFake((email, doc, options, callback) => callback(error, null));

			sut(
				emailUserToDelete,
				placeIds,
				i18n,
				(err, result, resultUpdatedUser) => {
					resultingError = err;
					resultingUser = result;
					resultingUpdatedUser = resultUpdatedUser;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `User.findOne`
		itShouldCallUserFindOneNormally();
		
		// `User.findOneAndUpdate`
		itShouldCallUserFindOneAndUpdateNormally();
		
		// `resultingUser`
		itShouldNotResultWithUser();
		
		// `resultingError`
		itShouldResultWithError('Some User.findOneAndUpdate low level error');
	});

	describe(`usually`, () => {
		describe(`without 'multipleLocations'`, () => {
			before((done) => {
				stubDependencies();
	
				User.findOne.callsFake((email, callback) => callback(null, deletedUser));
				User.findOneAndUpdate.callsFake((email, doc, options, callback) => callback(null, updatedUser));
	
				sut(
					emailUserToDelete,
					placeIds,
					i18n,
					(err, result, resultUpdatedUser) => {
						resultingError = err;
						resultingUser = result;
						resultingUpdatedUser = resultUpdatedUser;
						done();
					}
				);
			});
	
			after(restoresAllStubs);
	
			// `User.findOne`
			itShouldCallUserFindOneNormally();
			
			// `User.findOneAndUpdate`
			itShouldCallUserFindOneAndUpdateNormally();
			
			// `resultingUser`
			itShouldResultWithUser(
				['email', 'deleted', 'activated', 'lieuPratique'],
				false,
				true
			);
			
			// `resultingError`
			itShouldNotResultWithError();
		});
		describe(`with empty 'multipleLocations'`, () => {
			before((done) => {
				stubDependencies();

				deletedUser.multipleLocations = [];
				User.findOne.callsFake((email, callback) => callback(null, deletedUser));
				updatedUser.multipleLocations = [];
				User.findOneAndUpdate.callsFake((email, doc, options, callback) => callback(null, updatedUser));
	
				sut(
					emailUserToDelete,
					placeIds,
					i18n,
					(err, result, resultUpdatedUser) => {
						resultingError = err;
						resultingUser = result;
						resultingUpdatedUser = resultUpdatedUser;
						done();
					}
				);
			});
	
			after(restoresAllStubs);
	
			// `User.findOne`
			itShouldCallUserFindOneNormally();
			
			// `User.findOneAndUpdate`
			itShouldCallUserFindOneAndUpdateNormally();
			
			// `resultingUser`
			itShouldResultWithUser(
				['email', 'deleted', 'activated', 'lieuPratique', 'multipleLocations'],
				false,
				true
			);
			
			// `resultingError`
			itShouldNotResultWithError();
		});
		describe(`with 'multipleLocations' having one place`, () => {
			before((done) => {
				stubDependencies();

				deletedUser.multipleLocations = [{ placeId: '101', status: true }];
				User.findOne.callsFake((email, callback) => callback(null, deletedUser));
				updatedUser.multipleLocations = [{ placeId: '101', status: true }];
				User.findOneAndUpdate.callsFake((email, doc, options, callback) => callback(null, updatedUser));
	
				sut(
					emailUserToDelete,
					placeIds,
					i18n,
					(err, result, resultUpdatedUser) => {
						resultingError = err;
						resultingUser = result;
						resultingUpdatedUser = resultUpdatedUser;
						done();
					}
				);
			});
	
			after(restoresAllStubs);
	
			// `User.findOne`
			itShouldCallUserFindOneNormally();
			
			// `User.findOneAndUpdate`
			itShouldCallUserFindOneAndUpdateNormally();
			
			// `resultingUser`
			itShouldResultWithUser(
				['email', 'deleted', 'activated', 'lieuPratique', 'multipleLocations'],
				false,
				true
			);
			
			// `resultingError`
			itShouldNotResultWithError();
		});
		describe(`with 'multipleLocations' having multiple places`, () => {
			before((done) => {
				stubDependencies();

				deletedUser.multipleLocations = [{ placeId: '101', status: true }, { placeId: '102', status: false }];
				User.findOne.callsFake((email, callback) => callback(null, deletedUser));
				updatedUser.multipleLocations = [{ placeId: '101', status: true }, { placeId: '102', status: false }];
				User.findOneAndUpdate.callsFake((email, doc, options, callback) => callback(null, updatedUser));
	
				sut(
					emailUserToDelete,
					placeIds,
					i18n,
					(err, result, resultUpdatedUser) => {
						resultingError = err;
						resultingUser = result;
						resultingUpdatedUser = resultUpdatedUser;
						done();
					}
				);
			});
	
			after(restoresAllStubs);
	
			// `User.findOne`
			itShouldCallUserFindOneNormally();
			
			// `User.findOneAndUpdate`
			itShouldCallUserFindOneAndUpdateNormally();
			
			// `resultingUser`
			itShouldResultWithUser(
				['email', 'deleted', 'activated', 'lieuPratique', 'multipleLocations'],
				false,
				true
			);
			
			// `resultingError`
			itShouldNotResultWithError();
		});
	});

	function stubDependencies() {
		placeIds = ['101', '102', '103', '104'];
		emailUserToDelete = 'someuser@org.com';
		deletedUser = {
			email: emailUserToDelete,
			deleted: false,
			activated: true,
			lieuPratique: '101'
		};
		updatedUser = {
			email: emailUserToDelete,
			deleted: true,
			activated: false,
			lieuPratique: '101'
		};

		sinon.stub(User, 'findOne').callsFake((email, callback) => callback(null, deletedUser));
		sinon.stub(User, 'findOneAndUpdate').callsFake((email, doc, options, callback) => callback(null, updatedUser));
	}

	function restoresAllStubs() {
		User.findOne.restore();
		User.findOneAndUpdate.restore();
	}

	
	// `User.findOne`

	function itShouldCallUserFindOneNormally() {
		it(`should call 'User.findOne' once`, () => {
			expect(User.findOne).to.have.been.calledOnce;
		});
		it(`should call 'User.findOne' with 2 arguments`, () => {
			expect(User.findOne.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'User.findOne' with matching type arguments`, () => {
			expect(User.findOne).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'User.findOne' with email as first argument`, () => {
			expect(User.findOne.getCall(0).args[0])
				.to.have.property('email')
				.which.deep.equals(emailUserToDelete);
		});
	}


	// `User.findOneAndUpdate`

	function itShouldCallUserFindOneAndUpdateNormally() {
		it(`should call 'User.findOneAndUpdate' once`, () => {
			expect(User.findOneAndUpdate).to.have.been.calledOnce;
		});
		it(`should call 'User.findOneAndUpdate' with 4 arguments`, () => {
			expect(User.findOneAndUpdate.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'User.findOneAndUpdate' with matching type arguments`, () => {
			expect(User.findOneAndUpdate).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'User.findOneAndUpdate' with the email as first argument`, () => {
			expect(User.findOneAndUpdate.getCall(0).args[0])
				.to.have.property('email')
				.which.deep.equals(emailUserToDelete);
		});
	}

	function itShouldNotCallUserFindOneAndUpdate() {
		it(`should not call 'User.findOneAndUpdate'`, () => {
			expect(User.findOneAndUpdate).to.not.have.been.called;
		});
	}


	// `resultingError`

	function itShouldResultWithError(message) {
		it('should return an error', () => {
			expect(resultingError).to.exist;
		});
		it(`should result with error message containing "${ message }"`, () => {
			expect(resultingError).to.have.property('message').which.contains(message);
		});
	}

	function itShouldResultWithReorError(code, message, status) {
		it('should return an error', () => {
			expect(resultingError).to.exist;
		});
		it(`should return an error of type ReorientationError`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError);
		});
		it(`should result with "${code}" error code`, () => {
			expect(resultingError).with.property('code', code);
		});
		it(`should result with error message containing "${message}"`, () => {
			expect(resultingError).to.have.property('message').which.contains(message);
		});
		it(`should result with error status "${status}"`, () => {
			expect(resultingError).to.have.property('status').which.equals(status);
		});
	}

	function itShouldNotResultWithError() {
		it('does not result in an error', () => {
			expect(resultingError).not.to.exist;
		});
	}


	// `resultingUser`

	function itShouldNotResultWithUser() {
		it(`should not result with a user`, () => {
			expect(resultingUpdatedUser).to.not.exist;
		});
	}

	function itShouldResultWithUser(properties, isActivated, isDeleted) {
		it('should return a result', () => {
			expect(resultingUpdatedUser).to.exist
		});
		properties.forEach((prop) => {
			it(`should return '${ prop }' property in the response`, () => {
				expect(resultingUpdatedUser).to.have.property(prop);
			});
		});
		it(`should return 'activated' set to ${isActivated}`, () => {
			expect(resultingUpdatedUser.activated).to.equal(isActivated);
		});
		it(`should return 'deleted' set to ${isDeleted}`, () => {
			expect(resultingUpdatedUser.deleted).to.equal(isDeleted);
		});
	}
});
