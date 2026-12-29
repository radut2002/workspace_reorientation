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
const sut = require('../../../../lib/rdvManager').doesExistByClinicIdAndRdvTime;

describe('lib/rdvManager.js .doesExistByClinicIdAndRdvTime()', () => {
	let resultingError, resultingExist, clinicId, rdvTime, rdv;
	let tzid = "America/New_York";

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	describe('when nothing is found', () => {

		before(done => {
			stubDependencies();

			Rdv.findOne.callsFake((filter, projection, options, callback) => callback(null, null));

			sut(clinicId, rdvTime, tzid, (err, result) => {
				resultingError = err;
				resultingExist = result;
				done();
			});
		});

		after(restoresAllStubs);

		itShouldNotResultInAnError();
		itShouldCallFindOneOnce();

		firstArgHas3Params();
		// param 1 - arg 0
		itShouldMatchClinicId();
		firstArgRdvTimeHasAParam();
		// param 2 - arg 0
		matchedRdvShouldBeAnArray();
		itShouldMatchRdvTime();
		// param 3 - arg 0
		itShouldMatchDeleteParam();
		// param 1 - arg 1
		secondArgHasIdParam();
		// param 1 - arg 2
		thridArgIsAnObject();
		// param 1 - arg 3
		fourthArgIsAFunction();

		itShouldReturnFalse();

	});

	describe('when giving no `clinicId`', () => {

		before(done => {
			stubDependencies();
			clinicId = "";
			Rdv.findOne.callsFake((filter, projection, options, callback) => callback(null, null));

			sut(clinicId, rdvTime, tzid, (err, result) => {
				resultingError = err;
				resultingExist = result;
				done();
			});
		});

		after(restoresAllStubs);

		itShouldNotResultInAnError();
		itShouldCallFindOneOnce();

		firstArgHas3Params();
		// param 1 - arg 0
		itShouldMatchClinicId();
		firstArgRdvTimeHasAParam();
		// param 2 - arg 0
		matchedRdvShouldBeAnArray();
		itShouldMatchRdvTime();
		// param 3 - arg 0
		itShouldMatchDeleteParam();
		// param 1 - arg 1
		secondArgHasIdParam();
		// param 1 - arg 2
		thridArgIsAnObject();
		// param 1 - arg 3
		fourthArgIsAFunction();

		itShouldReturnFalse();

	});

	describe('when giving a non-array `rdvTime`', () => {

		before(done => {
			stubDependencies();
			rdvTime = "2019-06-25T21:00:00.000+00:00";
			Rdv.findOne.callsFake((filter, projection, options, callback) => callback(null, null));

			sut(clinicId, rdvTime, tzid, (err, result) => {
				resultingError = err;
				resultingExist = result;
				done();
			});
		});

		after(restoresAllStubs);

		itShouldNotResultInAnError();
		itShouldCallFindOneOnce();

		firstArgHas3Params();
		// param 1 - arg 0
		itShouldMatchClinicId();
		firstArgRdvTimeHasAParam();
		// param 2 - arg 0
		matchedRdvShouldBeAnArray();
		// param 3 - arg 0
		itShouldMatchDeleteParam();
		// param 1 - arg 1
		secondArgHasIdParam();
		// param 1 - arg 2
		thridArgIsAnObject();
		// param 1 - arg 3
		fourthArgIsAFunction();

		itShouldReturnFalse();

	});

	describe('when giving an empty `rdvTime`', () => {

		before(done => {
			stubDependencies();
			rdvTime = "";
			Rdv.findOne.callsFake((filter, projection, options, callback) => callback(null, null));

			sut(clinicId, rdvTime, tzid, (err, result) => {
				resultingError = err;
				resultingExist = result;
				done();
			});
		});

		after(restoresAllStubs);

		itShouldNotResultInAnError();
		itShouldCallFindOneOnce();

		firstArgHas3Params();
		// param 1 - arg 0
		itShouldMatchClinicId();
		firstArgRdvTimeHasAParam();
		// param 2 - arg 0
		matchedRdvShouldBeAnArray();
		// param 3 - arg 0
		itShouldMatchDeleteParam();
		// param 1 - arg 1
		secondArgHasIdParam();
		// param 1 - arg 2
		thridArgIsAnObject();
		// param 1 - arg 3
		fourthArgIsAFunction();

		itShouldReturnFalse();

	});

	describe('when a rdv is found', () => {

		before(done => {
			stubDependencies();

			Rdv.findOne.callsFake((filter, projection, options, callback) => callback(null, rdv));

			sut(clinicId, rdvTime, tzid, (err, result) => {
				resultingError = err;
				resultingExist = result;
				done();
			});
		});

		after(restoresAllStubs);

		itShouldNotResultInAnError();
		itShouldCallFindOneOnce();

		firstArgHas3Params();
		// param 1 - arg 0
		itShouldMatchClinicId();
		firstArgRdvTimeHasAParam();
		// param 2 - arg 0
		matchedRdvShouldBeAnArray();
		itShouldMatchRdvTime();
		// param 3 - arg 0
		itShouldMatchDeleteParam();
		// param 1 - arg 1
		secondArgHasIdParam();
		// param 1 - arg 2
		thridArgIsAnObject();
		// param 1 - arg 3
		fourthArgIsAFunction();

		itShouldReturnTrue();

	});

	// error thrown
	describe('when an error is thrown by `findOne`', () => {

		before(done => {
			stubDependencies();

			Rdv.findOne.callsFake((filter, projection, options, callback) => callback(new Error('An error occured'), null));

			sut(clinicId, rdvTime, tzid, (err, result) => {
				resultingError = err;
				resultingExist = result;
				done();
			});
		});

		after(restoresAllStubs);

		if('should return an error', () => {
			expect(resultingError).to.be.instanceOf(Error).which.has.property('message', 'An error occured');
		});
		itShouldCallFindOneOnce();

		firstArgHas3Params();
		// param 1 - arg 0
		itShouldMatchClinicId();
		firstArgRdvTimeHasAParam();
		// param 2 - arg 0
		matchedRdvShouldBeAnArray();
		itShouldMatchRdvTime();
		// param 3 - arg 0
		itShouldMatchDeleteParam();
		// param 1 - arg 1
		secondArgHasIdParam();
		// param 1 - arg 2
		thridArgIsAnObject();
		// param 1 - arg 3
		fourthArgIsAFunction();

	});

	function stubDependencies() {
		clinicId = '00';
		rdvTime = [
			"2019-06-25T21:00:00.000+00:00",
			"2019-06-26T21:00:00.000+00:00",
			"2019-06-27T21:00:00.000+00:00"
		];
		rdv = {
			_id: "5d14a693599d4d37cb9872c2"
		};

		sinon.stub(Rdv, 'findOne').callsFake((filter, projection, options, callback) => callback(null, rdv));
	}

	function restoresAllStubs() {
		Rdv.findOne.restore();
	}

	function itShouldNotResultInAnError() {
		it('should not result in an error', () => {
			expect(resultingError).to.be.null;
		});
	}

	function itShouldCallFindOneOnce() {
		it('should call `findOne`once', () => {
			expect(Rdv.findOne).to.have.been.calledOnce;
		});
	}

	function firstArgHas3Params() {
		it('should call findOne with 3 params in the first arg', () => {
			expect(Rdv.findOne.getCall(0).args[0]).to.have.property('idClinic');
			expect(Rdv.findOne.getCall(0).args[0]).to.have.property('rdvTime');
			expect(Rdv.findOne.getCall(0).args[0]).to.have.property('deleted');
		});
	}

	function itShouldMatchClinicId() {
		it('should match `clinicId`', () => {
			expect(Rdv.findOne.getCall(0).args[0].idClinic).to.equal(clinicId);
		});
	}

	function firstArgRdvTimeHasAParam() {
		it('should have a `$in` param inside the `rdvTime` in the first arg of `findOne`', () => {
			expect(Rdv.findOne.getCall(0).args[0].rdvTime).to.have.property('$in');
		});
	}

	function matchedRdvShouldBeAnArray() {
		it('should call findOnw with an array of rdvTime', () => {
			expect(Rdv.findOne.getCall(0).args[0].rdvTime.$in).to.be.an('Array');
		});
	}

	function itShouldMatchRdvTime() {
		it('should match the `rdvTime`', () => {
			expect(Rdv.findOne.getCall(0).args[0].rdvTime.$in).to.has.lengthOf(rdvTime.length);
		});
	}

	function itShouldMatchDeleteParam() {
		it('should match the `deleted` param', () => {
			expect(Rdv.findOne.getCall(0).args[0].deleted).to.be.false;
		});
	}

	function secondArgHasIdParam() {
		it('should call findOne with `_id` param in the second arg', () => {
			expect(Rdv.findOne.getCall(0).args[1]).to.have.property('_id');
		});
	}

	function thridArgIsAnObject() {
		it('should call findOne with a function in third arg', () => {
			expect(Rdv.findOne.getCall(0).args[2]).to.be.a('Object');
		});
	}

	function fourthArgIsAFunction() {
		it('should call findOne with a function in fourth arg', () => {
			expect(Rdv.findOne.getCall(0).args[3]).to.be.a('Function');
		});
	}

	function itShouldReturnFalse() {
		it('should return false', () => {
			expect(resultingExist).to.be.false;
		});
	}

	function itShouldReturnTrue() {
		it('should return true', () => {
			expect(resultingExist).to.be.true;
		});
	}

});
