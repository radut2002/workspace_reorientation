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

// Librairies
const placeManager = require('../../../../lib/placeManager');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
require('../../../../lib/models/place');
const mongoose = require('mongoose');
const Place = mongoose.model('Place');

// System under test
require('../../../../lib/db');
const sut = placeManager.getPlacesWithSearch;

describe('placeManager.getPlaceswithSearch', () => {
	let search, clinicIds, select, sort, findRes, error, resultingError, resultingPlaces, expectedActive, expectedRegex, expectedClinicExpr;
	let mockFindFirst, mockFindSecond;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 5 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(5);
	});

	describe(`when 'Place.find().lean().exec()' returns an error on first call`, () => {
		before(done => {
			stubDependencies();

			error = new Error(`some 'Place.find' error`);
			mockFindFirst.lean = function() {
				return {
					exec: function(callback) {
						callback(error);
					}
				}
			}
			Place.find.onCall(0).returns(mockFindFirst);

			sut(search, clinicIds, select, sort,(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.find`
		itShouldCallPlaceFindNormally(0);
		itShouldCallPlaceFindOnce();

		// `resultingError`
		itShouldResultWithError();

		// `resultingPlace`
		itShouldNotResultWithPlaces();
	});

	describe(`when 'Place.find().lean().exec()' returns an error on second call`, () => {
		before(done => {
			stubDependencies();
			search = 'a name';
			mockFindFirst.lean = function () {
				return {
					exec: function (callback) {
						callback(null, []);
					}
				}
			}
			Place.find.onCall(0).returns(mockFindFirst);

			error = new Error(`some 'Place.find' error`);
			mockFindSecond.lean = function() {
				return {
					exec: function(callback) {
						callback(error);
					}
				}
			}
			Place.find.onCall(1).returns(mockFindSecond);

			sut(search, clinicIds, select, sort,(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.find`
		itShouldCallPlaceFindNormally(1);
		itShouldCallPlaceFindTwice();

		// `resultingError`
		itShouldResultWithError();

		// `resultingPlace`
		itShouldNotResultWithPlaces();
	});

	describe(`usually`, () => {
		before(done => {
			stubDependencies();

			sut(search, clinicIds, select, sort,(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.find`
		itShouldCallPlaceFindNormally(0);
		itShouldCallPlaceFindOnce();

		// `resultingError`
		itShouldNotResultWithError();

		// `resultingPlace`
		itShouldResultWithPlace();
	});

	describe(`usually with search param not empty`, () => {
		before(done => {
			stubDependencies();
			search = 'some name';
			expectedRegex = { '$regex': new RegExp(search, 'i') };
			expectedActive = true;
			sut(search, clinicIds, select, sort,(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.find`
		itShouldCallPlaceFindNormally(0);
		itShouldCallPlaceFindOnce();
		itShouldCallPlaceFindCalledWithPropertyActive();


		// `resultingError`
		itShouldNotResultWithError();

		// `resultingPlace`
		itShouldResultWithPlace();
	});

	describe(`usually with clinicIds param not empty`, () => {
		before(done => {
			stubDependencies();
			clinicIds = [ "10", "11"];
			expectedClinicExpr = {$in: [ "10", "11"]};
			sut(search, clinicIds, select, sort,(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.find`
		itShouldCallPlaceFindNormally(0);
		itShouldCallPlaceFindOnce();
		itShouldCallPlaceFindCalledWithPropertyclinicIds();

		// `resultingError`
		itShouldNotResultWithError();

		// `resultingPlace`
		itShouldResultWithPlace();
	});

	describe(`usually does not find an exact match on first call with search param not empty`, () => {
		before(done => {
			stubDependencies();
			search = 'clinick';
			mockFindFirst.lean = function () {
				return {
					exec: function (callback) {
						callback(null, []);
					}
				}
			}
			Place.find.onCall(0).returns(mockFindFirst);

			mockFindSecond.lean = function() {
				return {
					exec: function(callback) {
						callback(null, findRes);
					}
				}
			}
			Place.find.onCall(1).returns(mockFindSecond);

			sut(search, clinicIds, select, sort,(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.find`
		itShouldCallPlaceFindNormally(0);
		itShouldCallPlaceFindTwice();

		// `resultingError`
		itShouldNotResultWithError();

		// `resultingPlaces`
		itShouldResultWithPlaces();
		itIncludesResultArrayWithProperty(["placeId", "name", "description", "score"]);

	});

	describe(`usually does not find an exact match on first call with search param empty`, () => {
		before(done => {
			stubDependencies();
			search = '';
			mockFindFirst.lean = function () {
				return {
					exec: function (callback) {
						callback(null, []);
					}
				}
			}
			Place.find.onCall(0).returns(mockFindFirst);

			sut(search, clinicIds, select, sort,(err, result) => {
					resultingError = err;
					resultingPlaces = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Place.find`
		itShouldCallPlaceFindNormally(0);
		itShouldCallPlaceFindOnce();

		// `resultingError`
		itShouldNotResultWithError();

		// `resultingPlaces`
		itShouldResultWithEmptyPlaces()

	});

	function stubDependencies() {
		search = '';
		clinicIds = [];
		select = {};
		sort = {};
		findRes = [{placeId: 1, name: 'some clinic', description: 'some description'}];
		mockFindFirst = {
			lean: function() {
				return {
					exec: function(callback) {
						callback(null, findRes);
					}
				}
			},
			byNameOrDescription: function(obj) {
				return {};
			},
			select: function(obj) {
				return {};
			},
			sort: function(obj) {
				return {};
			},
			limit: function(obj) {
				return {};
			}
		}
		mockFindSecond = {
			lean: function() {
				return {
					exec: function(callback) {
						callback(null, []);
					}
				}
			},
			select: function(obj) {
				return {};
			},
			sort: function(obj) {
				return {};
			}
		}
		sinon.stub(Place, 'find').returns(mockFindFirst);
	}

	function restoresAllStubs() {
		Place.find.restore();
	}

	// `Place.find`

	function itShouldCallPlaceFindOnce() {
		it(`should call 'Place.find' once`, () => {
			expect(Place.find).to.have.been.calledOnce;
		});
	}

	function itShouldCallPlaceFindTwice() {
		it(`should call 'Place.find' twice`, () => {
			expect(Place.find).to.have.been.calledTwice;
		});
	}

	function itShouldCallPlaceFindNormally(call) {

		it(`should call 'Place.find' on call ${call} with 1 arg`, () => {
			expect(Place.find.getCall(call).args).to.have.lengthOf(1);
		});
		it(`should call 'Place.findOne' on call ${call} with matching args type`, () => {
			expect(Place.find.getCall(call)).to.have.been.calledWith(
				sinon.match.object
			);
		});
	}

	function itShouldCallPlaceFindCalledWithPropertyActive() {
		it(`should call 'Place.find' with active set to true`, () => {
			expect(Place.find.getCall(0).args[0]).to.have.property('active').which.equal(expectedActive);
		});
	}

	function itShouldCallPlaceFindCalledWithPropertyclinicIds(){
		it(`should call 'Place.find' called with property`, () => {
			expect(Place.find.getCall(0).args[0]).to.have.property('placeId').which.deep.equal(expectedClinicExpr);
		});
	}

	// `resultingError`

	function itShouldResultWithError() {
		it(`should result with error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with error message`, () => {
			expect(resultingError.message).to.deep.equal(error.message);
		});
	}

	function itShouldNotResultWithError() {
		it(`should not result with error`, () => {
			expect(resultingError).to.not.exist;
		});
	}

	// `resultingPlace`

	function itShouldNotResultWithPlaces() {
		it(`should not result with a Place`, () => {
			expect(resultingPlaces).to.not.exist;
		});
	}

	function itShouldResultWithPlace() {
		it(`should result with a Place`, () => {
			expect(resultingPlaces).to.exist;
		});
	}

	function itShouldResultWithPlaces() {
		it(`should result with a Places collection`, () => {
			expect(resultingPlaces).which.to.be.an('array').that.is.not.empty;
		});
	}

	function itShouldResultWithEmptyPlaces() {
		it(`should result with a Places collection`, () => {
			expect(resultingPlaces).which.to.be.an('array').that.is.empty;
		});
	}

	function itIncludesResultArrayWithProperty(property) {
		it(`should result with a collection with ${property} property for all items.`, () => {
			expect(resultingPlaces)
				.to.have.all.deep.keys(property);
		});
	}

});
