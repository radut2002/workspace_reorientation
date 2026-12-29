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
require('../../../lib/db');
const Complaint = require('mongoose').model('Complaint');
const complaintManager = require('../../../lib/complaintManager');
const sut = complaintManager.getLocalizedComplaints;

const complaintWithLang = [
	{
		language: new Map([
			['fr', {name: '1-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
			['fr-fr', {name: '1-fr-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
			['en', {name: '1-en', longName: 'long name', shortName: 'shortName', specialMessage: 'special message', CIs: ['CI', 'CI']}]
		]),
		exclusionBlocs: ['01'],
		complaintId: '00'
	}
];

const complaintsWithLang = [
	{
		language: new Map([
			['fr', {name: '1-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
			['fr-fr', {name: '1-fr-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
			['en', {name: '1-en', longName: 'long name', shortName: 'shortName', specialMessage: 'special message', CIs: ['CI', 'CI']}]
		]),
		exclusionBlocs: ['01'],
		complaintId: '00'
	},
	{
		language: new Map([
			['fr', {name: '1-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
			['fr-fr', {name: '1-fr-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
			['en', {name: '1-en', longName: 'long name ', shortName: 'shortName', specialMessage: 'special message', CIs: ['CI', 'CI']}]
		]),
		exclusionBlocs: ['02'],
		complaintId: '01'
	}
];

const complaintWithoutLang = [
	{
		language: new Map(),
		exclusionBlocs: ['03'],
		complaintId: '02'
	}
];

const emptyComplaint = [
	{
		language: new Map(),
		exclusionBlocs: ['03'],
		complaintId: '02'
	}
];

describe('complaintManager.getLocalizedComplaints()', () => {
	beforeEach(() => {
		loggerHelper.stub();
	});

	afterEach(() => {
		loggerHelper.restore();
	});

	it('is a 2 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(2);
	});

	let resultingError, resultingComplaints;
	const locales = ['en', 'fr-fr', 'fr'];

	locales.forEach(locale => {
		describe(`normally, with one complaint - locale : ${locale}`, () => {
			beforeEach(done => {
				stubDependencies();
	
				Complaint.find.callsFake((query, select, sort, callback)  => callback(null, complaintWithLang));
	
				sut(locale, (err, result) => {
					resultingError = err;
					resultingComplaints = result;
					done();
				});
			});
	
			afterEach(restoresAllStubs);
			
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
	
				Complaint.find.callsFake((query, select, sort, callback)  => callback(null, complaintsWithLang));
	
				sut(locale, (err, result) => {
					resultingError = err;
					resultingComplaints = result;
					done();
				});
			});
	
			afterEach(restoresAllStubs);
			
			/* `Complaint.find` */
			itShouldCallComplaintFindNormally();
	
			/* `resultingResult` */
			itShouldCorrectlyResult(complaintsWithLang, locale);
	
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
	
			afterEach(restoresAllStubs);
			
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
	
			afterEach(restoresAllStubs);
			
			/* `Complaint.find` */
			itShouldCallComplaintFindNormally();
	
			/* `resultingResult` */
			itShouldResultWithEmpty();
	
			/* `resultingError` */
			itShouldNotResultInError();
		});
	});
	
	locales.forEach(locale => {
		describe(`when 'Complaint.find' errors - locale : ${locale}`, () => {
			beforeEach(done => {
				stubDependencies();
	
				Complaint.find.callsFake((query, select, sort, callback) => callback(new Error('some error')));
	
				sut(locale, (err, result) => {
					resultingError = err;
					resultingComplaints = result;
					done();
				});
			});
	
			afterEach(restoresAllStubs);
			
			/* `Complaint.find` */
			itShouldCallComplaintFindNormally();
	
			/* `resultingResult` */
			itShouldNotResultInResult();
	
			/* `resultingError` */
			itShouldResultInError();
		});
	});

    function stubDependencies() {
        sinon.stub(Complaint, 'find');
	}
    
    function restoresAllStubs() {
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
			_itShouldResultWithComplaintWithProperty(i, 'exclusionBlocs', comp.exclusionBlocs);
			_itShouldResultWithComplaintWithProperty(i, 'name', comp.language.get(locale).name);
			_itShouldResultWithComplaintWithProperty(i, 'longName', comp.language.get(locale).longName);
			_itShouldResultWithComplaintWithProperty(i, 'shortName', comp.language.get(locale).shortName);
			_itShouldResultWithComplaintWithProperty(i, 'shortName', comp.language.get(locale).shortName);
			_itShouldResultWithComplaintWithProperty(i, 'specialMessage', comp.language.get(locale).specialMessage);
			_itShouldResultWithComplaintWithProperty(i, 'CIs', comp.language.get(locale).CIs);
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