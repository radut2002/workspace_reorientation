'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');

// Libraries
const Sector = require('mongoose').model('Sector');

// System under test
const sut = require('../../../../lib/sectorManager').getSectorsWithClinics;

describe('lib/sectorManager.js .getSectorsWithClinics()', () => {
	let resultingError, resultingResult, err, sectorIds, sectors, expectedSectors, mockSectorAggregateArg, isPandemicModeActivated;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	describe(`when 'Sector.aggregate' returns a error`, () => {
		before(done => {
			stubDependencies();

			//some error
			err = new Error(`some 'sector.aggregate' error`);
			mockSectorAggregateArg = {
				exec: (callback) => callback(err)
			}
			Sector.aggregate.returns(mockSectorAggregateArg);

			sut(sectorIds, isPandemicModeActivated, (err, result) => {
				resultingError = err;
				resultingResult = result;
				done();
			});
		});

		after(restoresAllStubs);

		// `Sector.aggregate`
		itShouldCallSectorAggregate();

		// Error
		itResultsInErrorMessage(`some 'sector.aggregate' error`);
	});

	describe(`usually`, () => {
		describe(`when 'isPandemicModeActivated' is false`, () => {
			before(done => {
				stubDependencies();

				isPandemicModeActivated = false;
				expectedSectors = sectors
					.filter(sector => !sector.supportPandemic)
					.sort((a, b) => {
						return sectorIds.indexOf(a.sectorId) - sectorIds.indexOf(b.sectorId);
					});

				sut(sectorIds, isPandemicModeActivated, (err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				});
			});

			after(restoresAllStubs);

			// `Sector.aggregate`
			itShouldCallSectorAggregate();
			itShouldReturnAnOrderedResult();

			//should result in sectors
			itResultsInACollectionOfSectors();
		});

		describe(`when 'isPandemicModeActivated' is true`, () => {
			before(done => {
				stubDependencies();

				isPandemicModeActivated = true;
				expectedSectors = sectors.sort((a, b) => {
					return sectorIds.indexOf(a.sectorId) - sectorIds.indexOf(b.sectorId);
				});

				sut(sectorIds, isPandemicModeActivated, (err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				});
			});

			after(restoresAllStubs);

			// `Sector.aggregate`
			itShouldCallSectorAggregate();
			itShouldReturnAnOrderedResult();

			//should result in sectors
			itResultsInACollectionOfSectors();
		});
	});

	function stubDependencies() {
		isPandemicModeActivated = false;
		sectorIds = [3, 2, 1];
		sectors = [{
			sectorId: 1,
			clininc: [
				{ placeId: '11', name: 'clinic 11', description: 'some description clinic 11' },
				{ placeId: '12', name: 'clinic 12', description: 'some description clinic 12' }],
			supportPandemic: true
		},
		{
			sectorId: 2,
			clininc: [
				{ placeId: '21', name: 'clinic 21', description: 'some description clinic 21' },
				{ placeId: '22', name: 'clinic 22', description: 'some description clinic 22' },
			],
			supportPandemic: false
		},
		{
			sectorId: 3,
			clininc: [
				{ placeId: '21', name: 'clinic 21', description: 'some description clinic 21' },
				{ placeId: '22', name: 'clinic 22', description: 'some description clinic 22' },
			],
			supportPandemic: false
		}];

		mockSectorAggregateArg = {
			exec: function (callback) {
				callback(null, sectors);
			}
		}
		sinon.stub(Sector, 'aggregate').returns(mockSectorAggregateArg);
	}

	function restoresAllStubs() {
		Sector.aggregate.restore();
	}

	function itShouldCallSectorAggregate() {
		it(`should call 'Sector.aggregate' once`, () => {
			expect(Sector.aggregate).to.have.been.calledOnce;
		});
		it(`should call 'Sector.aggregate' with 1 arguments`, () => {
			expect(Sector.aggregate.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'Sector.aggregate' with matching type arguments`, () => {
			let aggregations = Sector.aggregate.getCall(0).args[0];

			let matchStage = aggregations.find(s => s.hasOwnProperty('$match'));
			expect(matchStage.$match).to.have.ownProperty('sectorId').which.has.ownProperty('$in').which.deep.equals(sectorIds);

			let lookupStage = aggregations.find(s => s.hasOwnProperty('$lookup'));
			expect(lookupStage.$lookup).to.have.ownProperty('from').which.to.be.a('string').which.equals('places');
			expect(lookupStage.$lookup).to.have.ownProperty('localField').which.to.be.a('string').which.equals('clinicIds');
			expect(lookupStage.$lookup).to.have.ownProperty('foreignField').which.to.be.a('string').which.equals('placeId');
			expect(lookupStage.$lookup).to.have.ownProperty('as').which.to.be.a('string').which.equals('clinics');

			//first project stage
			let projectStage = aggregations.filter(s => s.hasOwnProperty('$project'))[0];
			expect(projectStage.$project).to.have.ownProperty('sectorId');
			expect(projectStage.$project).to.have.ownProperty('clinics.name');
			expect(projectStage.$project).to.have.ownProperty('clinics.placeId');
			expect(projectStage.$project).to.have.ownProperty('clinics.description');

			//second project stage
			projectStage = aggregations.filter(s => s.hasOwnProperty('$project'))[1];
			expect(projectStage.$project.clinics.$filter).to.have.ownProperty('cond').which.has.ownProperty('$eq').which.deep.equal(['$$item.active', true]);

		});
	}

	function itShouldReturnAnOrderedResult() {
		it(`should return an empty array in the result`, () => {
			expect(resultingResult).to.be.an('array').that.is.not.empty;
		});

		it(`should return an first item that match first item in params`, () => {
			expect(resultingResult[0]).to.have.ownProperty('sectorId').that.is.equal(sectorIds[0]);
		});

		it(`should return a second item that match second item in params`, () => {
			expect(resultingResult[1]).to.have.ownProperty('sectorId').that.is.equal(sectorIds[1]);
		});
	}

	function itResultsInErrorMessage(message) {
		it(`results in error message containing "${message}"`, () => {
			expect(resultingError).to.have.property('message').which.contains(message);
		});
	}

	function itResultsInACollectionOfSectors() {
		it(`results in a collection of sectors`, () => {
			expect(resultingResult).to.deep.equals(expectedSectors);
		});
	}
});
