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
require('../../../../lib/db');
const placeManager = require('../../../../lib/placeManager');
const Sector = require('mongoose').model('Sector');
const sut = placeManager.getAllSectorsWithClinics;

describe('placeManager.getAllSectorsWithClinics()', () => {

	var aggregateResult, error, resultingError, resultingSectors;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a function', () => {
		expect(sut).to.be.a('Function');
	});

	describe('when `Sector.aggregate` raises an error', () => {

		before(done => {
			stubDependencies();

			error = new Error('Some database level error');
			Sector.aggregate.callsFake((aggregations, callback) => callback(error));

			sut(i18n, true, (err, result) => {
				resultingError = err;
				resultingSectors = result;
				done();
			});

		});

		after(restoreAllStubs);

		itCallsBackWithTheError();
		itDoesNotResultInSectors();

	});

	describe('when requesting active clinics only', () => {
		before(done => {
			stubDependencies();

			sut(i18n, true, (err, result) => {
				resultingError = err;
				resultingSectors = result;
				done();
			});
		});

		after(restoreAllStubs);

		it('invokes `Sector.aggregate` with a restriction on active clinics', () => {
			expect(Sector.aggregate).to.have.been.calledOnce;

			let aggregates = Sector.aggregate.getCall(0).args[0];
			let lookup = aggregates.find(a => a.$graphLookup !== undefined);

			expect(lookup.$graphLookup)
				.to.have.property('restrictSearchWithMatch')
				.which.has.property('active', true);

		});

		itDoesNotResultsInAnError();
		itResultsInAsManySectorAsThereAreInTheAggregateResult();
		itResultsInSectorsHavingTheRequiredProperties();
		itResultsInLocalizedSectors();
		itResultsInSectorsHavingOrderedClinics();

	});

	describe('when requesting all clinics (active or not)', () => {

		before(done => {
			stubDependencies();

			sut(i18n, false, (err, result) => {
				resultingError = err;
				resultingSectors = result;
				done();
			});
		});

		after(restoreAllStubs);

		it('invokes `Sector.aggregate` without restriction on active clinics', () => {
			expect(Sector.aggregate).to.have.been.calledOnce;

			let aggregates = Sector.aggregate.getCall(0).args[0];
			let lookup = aggregates.find(a => a.$graphLookup !== undefined);

			expect(lookup.$graphLookup)
				.to.have.property('restrictSearchWithMatch')
				.which.does.not.have.property('active');

		});

		itDoesNotResultsInAnError();
		itResultsInAsManySectorAsThereAreInTheAggregateResult();
		itResultsInSectorsHavingTheRequiredProperties();
		itResultsInLocalizedSectors();
		itResultsInSectorsHavingOrderedClinics();

	});

	function stubDependencies() {

		// Recreate a new "aggregate" result for each test to prevent any side effect.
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
			resultingSectors.forEach((resultingSector, i) => {
				expect(resultingSector).to.have.property('sectorId', aggregateResult[i].sectorId);
				expect(resultingSector).to.have.property('clinicIds', aggregateResult[i].clinicIds);
				expect(resultingSector).to.have.property('clinics')
					.of.length(aggregateResult[i].clinics.length);
			});
		});
	}

	function itResultsInLocalizedSectors() {
		it('results in localized sectors', () => {
			resultingSectors.forEach((resultingSector, i) => {
				let lang = aggregateResult[i].language.get(i18n.getLocale());
				expect(resultingSector).to.have.property('name', lang.name);
				expect(resultingSector).to.have.property('description', lang.description);
			});
		});
	}

	function itResultsInSectorsHavingOrderedClinics() {
		it('results in sectors having ordered clinics', () => {
			resultingSectors.forEach((resultingSector, sectorIndex) => {
				let clinicIds = aggregateResult[sectorIndex].clinicIds;

				resultingSector.clinics.forEach((clinic, clinicIndex) => {
					expect(clinic).to.have.property('placeId').equal(clinicIds[clinicIndex]);
				});

			})
		});
	}

});
