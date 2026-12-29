'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../loggerHelper');

// System under test
const Complaint = require('mongoose').model('Complaint');
const complaintManager = require('../../../lib/complaintManager');
const sut = complaintManager.getLocalizedComplaintNames;

const complaintWithLang = [
	{
		language: new Map([
			['fr', {name: '1-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
			['fr-fr', {name: '1-fr-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
			['en', {name: '1-en', longName: 'long name', shortName: 'shortName', specialMessage: 'special message', CIs: ['CI', 'CI']}]
		]),
		exclusionBlocs: [1],
		complaintId: 0
	}
];

const complaintsWithLang = [
	{
		language: new Map([
			['fr', {name: '1-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
			['fr-fr', {name: '1-fr-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
			['en', {name: '1-en', longName: 'long name', shortName: 'shortName', specialMessage: 'special message', CIs: ['CI', 'CI']}]
		]),
		exclusionBlocs: [1],
		complaintId: 0
	},
	{
		language: new Map([
			['fr', {name: '1-fr', longName: 'nom long 2', shortName: 'nomCourt2', specialMessage: 'message special 2', CIs: ['CI', 'CI']}],
			['fr-fr', {name: '1-fr-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
			['en', {name: '1-en', longName: 'long name 2', shortName: 'shortName2', specialMessage: 'special message 2', CIs: ['CI', 'CI']}]
		]),
		exclusionBlocs: [2],
		complaintId: 1
	}
];

const complaintsWithMissingLang = [
	{
		language: new Map([
			['fr', {name: '1-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
			['fr-fr', {name: '1-fr-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
			['en', {name: '1-en', longName: 'long name', shortName: 'shortName', specialMessage: 'special message', CIs: ['CI', 'CI']}]
		]),
		exclusionBlocs: [1],
		complaintId: 0
	},
	{
		language: new Map([
			['fr', {name: '1-fr', longName: 'nom long 2', shortName: 'nomCourt2', specialMessage: 'message special 2', CIs: ['CI', 'CI']}],
			['en', {name: '1-en', longName: 'long name 2', shortName: 'shortName2', specialMessage: 'special message 2', CIs: ['CI', 'CI']}]
		]),
		exclusionBlocs: [2],
		complaintId: 1
	}
];

const complaintWithoutLang = [
	{
		language: new Map(),
		exclusionBlocs: [3],
		complaintId: 2
	}
];

const emptyComplaint = [
	{
		language: new Map(),
		exclusionBlocs: [3],
		complaintId: 2
	}
];

describe('complaintManager.getLocalizedComplaintNames()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 2 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(2);
	});

	let resultingError, resultingComplaints, error;
	const locales = ['en', 'fr-fr', 'fr'];

	locales.forEach(locale => {
		describe(`when 'Complaint.find()' raises an error - locale : ${locale}`, () => {
			beforeEach(done => {
				stubDependencies();
	
				error = new Error('Some error');
	
				Complaint.find.callsFake((query, select, sort, callback) => callback(error));

				sut(locale, (err, result) => {
					resultingError = err;
					resultingComplaints = result;
					done();
				});
			});
	
			afterEach(restoreAllStubs);
	
			/* `Complaint.find` */
			itShouldCallComplaintFindNormally();
	
			/* `resultingResult` */
			itShouldNotResultInResult();
	
			/* `resultingError` */
			itShouldResultInError();
		});
	});

	locales.forEach(locale => {
		describe(`normally, with one complaint - locale : ${locale}`, () => {
			beforeEach(done => {
				stubDependencies();

				Complaint.find.callsFake((query, select, sort, callback) => callback(null, complaintWithLang));
				sut(locale, (err, result) => {
					resultingError = err;
					resultingComplaints = result;
					done();
				});
			});
	
			afterEach(restoreAllStubs);
	
			/* `Complaint.find` */
			itShouldCallComplaintFindNormally();
	
			/* `resultingResult` */
			itShouldCorrectlyResult(complaintWithLang, locale);
	
			/* `resultingError` */
			itShouldNotResultInError();
		});
	});

	locales.forEach(locale => {
		describe(`normally, with multiple complaints - locale : ${locale}`, () => {
			beforeEach(done => {
				stubDependencies();

				Complaint.find.callsFake((query, select, sort, callback) => callback(null, complaintsWithLang));

				sut(locale, (err, result) => {
					resultingError = err;
					resultingComplaints = result;
					done();
				});
			});
	
			afterEach(restoreAllStubs);
	
			/* `Complaint.find` */
			itShouldCallComplaintFindNormally();
	
			/* `resultingResult` */
			itShouldCorrectlyResult(complaintsWithLang, locale);
	
			/* `resultingError` */
			itShouldNotResultInError();
		});
	});

	locales.forEach(locale => {
		describe(`normally, with multiple complaints but some are missing lang - locale : ${locale}`, () => {
			beforeEach(done => {
				stubDependencies();

				Complaint.find.callsFake((query, select, sort, callback) => callback(null, complaintsWithMissingLang));
				sut(locale, (err, result) => {
					resultingError = err;
					resultingComplaints = result;
					done();
				});
			});
	
			afterEach(restoreAllStubs);
	
			/* `Complaint.find` */
			itShouldCallComplaintFindNormally();
	
			/* `resultingResult` */
			if (locale != 'fr-fr') {
				itShouldCorrectlyResult(complaintsWithMissingLang, locale);
			} else {
				_itShouldResultWithSomething();
				_itShouldResultWithAnArray();
				_itShouldResultWithComplaintLengthOf(1);
			}
	
			/* `resultingError` */
			itShouldNotResultInError();
		});
	});

	locales.forEach(locale => {
		describe(`normally, with complaint without language - locale : ${locale}`, () => {
			beforeEach(done => {
				stubDependencies();

				Complaint.find.callsFake((query, select, sort, callback) => callback(null, complaintWithoutLang));

				sut(locale, (err, result) => {
					resultingError = err;
					resultingComplaints = result;
					done();
				});
			});
	
			afterEach(restoreAllStubs);
	
			/* `Complaint.find` */
			itShouldCallComplaintFindNormally();
	
			/* `resultingResult` */
			itShouldResultWithEmpty();
	
			/* `resultingError` */
			itShouldNotResultInError();
		});
	});

	locales.forEach(locale => {
		describe(`normally, with no complaint - locale : ${locale}`, () => {
			beforeEach(done => {
				stubDependencies();

				Complaint.find.callsFake((query, select, sort, callback) => callback(null, emptyComplaint));

				sut(locale, (err, result) => {
					resultingError = err;
					resultingComplaints = result;
					done();
				});
			});
	
			afterEach(restoreAllStubs);
	
			/* `Complaint.find` */
			itShouldCallComplaintFindNormally();
	
			/* `resultingResult` */
			itShouldResultWithEmpty();
	
			/* `resultingError` */
			itShouldNotResultInError();
		});
	});

	function stubDependencies() {
		sinon.stub(Complaint, 'find');
	}

	function restoreAllStubs() {
		Complaint.find.restore();
	}


	/* `Complaint.find` */
	function itShouldCallComplaintFindNormally() {
		_itShouldCallComplaintFindOnce();
		_itShouldCallComplaintFindWithOneParam();
	}

	function _itShouldCallComplaintFindOnce() {
		it(`Should call 'Complaint.find' once`, () => {
			expect(Complaint.find).to.have.been.calledOnce;
		});
	}

	function _itShouldCallComplaintFindWithOneParam() {
		it(`Should call 'Complaint.find' with one param`, () => {
			expect(Complaint.find.args).to.have.lengthOf(1);
		});
	}

	/* `resultingResult`*/
	function itShouldCorrectlyResult(complaints, locale) {
		_itShouldResultWithSomething();
		_itShouldResultWithAnArray();
		_itShouldResultWithComplaintLengthOf(complaints.length);
		complaints.forEach((comp, i) => {
			_itShouldResultWithComplaintWithProperty(i, 'complaintId', comp.complaintId);
			_itShouldResultWithComplaintWithProperty(i, 'name', comp.language.get(locale).name);
		})
	}

	function itShouldResultWithEmpty() {
		_itShouldResultWithSomething();
		_itShouldResultWithAnArray();
		_itShouldResultWithComplaintLengthOf(0);
	}

	function itShouldNotResultInResult() {
		it(`should result nothing`, () => {
			expect(resultingComplaints).to.be.undefined;
		});
	}

	function _itShouldResultWithSomething() {
		it(`should result with something`, () => {
			expect(resultingComplaints).to.exist;
		});
	}

	function _itShouldResultWithAnArray() {
		it(`should result with an array`, () => {
			expect(resultingComplaints).to.be.an('array');
		});
	}

	function _itShouldResultWithComplaintLengthOf(len) {
		it(`should result with '${len}' complaints`, () => {
			expect(resultingComplaints).to.have.lengthOf(len);
		});
	}

	function _itShouldResultWithComplaintWithProperty(index, property, value) {
		it(`should result with complaint having property '${property}'`, () => {
			expect(resultingComplaints[index]).to.have.property(property).which.equals(value);
		});
	}

	/* `resultingError` */
	function itShouldNotResultInError() {
		it(`should not result in an error`, () => {
			expect(resultingError).to.be.null;
		});
	}

	function itShouldResultInError() {
		it(`should result in an error`, () => {
			expect(resultingError).to.exist;
		});
	}
});
