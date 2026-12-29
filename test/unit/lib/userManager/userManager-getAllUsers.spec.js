'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
chai.use(require('chai-things'));

// Testing helpers
const loggerHelper = require('../../../loggerHelper');

// Librairies
require('../../../../lib/models/user');
const roleTypes = require('../../../../lib/roles').roleTypes;
const placeManager = require('../../../../lib/placeManager');
const User = require('mongoose').model('User');

// System under test
const sut = require('../../../../lib/userManager').getAllUsers;

describe('userManager.getAllUsers()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a function of 3 params', () => {
		expect(sut).to.be.a('Function').which.has.lengthOf(3);
	});

	let error, currentUser, excludedRoles, mockUserAg, placesAndDependentsRes, resultingError, resultingResult;
	let usersFirstAggregate, usersSecondAggregate;

	describe(`when 'placeManager.getPlacesAndDependents' raises an error`, () => {
		before(done => {
			stubDependencies();

			error = new Error('Some placeManager.getPlacesAndDependents low level error');
			placeManager.getPlacesAndDependents.callsFake((placeId, callback) => callback(error));

			sut(currentUser, excludedRoles, (err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsUserNormally();

		// `User.aggregate`
		itShouldNotHaveCalledUserAggregate();

		// `resultingError`
		itShouldReturnAnError();
		itResultsInErrorMessage('Some placeManager.getPlacesAndDependents low level error');
	});

	describe(`when 'User.aggregate', on first call, raises an error`, () => {
		before(done => {
			stubDependencies();

			error = new Error('Some user.aggregate low level error');
			mockUserAg = {
				exec: (callback) => {
					callback(error);
				}
			};
			User.aggregate.onFirstCall().returns(mockUserAg);

			sut(currentUser, excludedRoles, (err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsUserNormally();

		// `User.aggregate` first call
		itShouldCallUserAggregateFirstCallNormally();

		// `resultingError`
		itShouldReturnAnError();
		itResultsInErrorMessage('Some user.aggregate low level error');
	});

	describe(`when 'User.aggregate', on second call, raises an error`, () => {
		before(done => {
			stubDependencies();

			error = new Error('Some user.aggregate low level error');
			mockUserAg = { exec: (callback) => callback(error) };
			User.aggregate.onSecondCall().returns(mockUserAg);

			sut(currentUser, excludedRoles, (err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				}
			);
		});

		after(restoreAllStubs);

		// `placeManager.getPlacesAndDependents`
		itShouldCallPlaceManagerGetPlacesAndDependentsUserNormally();

		// `User.aggregate` first call
		itShouldCallUserAggregateFirstCallNormally();

		// `User.aggregate` first call
		itShouldCallUserAggregateSecondCallNormally();

		// `resultingError`
		itShouldReturnAnError();
		itResultsInErrorMessage('Some user.aggregate low level error');
	});

	describe(`usually`, () => {
		describe(`no excluded roles`, () => {
			before(done => {
				stubDependencies();
	
				sut(currentUser, excludedRoles, (err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				});
			});
	
			after(restoreAllStubs);
	
			// `placeManager.getPlacesAndDependents`
			itShouldCallPlaceManagerGetPlacesAndDependentsUserNormally();
	
			// `User.aggregate` first call
			itShouldCallUserAggregateFirstCallNormally();
	
			// `User.aggregate` second call
			itShouldCallUserAggregateSecondCallNormally();
	
			// `resultingResult`
			itShouldResultWithDefinedResult();
	
			// `resultingError`
			itShouldResultWithoutError();
		});
	
		describe(`with excluded roles (ADMIN)`, () => {
			beforeEach(done => {
				stubDependencies();
	
				excludedRoles.push(roleTypes.ADMIN);
	
				sut(currentUser, excludedRoles, (err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				});
			});
	
			afterEach(restoreAllStubs);
	
			// `placeManager.getPlacesAndDependents`
			itShouldCallPlaceManagerGetPlacesAndDependentsUserNormally();
	
			// `User.aggregate` first call
			itShouldCallUserAggregateFirstCallNormally();
	
			// `User.aggregate` second call
			itShouldCallUserAggregateSecondCallNormally();
	
			// `resultingResult`
			itShouldResultWithDefinedResult();
	
			// `resultingError`
			itShouldResultWithoutError();
		});
	
		describe(`with null excluded roles`, () => {
			before(done => {
				stubDependencies();
	
				excludedRoles = null;
	
				sut(currentUser, excludedRoles, (err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				});
			});
	
			after(restoreAllStubs);
	
			// `placeManager.getPlacesAndDependents`
			itShouldCallPlaceManagerGetPlacesAndDependentsUserNormally();
	
			// `User.aggregate` first call
			itShouldCallUserAggregateFirstCallNormally();
	
			// `User.aggregate` second call
			itShouldCallUserAggregateSecondCallNormally();
	
			// `resultingResult`
			itShouldResultWithDefinedResult();
	
			// `resultingError`
			itShouldResultWithoutError();
		});
	});

	function stubDependencies() {
		currentUser = {
			lieuPratique: '01',
			email: 'email@logibec.com'
		};
		excludedRoles = [];
		placesAndDependentsRes = ['01', '02', '03', '04'];

		usersFirstAggregate = [
			{
				email: 'user1.@somewhere.com',
				role: 'some role',
				activated: true,
				place: {
					placeId: '02',
					name: 'some place name'
				}
			}
		];
		usersSecondAggregate = [
			{
				email: 'user2.@somewhere.com',
				role: 'some role',
				activated: true,
				place: {
					placeId: '03',
					name: 'some place name',
					parentPlaces: ['01'],
				}
			},
			{
				email: 'user3.@somewhere.com',
				role: 'some role',
				activated: true,
				place: {
					placeId: '04',
					name: 'some place name',
					parentPlaces: ['01'],
				}
			}
		];

		sinon.stub(placeManager, 'getPlacesAndDependents').callsFake((placeId, callback) => callback(null, placesAndDependentsRes));
		sinon.stub(User, 'aggregate');

		mockUserAg = { exec: (callback) => callback(null, usersFirstAggregate) };
		User.aggregate.onFirstCall().returns(mockUserAg);

		mockUserAg = { exec: (callback) => callback(null, usersSecondAggregate) };
		User.aggregate.onSecondCall().returns(mockUserAg);
	}

	function restoreAllStubs() {
		placeManager.getPlacesAndDependents.restore();
		User.aggregate.restore();
	}


	// `placeManager.getPlacesAndDependents`

	function itShouldCallPlaceManagerGetPlacesAndDependentsUserNormally() {
		it(`should call 'placeManager.getPlacesAndDependents' once`, () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledOnce;
		});
		it(`should call 'placeManager.getPlacesAndDependents' with 2 params`, () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args).to.be.lengthOf(2);
		});
		it(`should call 'placeManager.getPlacesAndDependents' with 2 params of good types`, () => {
			expect(placeManager.getPlacesAndDependents).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.func
			);
		});
		it(`should call 'placeManager.getPlacesAndDependents' with 'lieuPratique'`, () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args[0]).to.deep.equal(currentUser.lieuPratique);
		});
		it(`should call 'placeManager.getPlacesAndDependents' with 'callback'`, () => {
			expect(placeManager.getPlacesAndDependents.getCall(0).args[1]).to.be.a('Function');
		});
	}


	// `User.aggregate`

	function itShouldNotHaveCalledUserAggregate() {
		it(`should not have called 'User.aggregate'`, () => {
			expect(User.aggregate).to.not.have.been.called;
		});
	}

	function itShouldCallUserAggregateFirstCallNormally() {
		it(`should call 'User.aggregate'`, () => {
			expect(User.aggregate).to.have.been.called;
		});
		it(`should call User.aggregate' with 1 param`, () => {
			expect(User.aggregate.getCall(0).args).to.be.lengthOf(1);
		});
		it(`should call 'User.aggregate' with params of good types`, () => {
			expect(User.aggregate).to.have.been.calledWith(
				sinon.match.array
			);
		});
		it(`should call 'User.aggregate' with '$match' property'`, () => {
			expect(User.aggregate.getCall(0).args[0][0]).to.have.property('$match');
		});
		it(`should call 'User.aggregate' with email no matching'`, () => {
			expect(User.aggregate.getCall(0).args[0][0].$match.$and[0])
				.which.has.property('email')
				.which.has.property('$ne')
				.which.deep.equals(currentUser.email);
		});
		it(`should call 'User.aggregate' with roles'`, () => {
			const roles = User.aggregate.getCall(0).args[0][0].$match.$and[1].role.$nin;

			expect(roles).to.include(roleTypes.ADMIN);

			if (excludedRoles) {
				excludedRoles.forEach(role => {
					expect(roles).to.include(role);
				});
			}
		});
		it(`should call 'User.aggregate' with lieuPratique matching'`, () => {
			expect(User.aggregate.getCall(0).args[0][0].$match.$and[2])
				.which.has.property('lieuPratique')
				.which.has.property('$in')
				.which.deep.equals(placesAndDependentsRes);
		});
		it(`should call 'User.aggregate' with multipleLocations not exists'`, () => {
			expect(User.aggregate.getCall(0).args[0][0].$match.$and[3].$or[0])
				.which.has.property('multipleLocations')
				.which.has.property('$exists')
				.which.equals(false);
			expect(User.aggregate.getCall(0).args[0][0].$match.$and[3].$or[1])
				.which.has.property('multipleLocations')
				.which.has.property('$size')
				.which.equals(0);
		});
		it(`should call 'User.aggregate' with '$lookup' property'`, () => {
			expect(User.aggregate.getCall(0).args[0][1]).to.have.property('$lookup');
		});
		it(`should call 'User.aggregate' with '$unwind' property'`, () => {
			expect(User.aggregate.getCall(0).args[0][2]).to.have.property('$unwind');
		});
		it(`should call 'User.aggregate' with '$addFields' property'`, () => {
			expect(User.aggregate.getCall(0).args[0][3]).to.have.property('$addFields');
		});
		it(`should call 'User.aggregate' with '$project' property'`, () => {
			expect(User.aggregate.getCall(0).args[0][4]).to.have.property('$project');
		});
	}

	function itShouldCallUserAggregateSecondCallNormally() {
		it(`should call 'User.aggregate'`, () => {
			expect(User.aggregate).to.have.been.called;
		});
		it(`should call User.aggregate' with 1 param`, () => {
			expect(User.aggregate.getCall(1).args).to.be.lengthOf(1);
		});
		it(`should call 'User.aggregate' with params of good types`, () => {
			expect(User.aggregate).to.have.been.calledWith(
				sinon.match.array
			);
		});
		it(`should call 'User.aggregate' with '$match' property'`, () => {
			expect(User.aggregate.getCall(1).args[0][0]).to.have.property('$match');
		});
		it(`should call 'User.aggregate' with email no matching'`, () => {
			expect(User.aggregate.getCall(1).args[0][0].$match.$and[0])
				.which.has.property('email')
				.which.has.property('$ne')
				.which.deep.equals(currentUser.email);
		});
		it(`should call 'User.aggregate' with roles'`, () => {
			const roles = User.aggregate.getCall(1).args[0][0].$match.$and[1].role.$nin;

			expect(roles).to.include(roleTypes.ADMIN);

			if (excludedRoles) {
				excludedRoles.forEach(role => {
					expect(roles).to.include(role);
				});
			}
		});
		it(`should call 'User.aggregate' with lieuPratique matching'`, () => {
			expect(User.aggregate.getCall(1).args[0][0].$match.$and[2])
				.which.has.property('multipleLocations.placeId')
				.which.has.property('$in')
				.which.deep.equals(placesAndDependentsRes);
		});
		it(`should call 'User.aggregate' with '$addFields' property'`, () => {
			expect(User.aggregate.getCall(1).args[0][1]).to.have.property('$addFields');
		});
		it(`should call 'User.aggregate' with '$unwind' property'`, () => {
			expect(User.aggregate.getCall(1).args[0][2]).to.have.property('$unwind');
		});
		it(`should call 'User.aggregate' with '$lookup' property'`, () => {
			expect(User.aggregate.getCall(1).args[0][3]).to.have.property('$lookup');
		});
		it(`should call 'User.aggregate' with '$unwind' property'`, () => {
			expect(User.aggregate.getCall(1).args[0][4]).to.have.property('$unwind');
		});
		it(`should call 'User.aggregate' with '$set' property'`, () => {
			expect(User.aggregate.getCall(1).args[0][5]).to.have.property('$set');
		});
		it(`should call 'User.aggregate' with '$set' property' role'`, () => {
			expect(User.aggregate.getCall(1).args[0][5].$set)
				.which.has.property('role');
		});
		it(`should call 'User.aggregate' with '$set' property' status'`, () => {
			expect(User.aggregate.getCall(1).args[0][5].$set)
				.which.has.property('activated');
		});
		it(`should call 'User.aggregate' with '$addFields' property'`, () => {
			expect(User.aggregate.getCall(1).args[0][6]).to.have.property('$addFields');
		});
		it(`should call 'User.aggregate' with '$project' property'`, () => {
			expect(User.aggregate.getCall(1).args[0][7]).to.have.property('$project');
		});
	}

	// `resultingResult`

	function itShouldResultWithDefinedResult() {
		it(`should result with defined result`, () => {
			expect(resultingResult).to.exist;
		});
		it(`should result with defined result of length 3`, () => {
			expect(resultingResult).to.have.lengthOf(3);
		});
	}


	// `resultingError`
	function itShouldReturnAnError() {
		it('should return an error', () => {
			expect(resultingError).to.not.be.null;
		});
	}

	function itResultsInErrorMessage(message) {
		it(`results in error message containing "${message}"`, () => {
			expect(resultingError).to.have.property('message').which.contains(message);
		});
	}

	function itShouldResultWithoutError() {
		it(`should result without error`, () => {
			expect(resultingError).to.not.exist;
		});
	}
});
