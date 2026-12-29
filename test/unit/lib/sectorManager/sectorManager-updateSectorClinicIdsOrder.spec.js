'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const i18n = require('../../../translationHelper').i18n;

// Libraries
const Sector = require('mongoose').model('Sector');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');

// System under test
const sut = require('../../../../lib/sectorManager').updateSectorClinicIdsOrder;

describe('lib/sectorManager.js .updateSectorClinicIdsOrder()', () => {
	let resultingError, resultingSector, err, sectorId, newClinicIdsOrder, updatedSector, sector;
	
	it('is a 4 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(4);
	});

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	
	describe(`when 'sectorId' is not a Number`, () => {
		before(done => {
			stubDependencies();

			sectorId = 'random';

			sut(
				sectorId,
				newClinicIdsOrder,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingSector = result;
					done();
			});
		});

		after(restoresAllStubs);

		// `Sector.findOne`
		itShouldNotCallFindOne();

		// `Sector.findOneAndUpdate`
		itShouldNotCallFindOneAndUpdate();

		// `resultingSector`
		itShouldNotResultWithSomething();

		// `resultingError`
		itResultWithReorError(errorCodes.InvalidParameter, 'not a number.', 'sectorId', 400);
	});

	describe(`when 'newClinicIdsOrder' is not an Array`, () => {
		before(done => {
			stubDependencies();

			newClinicIdsOrder = '11';

			sut(
				sectorId,
				newClinicIdsOrder,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingSector = result;
					done();
			});
		});

		after(restoresAllStubs);
		
		// `Sector.findOne`
		itShouldNotCallFindOne();

		// `Sector.findOneAndUpdate`
		itShouldNotCallFindOneAndUpdate();

		// `resultingSector`
		itShouldNotResultWithSomething();

		// `resultingError`
		itResultWithReorError(errorCodes.InvalidParameter, 'not an array.', 'newClinicIdsOrder', 400);
	});

	describe(`when 'Sector.findOneAndUpdate' returns an error`, () => {
		before(done => {
			stubDependencies();

			err = new Error('some error');
			Sector.findOneAndUpdate.callsFake((match, update, options, callback) => callback(err, null));

			sut(
				sectorId,
				newClinicIdsOrder,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingSector = result;
					done();
			});
		});

		after(restoresAllStubs);
		
		// `Sector.findOne`
		itShouldCallFindOneNormally();

		// `Sector.findOneAndUpdate`
		itShouldCallFindOneAndUpdateNormally();

		// `resultingSector`
		itShouldNotResultWithSomething();

		// `resultingError`
		itResultWithError();
	});

	describe(`when 'Sector.findOne' returns no sector`, () => {
		before(done => {
			stubDependencies();

			Sector.findOne.callsFake((match, select, callback) => callback(null, null));

			sut(
				sectorId,
				newClinicIdsOrder,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingSector = result;
					done();
			});
		});

		after(restoresAllStubs);
		
		// `Sector.findOne`
		itShouldCallFindOneNormally();

		// `Sector.findOneAndUpdate`
		itShouldNotCallFindOneAndUpdate();

		// `resultingSector`
		itShouldNotResultWithSomething();

		// `resultingError`
		itResultWithReorError(errorCodes.NoSuchSector, 'Sector not found.', 1, 404);
	});

	describe(`usually`, () => {
		describe(`when 'sectorId' is a string - without inactive clinics`, () => {
			before(done => {
				stubDependencies();
	
				sectorId = '1';

				sut(
					sectorId,
					newClinicIdsOrder,
					i18n,
					(err, result) => {
						resultingError = err;
						resultingSector = result;
						done();
				});
			});
	
			after(restoresAllStubs);
			
			// `Sector.findOne`
			itShouldCallFindOneNormally();
	
			// `Sector.findOneAndUpdate`
			itShouldCallFindOneAndUpdateNormally();
	
			// `resultingSector`
			itShouldResultWithUpdatedSector();
	
			// `resultingError`
			itShouldNotResultWithError();
		});

		describe(`when 'sectorId' is a integer - without inactive clinics`, () => {
			before(done => {
				stubDependencies();
	
				sut(
					sectorId,
					newClinicIdsOrder,
					i18n,
					(err, result) => {
						resultingError = err;
						resultingSector = result;
						done();
				});
			});
	
			after(restoresAllStubs);
			
			// `Sector.findOne`
			itShouldCallFindOneNormally();
	
			// `Sector.findOneAndUpdate`
			itShouldCallFindOneAndUpdateNormally();
	
			// `resultingSector`
			itShouldResultWithUpdatedSector();
	
			// `resultingError`
			itShouldNotResultWithError();
		});

		describe(`when 'sectorId' is a integer - with inactive clinics`, () => {
			before(done => {
				stubDependencies();

				sector.clinicIds.push('14');
				updatedSector.clinicIds.push('14');
	
				Sector.findOne.callsFake((match, select, callback) => callback(null, sector));
				Sector.findOneAndUpdate.callsFake((match, update, options, callback) => callback(null, updatedSector));

				sut(
					sectorId,
					newClinicIdsOrder,
					i18n,
					(err, result) => {
						resultingError = err;
						resultingSector = result;
						done();
				});
			});
	
			after(restoresAllStubs);
			
			// `Sector.findOne`
			itShouldCallFindOneNormally();
	
			// `Sector.findOneAndUpdate`
			itShouldCallFindOneAndUpdateNormally();
	
			// `resultingSector`
			itShouldResultWithUpdatedSector();
	
			// `resultingError`
			itShouldNotResultWithError();
		});
	});

	function stubDependencies() {
		sectorId = 1;
		newClinicIdsOrder = ['11', '12', '13'];
		sector = {
			sectorId: 1,
			clinicIds: ['12', '11', '13']
		};
		updatedSector = {
			sectorId: 1,
			clinicIds: ['11', '12', '13']
		};

		sinon.stub(Sector, 'findOne').callsFake((match, select, callback) => callback(null, sector));
		sinon.stub(Sector, 'findOneAndUpdate').callsFake((match, update, options, callback) => callback(null, updatedSector));
	}

	function restoresAllStubs() {
		Sector.findOne.restore();
		Sector.findOneAndUpdate.restore();
	}

	
	// `Sector.findOne`

	function itShouldNotCallFindOne() {
		it(`should not call 'Sector.findOne'`, () => {
			expect(Sector.findOne).to.have.not.been.called;
		});
	}

	function itShouldCallFindOneNormally() {
		it(`should call 'Sector.findOne' once`, () => {
			expect(Sector.findOne).to.have.been.calledOnce;
		});
		it(`should call 'Sector.findOne' with 3 arguments`, () => {
			expect(Sector.findOne.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'Sector.findOne' with matching type arguments`, () => {
			expect(Sector.findOne).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'Sector.findOne' with the sector ID`, () => {
			expect(Sector.findOne.getCall(0).args[0])
				.to.have.property('sectorId')
				.which.equals(sectorId);
		});
	}


	// `Sector.findOneAndUpdate`

	function itShouldNotCallFindOneAndUpdate() {
		it(`should not call 'Sector.findOneAndUpdate'`, () => {
			expect(Sector.findOneAndUpdate).to.have.not.been.called;
		});
	}

	function itShouldCallFindOneAndUpdateNormally() {
		it(`should call 'Sector.findOneAndUpdate' once`, () => {
			expect(Sector.findOneAndUpdate).to.have.been.calledOnce;
		});
		it(`should call 'Sector.findOneAndUpdate' with 4 arguments`, () => {
			expect(Sector.findOneAndUpdate.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'Sector.findOneAndUpdate' mathing type arguments`, () => {
			expect(Sector.findOneAndUpdate).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'Sector.findOneAndUpdate' with the sector ID`, () => {
			expect(Sector.findOneAndUpdate.getCall(0).args[0])
				.to.have.property('sectorId')
				.which.equals(sectorId);
		});
		it(`should call 'Sector.findOneAndUpdate' with the update clinics order`, () => {
			expect(Sector.findOneAndUpdate.getCall(0).args[1])
				.to.have.property('clinicIds')
				.which.deep.equals(newClinicIdsOrder);
		});
	}
	

	// `resultingSector`

	function itShouldNotResultWithSomething() {
		it(`should not result with something`, () => {
			expect(resultingSector).to.not.exist;
		});
	}

	function itShouldResultWithUpdatedSector() {
		it(`should result with something`, () => {
			expect(resultingSector).to.exist;
		});
	}
	

	// `resultingError`

	function itShouldNotResultWithError() {
		it(`should not result with error`, () => {
			expect(resultingError).to.not.exist;
		});
	}

	function itResultWithError() {
		it(`should result with error`, () => {
			expect(resultingError).to.exist;
		});
	}

	function itResultWithReorError(code, msg, locMsg, status) {
		it(`should result with error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with error of type ReorientationError`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError);
		});
		it(`should result with error having code '${code}'`, () => {
			expect(resultingError.code).to.equal(code);
		});
		it(`should result with error containing message '${msg}'`, () => {
			expect(resultingError.message).to.contain(msg);
		});
		it(`should result with error containing localized message '${locMsg}'`, () => {
			expect(resultingError.localizedMessage).to.contain(locMsg);
		});
		it(`should result with error having status '${status}'`, () => {
			expect(resultingError.status).to.equal(status);
		});
	}
});
