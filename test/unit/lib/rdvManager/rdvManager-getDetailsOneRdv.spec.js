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
require('../../../../lib/db');
const mongoose = require('mongoose');
const Rdv = mongoose.model('Rdv');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');

// System under test
const sut = require('../../../../lib/rdvManager').getDetailsOneRdv;

describe('rdvManager.getDetailsOneRdv()', () => {
	let idPatient, rdvs, mockAggregate, error, resultingError, resultingResult;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	describe(`when 'Rdv.aggregate' returns null rdvs`, () => {
		before((done) => {
			stubDependencies();

			rdvs = null;
			mockAggregate.exec = (callback) => callback(null, rdvs);
			Rdv.aggregate.returns(mockAggregate);

			sut(
				idPatient,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Rdv.aggregate`
		itShouldCallRdvAggregateNormally();
		
		// `resultingResult`
		itShouldReturnNullResult();

		// `resultingError`
		itshouldNotReturnAnError();
	});

	describe(`when 'Rdv.aggregate' returns an array of empty rdv`, () => {
		before((done) => {
			stubDependencies();

			rdvs = [];
			mockAggregate.exec = (callback) => callback(null, rdvs);
			Rdv.aggregate.returns(mockAggregate);

			sut(
				idPatient,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Rdv.aggregate`
		itShouldCallRdvAggregateNormally();
		
		// `resultingResult`
		itShouldReturnNullResult();

		// `resultingError`
		itshouldNotReturnAnError();
	});

	describe(`when 'Rdv.aggregate' returns an error`, () => {
		before((done) => {
			stubDependencies();

			error = new Error(`Some 'Rdv.aggregate' error`);
			mockAggregate.exec = (callback) => callback(error, null);
			Rdv.aggregate.returns(mockAggregate);

			sut(
				idPatient,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Rdv.aggregate`
		itShouldCallRdvAggregateNormally();
		
		// `resultingResult`
		itShouldReturnNoResult();

		// `resultingError`
		itShouldReturnAnError();
	});

	describe(`when 'Rdv.aggregate' returns rdvs without property 'interactionEvents'`, () => {
		before((done) => {
			stubDependencies();

			delete rdvs[0].interactionEvents;
			mockAggregate.exec = (callback) => callback(null, rdvs);
			Rdv.aggregate.returns(mockAggregate);

			sut(
				idPatient,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Rdv.aggregate`
		itShouldCallRdvAggregateNormally();
		
		// `resultingResult`
		const resultProps = ['idPatient', 'rdvTime', 'rdvComplaint', 'complaint', 'rdvStatus', 'idClinic', 'placeDetails', 'localizedComplaint', 'localizedStatus'];
		itShouldReturnResult(resultProps);

		// `resultingError`
		itshouldNotReturnAnError();
	});

	describe(`when 'Rdv.aggregate' returns rdvs without property 'interactionUsers'`, () => {
		before((done) => {
			stubDependencies();

			delete rdvs[0].interactionUsers;
			mockAggregate.exec = (callback) => callback(null, rdvs);
			Rdv.aggregate.returns(mockAggregate);

			sut(
				idPatient,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Rdv.aggregate`
		itShouldCallRdvAggregateNormally();
		
		// `resultingResult`
		const resultProps = ['idPatient', 'rdvTime', 'rdvComplaint', 'complaint', 'rdvStatus', 'interactionEvents', 'idClinic', 'placeDetails', 'localizedComplaint', 'localizedStatus'];
		itShouldReturnResult(resultProps);
		it(`should result with 'interactionEvents' having no inside 'user' property`, () => {
			expect(resultingResult.interactionEvents.taken).to.not.have.property('user');
			expect(resultingResult.interactionEvents.arrived).to.not.have.property('user');
		});

		// `resultingError`
		itshouldNotReturnAnError();
	});

	describe(`when 'Rdv.aggregate' returns rdvs with empty property 'interactionUsers'`, () => {
		before((done) => {
			stubDependencies();

			rdvs[0].interactionUsers = [];
			mockAggregate.exec = (callback) => callback(null, rdvs);
			Rdv.aggregate.returns(mockAggregate);

			sut(
				idPatient,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Rdv.aggregate`
		itShouldCallRdvAggregateNormally();
		
		// `resultingResult`
		const resultProps = ['idPatient', 'rdvTime', 'rdvComplaint', 'complaint', 'rdvStatus', 'interactionEvents', 'idClinic', 'placeDetails', 'localizedComplaint', 'localizedStatus'];
		itShouldReturnResult(resultProps);
		it(`should result with 'interactionEvents' having no inside 'user' property`, () => {
			expect(resultingResult.interactionEvents.taken).to.not.have.property('user');
			expect(resultingResult.interactionEvents.arrived).to.not.have.property('user');
		});

		// `resultingError`
		itshouldNotReturnAnError();
	});

	describe(`when 'Rdv.aggregate' returns rdvs with null property 'complaint'`, () => {
		before((done) => {
			stubDependencies();

			rdvs[0].complaint = null;
			mockAggregate.exec = (callback) => callback(null, rdvs);
			Rdv.aggregate.returns(mockAggregate);

			sut(
				idPatient,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Rdv.aggregate`
		itShouldCallRdvAggregateNormally();
		
		// `resultingResult`
		const resultProps = ['idPatient', 'rdvTime', 'rdvComplaint', 'rdvStatus', 'interactionEvents', 'idClinic', 'placeDetails', 'localizedComplaint', 'localizedStatus'];
		itShouldReturnResult(resultProps);
		it(`should result with 'interactionEvents' having 'user' property`, () => {
			expect(resultingResult.interactionEvents.taken).to.have.property('user');
			expect(resultingResult.interactionEvents.arrived).to.have.property('user');
		});
		it(`should result with 'localizedComplaint' having 'user' property`, () => {
			expect(resultingResult.localizedComplaint).to.deep.equal(rdvs[0].rdvComplaint);
		});
		
		// `resultingError`
		itshouldNotReturnAnError();
	});

	describe(`when 'Rdv.aggregate' returns rdvs with empty property 'complaint.language'`, () => {
		before((done) => {
			stubDependencies();

			rdvs[0].complaint.language = [];
			mockAggregate.exec = (callback) => callback(null, rdvs);
			Rdv.aggregate.returns(mockAggregate);

			sut(
				idPatient,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Rdv.aggregate`
		itShouldCallRdvAggregateNormally();
		
		// `resultingResult`
		const resultProps = ['idPatient', 'rdvTime', 'rdvComplaint', 'rdvStatus', 'interactionEvents', 'idClinic', 'placeDetails', 'localizedComplaint', 'localizedStatus'];
		itShouldReturnResult(resultProps);
		it(`should result with 'interactionEvents' having 'user' property`, () => {
			expect(resultingResult.interactionEvents.taken).to.have.property('user');
			expect(resultingResult.interactionEvents.arrived).to.have.property('user');
		});
		it(`should result with 'localizedComplaint' having 'user' property`, () => {
			expect(resultingResult.localizedComplaint).to.deep.equal(rdvs[0].rdvComplaint);
		});
		
		// `resultingError`
		itshouldNotReturnAnError();
	});

	describe('usually', () => {
		before((done) => {
			stubDependencies();

			sut(
				idPatient,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `Rdv.aggregate`
		itShouldCallRdvAggregateNormally();
		
		// `resultingResult`
		const resultProps = ['idPatient', 'rdvTime', 'rdvComplaint', 'complaint', 'rdvStatus', 'idClinic', 'interactionEvents', 'placeDetails', 'localizedComplaint', 'localizedStatus'];
		itShouldReturnResult(resultProps);
		it(`should result with empty 'interactionEvents' having 'user' property`, () => {
			expect(resultingResult.interactionEvents.taken).to.have.property('user');
			expect(resultingResult.interactionEvents.arrived).to.have.property('user');
		});

		// `resultingError`
		itshouldNotReturnAnError();
	});

	function stubDependencies() {
		idPatient = '12345678';
		rdvs = [{
			idPatient: idPatient,
			rdvTime: '2014-11-01T16:00:00.000Z',
			rdvComplaint: 'some complaint',
			rdvStatus: 'seen',
			suspectedCovid: null,
			complaint: {
				complaintId: 1204,
				language: {
					'fr': { name: 'some complaint name fr' },
					'en': { name: 'some complaint name en' },
				},
			},
			idClinic: 'aa',
			placeDetails: {
				name: 'some clinic',
				description: 'some clinic'
			},
			interactionUsers: {
				arrived: [{ user: { lastName: 'agent clinique last name', firstName: 'agent clinique first name' } }],
				taken: [{ user: { lastName: 'rdv taker last name', firstName: 'rdv taker first name' } }]
			},
			interactionEvents: {
				arrived: [{ time: 'ARRIVED DATE TIME' }],
				seen: [],
				cancelled: [],
				removed: [],
				taken: [{ time: 'RDV TAKEN DATE TIME' }]
			}
		}];

		mockAggregate = {
			exec: (callback) => callback(null, rdvs)
		}

		sinon.stub(Rdv, 'aggregate').returns(mockAggregate);
	}

	function restoresAllStubs() {
		Rdv.aggregate.restore();
	}

	// `Rdv.aggregate`

	function itShouldCallRdvAggregateNormally() {
		it(`should call 'Rdv.aggregate' once`, () => {
			expect(Rdv.aggregate).to.have.been.calledOnce;
		});
		it(`should call 'Rdv.aggregate' with 1 argument`, () => {
			expect(Rdv.aggregate.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'Rdv.aggregate' with type matched argument`, () => {
			expect(Rdv.aggregate).to.have.been.calledWith(
				sinon.match.array
			);
		});
		it(`should call 'Rdv.aggregate' with matching 'idPatient'`, () => {
			expect(Rdv.aggregate.getCall(0).args[0][0]).to.have.property('$match').which.has.property('idPatient').which.deep.equals(idPatient);
		});
	}

	
	// `resultingResult`

	function itShouldReturnResult(resultProps) {
		it(`should return a result`, () => {
			expect(resultingResult).to.exist;
		});
		resultProps.forEach(prop => {
			it(`should result with defined property '${prop}'`, () => {
				expect(resultingResult).to.have.property(prop).which.exist;
			});
		});
		it(`should result with defined property 'suspectedCovid'`, () => {	// Suspected COVID value can be null
			expect(resultingResult).to.have.property('suspectedCovid');
		});
		it(`should result with defined property 'localizedStatus'`, () => {
			expect(resultingResult.localizedStatus).to.deep.equal(i18n.__('_COMMON_RV_STATUS_SEEN'));
		});
	}

	function itShouldReturnNullResult() {
		it(`should return null as result`, () => {
			expect(resultingResult).to.be.null;
		});
	}

	function itShouldReturnNoResult() {
		it(`should return no result`, () => {
			expect(resultingResult).to.not.exist;
		});
	}


	// `resultingError`

	function itShouldReturnReorError(errorCode, errorStatus) {
		it('should return an error', () => {
			expect(resultingError).to.exist;
		});
		it(`should return a REOR error`, () => {
			expect(resultingError).is.instanceOf(ReorientationError);
		});
		it(`should return REOR error with '${errorCode}' error code`, () => {
			expect(resultingError.code).to.deep.equal(errorCode);
		});
		it(`should return REOR error with message containing 'idPatient'`, () => {
			expect(resultingError.message).to.include(idPatient);
		});
		it(`should return REOR error with localizedMessage containing 'idPatient'`, () => {
			expect(resultingError.localizedMessage).to.include(idPatient);
		});
		it(`should return REOR error with localizedMessage containing 'idPatient'`, () => {
			expect(resultingError.status).to.equal(errorStatus)
		});
	}

	function itShouldReturnAnError() {
		it('should return an error', () => {
			expect(resultingError).to.exist;
		});
		it(`should return a basic error`, () => {
			expect(resultingError).is.instanceOf(Error);
		});
		it(`should return an error message`, () => {
			expect(resultingError.message).to.deep.equal(error.message);
		});
	}

	function itshouldNotReturnAnError() {
		it('does not result in an error', () => {
			expect(resultingError).to.not.exist;
		});
	}
});
