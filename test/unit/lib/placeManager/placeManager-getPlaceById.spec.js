'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
chai.use(require('sinon-chai'));
chai.use(require('chai-things'));
const expect = chai.expect;

// Testing helpers
const i18n = require('../../../translationHelper').i18n;
const tzid = "America/New_York";
const moment = require('moment-timezone');
moment.tz.setDefault(tzid);

// Librairies
const placeManager = require('../../../../lib/placeManager');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
const RDV_TYPES = require('../../../../lib/rdvTypes').RDV_TYPES;
const mongoose = require('mongoose');
const Place = mongoose.model('Place');

// System under test
const sut = placeManager.getPlaceById;

describe('placeManager.getPlaceById()', () => {
	let placeId, select, findOneRes, error, resultingError, resultingPlace;
	let mockFindOne;
	
	it('is a 4 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(4);
	});

	describe(`usually`, () => {
		describe(`when 'select' is empty`, () => {
			before(done => {
				stubDependencies();
	
				sut(placeId, select, i18n, (err, result) => {
						resultingError = err;
						resultingPlace = result;
						done();
					}
				);
			});
	
			after(restoresAllStubs);
			
			// `Place.findOne`
			itShouldCallPlaceFindOneNormally();
	
			// `resultingError`
			itShouldNotResultWithError();
	
			// `resultingPlace`
			itShouldResultWithPlace();
		});
		
		describe(`when 'select' is null, and 'Place.findOne' returns 'other' as 'appointmentType'`, () => {
			before(done => {
				stubDependencies();
				
				select = null;
				findOneRes = {
					appointmentType: RDV_TYPES.OTHERS
				};
				mockFindOne.lean = function() {
					return {
						exec: function(callback) {
							callback(null, findOneRes);
						}
					}
				};
				Place.findOne.returns(mockFindOne);
	
				sut(placeId, select, i18n, (err, result) => {
						resultingError = err;
						resultingPlace = result;
						done();
					}
				);
			});
	
			after(restoresAllStubs);
			
			// `Place.findOne`
			itShouldCallPlaceFindOneNormally();
	
			// `resultingError`
			itShouldNotResultWithError();
	
			// `resultingPlace`
			itShouldResultWithPlace();
			it(`should result with 'other directives' for 'appointmentType'`, () => {
				expect(resultingPlace).to.have.property('appointmentType').which.deep.equals(RDV_TYPES.OTHERS);
			});
		});
		
		describe(`when 'select' includes 'appointmentType', but 'Place.findOne' doesn't return 'appointmentType'`, () => {
			before(done => {
				stubDependencies();
				
				select = { appointmentType: 1 };
	
				sut(placeId, select, i18n, (err, result) => {
						resultingError = err;
						resultingPlace = result;
						done();
					}
				);
			});
	
			after(restoresAllStubs);
			
			// `Place.findOne`
			itShouldCallPlaceFindOneNormally();
	
			// `resultingError`
			itShouldNotResultWithError();
	
			// `resultingPlace`
			itShouldResultWithPlace();
			it(`should result with default 'appointmentType'`, () => {
				expect(resultingPlace).to.have.property('appointmentType').which.deep.equals(RDV_TYPES.REGULAR);
			});
		});
		
		describe(`when 'select' is null, but 'Place.findOne' doesn't return 'appointmentType'`, () => {
			before(done => {
				stubDependencies();
				
				select = null;
	
				sut(placeId, select, i18n, (err, result) => {
						resultingError = err;
						resultingPlace = result;
						done();
					}
				);
			});
	
			after(restoresAllStubs);
			
			// `Place.findOne`
			itShouldCallPlaceFindOneNormally();
	
			// `resultingError`
			itShouldNotResultWithError();
	
			// `resultingPlace`
			itShouldResultWithPlace();
			it(`should result with default 'appointmentType'`, () => {
				expect(resultingPlace).to.have.property('appointmentType').which.deep.equals(RDV_TYPES.REGULAR);
			});
		});
	});

	describe(`when 'Place.findOne().lean().exec()' returns an error`, () => {
		before(done => {
			stubDependencies();
			
			error = new Error(`some 'Place.findOne' error`);
			mockFindOne.lean = function() {
				return {
					exec: function(callback) {
						callback(error, null);
					}
				};
			}
			Place.findOne.returns(mockFindOne);

			sut(placeId, select, i18n, (err, result) => {
					resultingError = err;
					resultingPlace = result;
					done();
				}
			);
		});

		after(restoresAllStubs);
		
		// `Place.findOne`
		itShouldCallPlaceFindOneNormally();

		// `resultingError`
		itShouldResultWithError();

		// `resultingPlace`
		itShouldNotResultWithPlace();
	});
	
	describe(`when 'Place.findOne().lean().exec()' returns an empty result`, () => {
		before(done => {
			stubDependencies();
			
			mockFindOne.lean = function() {
				return {
					exec: function(callback) {
						callback(null, null);
					}
				};
			}
			Place.findOne.returns(mockFindOne);

			sut(placeId, select, i18n, (err, result) => {
					resultingError = err;
					resultingPlace = result;
					done();
				}
			);
		});

		after(restoresAllStubs);
		
		// `Place.findOne`
		itShouldCallPlaceFindOneNormally();

		// `resultingError`
		itShouldResultWithReorError();

		// `resultingPlace`
		itShouldNotResultWithPlace();
	});

	function stubDependencies() {
		select = { };
		placeId = 'xx';
		findOneRes = {

		};
		mockFindOne = {
			lean: function() {
				return {
					exec: function(callback) {
						callback(null, findOneRes);
					}
				}
			},
			select: function(obj) {
				return {};
			}
		}

		sinon.stub(Place, 'findOne').returns(mockFindOne);
	}

	function restoresAllStubs() {
		Place.findOne.restore();
	}
	

	// `Place.findOne`

	function itShouldCallPlaceFindOneNormally() {
		it(`should call 'Place.findOne' once`, () => {
			expect(Place.findOne).to.have.been.calledOnce;
		});
		it(`should call 'Place.findOne' with 1 arg`, () => {
			expect(Place.findOne.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'Place.findOne' with matching args type`, () => {
			expect(Place.findOne).to.have.been.calledWith(
				sinon.match.object
			);
		});
		it(`should call 'Place.findOne' with the place's id`, () => {
			expect(Place.findOne.getCall(0).args[0]).to.have.property('placeId').which.deep.equals(placeId);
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

	function itShouldResultWithReorError() {
		it(`should result with error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with error of type Reorientation`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError)
		});
		it(`should result with error code '${errorCodes.NoSuchPlace}'`, () => {
			expect(resultingError.code).to.deep.equal(errorCodes.NoSuchPlace);
		});
		it(`should result with error message including the place's ID`, () => {
			expect(resultingError.message).to.include(placeId);
		});
	}
	
	function itShouldNotResultWithError() {
		it(`should not result with error`, () => {
			expect(resultingError).to.not.exist;
		});
	}


	// `resultingPlace`

	function itShouldNotResultWithPlace() {
		it(`should not result with a place`, () => {
			expect(resultingPlace).to.not.exist;
		});
	}

	function itShouldResultWithPlace() {
		it(`should result with a place`, () => {
			expect(resultingPlace).to.exist;
		});
	}
});
