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

// System under test
const placeType = require('../../../../lib/placeTypes');
const placeManager = require('../../../../lib/placeManager');
const mongoose = require('mongoose');
const Sector = mongoose.model('Sector');
const Place = mongoose.model('Place');
const sut = placeManager.getSectorsWithClinics;

describe('placeManager.getSectorsWithClinics()', () => {
	const userPlaceId = '10';
	const sectorIds = [ 90, 20, 10 ];
	var workplace, mockFindOne, placeAggregateResult, aggregateResult, error,
		resultingError, resultingSectors;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a function', () => {
		expect(sut).to.be.a('Function');
	});

	describe('when the workplace query raises an error', () => {
		before(done => {
			stubDependencies(placeType.hospital);

			error = new Error('Some database level error');
			mockFindOne.exec = function (callback) {
				callback(error);
			};

			sut(userPlaceId, i18n, true, (err, result) => {
				resultingError = err;
				resultingSectors = result;
				done();
			});
		});

		after(restoreAllStubs);

		itCallsBackWithTheError();
		itDoesNotResultInSectors();
	});

	describe('when \'Place.aggregate\' raises an error', () => {
		before(done => {
			stubDependencies(placeType.ciusss);

			error = new Error('Some database level error');
			Place.aggregate.callsFake((aggregations, callback) => callback(error));

			sut(userPlaceId, i18n, true, (err, result) => {
				resultingError = err;
				resultingSectors = result;
				done();
			});
		});

		after(restoreAllStubs);

		itCallsBackWithTheError();
		itDoesNotResultInSectors();
	});

	describe('when `Sector.aggregate` raises an error', () => {
		before(done => {
			stubDependencies(placeType.hospital);

			error = new Error('Some database level error');
			Sector.aggregate.callsFake((aggregations, callback) => callback(error));

			sut(userPlaceId, i18n, true, (err, result) => {
				resultingError = err;
				resultingSectors = result;
				done();
			});
		});

		after(restoreAllStubs);

		itCallsBackWithTheError();
		itDoesNotResultInSectors();
	});

	describe('when the user\'s workplace is a hospital (success)', () => {
		before(done => {
			stubDependencies(placeType.hospital);

			sut(userPlaceId, i18n, true, (err, result) => {
				resultingError = err;
				resultingSectors = result;
				done();
			});
		});

		after(restoreAllStubs);

		itDoesNotResultsInAnError();
		itResultsInAsManySectorAsThereAreInTheAggregateResult();
		itResultsInSectorsHavingTheRequiredProperties();
		itResultsInLocalizedSectors();
		itResultsInSectorsHavingOrderedClinics();
	});

	describe('when the user\'s workplace is a hospital (success), and should include inactive places', () => {
		before(done => {
			stubDependencies(placeType.hospital);

			sut(userPlaceId, i18n, false, (err, result) => {
				resultingError = err;
				resultingSectors = result;
				done();
			});
		});

		after(restoreAllStubs);

		itDoesNotResultsInAnError();
		itResultsInAsManySectorAsThereAreInTheAggregateResult();
		itResultsInSectorsHavingTheRequiredProperties();
		itResultsInLocalizedSectors();
		itResultsInSectorsHavingOrderedClinics();
	});

	describe('when the user\'s workplace is an institution/CIUSSS (success)', () => {
		before(done => {
			stubDependencies(placeType.ciusss);

			sut(userPlaceId, i18n, true, (err, result) => {
				resultingError = err;
				resultingSectors = result;
				done();
			});
		});

		after(restoreAllStubs);

		it('used the sector IDs from the `Place.aggregate` result', () => {
			let aggregations = Sector.aggregate.getCall(0).args[0];
			expect(aggregations[0].$match)
				.to.have.property('sectorId')
				.which.has.property('$in').deep.equal([ 10, 20, 90 ]);
		});

		itDoesNotResultsInAnError();
		itResultsInAsManySectorAsThereAreInTheAggregateResult();
		itResultsInSectorsHavingTheRequiredProperties();
		itResultsInLocalizedSectors();
		itResultsInSectorsHavingOrderedClinics();
	});

	function stubDependencies(userPlaceType) {
		workplace = {
			placeId: userPlaceId,
			placeType: userPlaceType,
			sectorIds: sectorIds,
			childPlaces: [ '02', '04' ]
		};
		mockFindOne = {
			select: function (select) {
				return this;
			},
			sort: function (){
				return this;
			},
			lean: function (){
				return this;
			},
			exec: function (callback) {
				callback(null, workplace);
			}
		}
		sinon.stub(Place, 'findOne').returns(mockFindOne);

		placeAggregateResult = [
			{ placeId: '02', sectorIds: [ 10, 20 ] },
			{ placeId: '04', sectorIds: [ 20, 90 ] }
		];

		sinon.stub(Place, 'aggregate')
			.callsFake((aggregations, callback) => callback(null, placeAggregateResult));

		aggregateResult = [
			{
				// A sector with just one clinic
				sectorId: 10,
				language: new Map([
					[ 'fr', { name: 'A', description: 'Secteur A' }],
					[ 'en', { name: 'A', description: 'Sector A' }]
				]),
				clinicIds: [ 'CA1' ],
				clinics: [{
					placeId: 'CA1',
					name: 'Clinique A1',
					description: 'Clinique numéro A1',
					placeType: 'clinic'
				}]
			}, {
				// A sector with many clinics (which should be re-ordred based on the order of the IDs in clinicIds)
				sectorId: 20,
				language: new Map([
					[ 'fr', { name: 'B', description: 'Secteur B' }],
					[ 'en', { name: 'B', description: 'Sector B' }]
				]),
				clinicIds: [ 'CB1', 'CB2', 'CB3' ],
				clinics: [{
					placeId: 'CB3',
					name: 'Clinique B3',
					description: 'Clinique numéro B3',
					placeType: 'clinic'
				}, {
					placeId: 'CB2',
					name: 'Clinique B2',
					description: 'Clinique numéro B2',
					placeType: 'clinic'
				}, {
					placeId: 'CB1',
					name: 'Clinique B1',
					description: 'Clinique numéro B1',
					placeType: 'clinic'
				}]
			}, {
				// An empty sector (without clinics). Should always be filtered out.
				sectorId: 90,
				language: new Map([
					[ 'fr', {
						name: 'Z',
						description: 'Secteur Z'
					}],
					[ 'en', {
						name: 'Z',
						description: 'Sector Z'
					}]
				]),
				clinicIds: [],
				clinics: []
			}
		];

		sinon.stub(Sector, 'aggregate')
			.callsFake((aggregations, callback) => callback(null, aggregateResult));
	}

	function restoreAllStubs() {
		Place.findOne.restore();
		Place.aggregate.restore();
		Sector.aggregate.restore();
	}

	function itCallsBackWithTheError() {
		it('calls back with the error', () => {
			expect(resultingError).to.equal(error);
		});
	}

	function itDoesNotResultInSectors() {
		it('does not result in sectors', () => {
			expect(resultingSectors).to.not.exist;
		});
	}

	function itDoesNotResultsInAnError() {
		it('does not result in an error', () => {
			expect(resultingError).to.not.exist;
		});
	}

	function itResultsInAsManySectorAsThereAreInTheAggregateResult() {
		it('results in as many sector as there are (non-empty) in the aggregate result', () => {

			// Count sectors excluding those without clinics.
			let sectorCount = aggregateResult.reduce(
				(prev, current) => prev + (current.clinicIds.length > 0 ? 1 : 0), 0
			);

			expect(resultingSectors).to.have.lengthOf(sectorCount);
		});
	}

	function itResultsInSectorsHavingTheRequiredProperties() {
		it('results in sectors having `sectorId`, `clinicIds` and `clinics` properties', () => {
			expect(resultingSectors).to.all.have.property('sectorId');
			expect(resultingSectors).to.all.have.property('clinicIds');
			expect(resultingSectors).to.all.have.property('clinics');
		});
	}

	function itResultsInLocalizedSectors() {
		it('results in localized sectors', () => {
			expect(resultingSectors).to.all.have.property('name');
			expect(resultingSectors).to.all.have.property('description');

			let locale = i18n.getLocale();
			aggregateResult.forEach(original => {
				if (original.clinicIds && original.clinicIds > 0) {
					let resultIndex = findSectorInResult(original);
					expect(resultIndex).not.to.equal(-1);
					let sector = resultingSectors[resultIndex];

					expect(sector.name).to.equal(original.language[locale].name);
					expect(sector.description).to.equal(original.language[locale].description);
				}
			});
		});
	}

	/**
	 * Asserts that the content of the `clinics` array of the resulting sectors respect the order of the `clinicIds`
	 * array of the `aggregateResult`.
	 */
	function itResultsInSectorsHavingOrderedClinics() {
		it('results in sectors having ordered clinics', () => {
			aggregateResult.forEach(original => {
				if (original.clinicIds && original.clinicIds > 0) {

					let resultIndex = findSectorInResult(original);
					expect(resultIndex).not.to.equal(-1);
					let sector = resultingSectors[resultIndex];

					sector.clinics.forEach((clinic, clinicIndex) => {
						expect(clinic).to.have.property('placeId').equal(original.clinicIds[clinicIndex]);
					});
				}

			})
		});
	}

	/** Gets the index of the specified `sector` in the `resultingSectors` array. */
	function findSectorInResult(sector) {
		return resultingSectors.indexOf(sector);
	}
});
