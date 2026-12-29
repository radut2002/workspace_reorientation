'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');

// System under test
require('../../../../lib/db');
const Rdv = require('mongoose').model('Rdv');
const sut = require('../../../../lib/rdvManager').isAppointmentLimitReachForClinicIdAndRdvTime;

describe('lib/rdvManager.js .doesExistByClinicIdAndRdvTime()', () => {
	let resultingError, resultingResult, clinicId, rdvTime, rdvs, error;
	let tzid = "America/New_York";
	let nbrAppointementAllowed = 2;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	// error thrown
	describe(`when 'Rdv.find' returns an error`, () => {

		before(done => {
			stubDependencies();
			error = new Error('Some `Rdv.find` error.')
			Rdv.find.callsFake((filter, projection, options, callback) => callback(error, null));

			sut(clinicId, rdvTime, tzid, nbrAppointementAllowed, (err, result) => {
				resultingError = err;
				resultingResult = result;
				done();
			});
		});

		after(restoresAllStubs);

		// `Rdv.find`
		itShouldCallFindNormally();

		// `resultingError`
		itShouldResultWithError();

		// `resultingResult`
		itShouldNotResultWithResult();
	});

	describe(`when 'Rdv.find' returns empty result`, () => {

		before(done => {
			stubDependencies();
			rdvs = [];
			Rdv.find.callsFake((filter, projection, options, callback) => callback(null, rdvs));

			sut(clinicId, rdvTime, tzid, nbrAppointementAllowed, (err, result) => {
				resultingError = err;
				resultingResult = result;
				done();
			});
		});

		after(restoresAllStubs);

		// `Rdv.find`
		itShouldCallFindNormally();

		// `resultingError`
		itShouldNotResultInError();

		// `resultingResult`
		itShouldResultCorrectly(false);
	});

	describe(`when 'Rdv.find' returns more than allowed appointements result`, () => {

		before(done => {
			stubDependencies();
			rdvs.push({
				_id: "5d14a693599d4d37cb9872d4"
			});
			Rdv.find.callsFake((filter, projection, options, callback) => callback(null, rdvs));

			sut(clinicId, rdvTime, tzid, nbrAppointementAllowed, (err, result) => {
				resultingError = err;
				resultingResult = result;
				done();
			});
		});

		after(restoresAllStubs);

		// `Rdv.find`
		itShouldCallFindNormally();

		// `resultingError`
		itShouldNotResultInError();

		// `resultingResult`
		itShouldResultCorrectly(true);
	});

	describe(`when 'Rdv.find' returns less than allowed appointements result`, () => {

		before(done => {
			stubDependencies();

			Rdv.find.callsFake((filter, projection, options, callback) => callback(null, rdvs));

			sut(clinicId, rdvTime, tzid, nbrAppointementAllowed, (err, result) => {
				resultingError = err;
				resultingResult = result;
				done();
			});
		});

		after(restoresAllStubs);

		// `Rdv.find`
		itShouldCallFindNormally();

		// `resultingError`
		itShouldNotResultInError();

		// `resultingResult`
		itShouldResultCorrectly(false);
	});

	function stubDependencies() {
		clinicId = 'xx';
		rdvTime = "2019-06-26T21:00:00.000+00:00";

		rdvs = [{
			_id: "5d14a693599d4d37cb9872c2"
		}];

		sinon.stub(Rdv, 'find').callsFake((filter, projection, options, callback) => callback(null, rdvs));
	}

	function restoresAllStubs() {
		Rdv.find.restore();
	}

	// `Rdv.find`

	function itShouldCallFindNormally() {
		it(`should call 'Rdv.find' once`, () => {
			expect(Rdv.find).to.have.been.calledOnce;
		});
		it(`should call 'Rdv.findOne' with 4 arguments`, () => {
			expect(Rdv.find.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'Rdv.findOne' matching type arguments`, () => {
			expect(Rdv.find).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
	}

	// `resultingError`

	function itShouldNotResultInError() {
		it(`should not result in an error`, () => {
			expect(resultingError).to.not.exist;
		});
	}

	function itShouldResultWithError() {
		it(`should result in an error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with error message`, () => {
			expect(resultingError.message).to.deep.equal(error.message);
		});
	}

	// `resultingResult`

	function itShouldNotResultWithResult() {
		it('should not result with something', () => {
			expect(resultingResult).to.not.exist;
		});
	}

	function itShouldResultCorrectly(value) {
		it(`should result with a value of '${value}'`, () => {
			expect(resultingResult).to.equal(value);
		});
	}
});
