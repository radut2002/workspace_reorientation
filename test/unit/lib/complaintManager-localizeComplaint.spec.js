'use strict';

// Testing libraries
const chai = require('chai');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../loggerHelper');

// System under test
const complaintManager = require('../../../lib/complaintManager');
const sut = complaintManager.localizeComplaint;

const complaintWithExclusionBloc = {
    language: new Map([
        ['fr', {name: '1-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI1', 'CI2']}],
        ['fr-fr', {name: '1-fr-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
        ['en', {name: '1-en', longName: 'long name', shortName: 'shortName', specialMessage: 'special message', CIs: ['CI1', 'CI2']}]
    ]),
    exclusionBlocs: ['01'],
    complaintId: '00',
    limitedLicenseType: true
};

const complaintWithoutExclusionBloc ={
    language: new Map([
        ['fr', {name: '1-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
	    ['fr-fr', {name: '1-fr-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
        ['en', {name: '1-en', longName: 'long name', shortName: 'shortName', specialMessage: 'special message', CIs: ['CI', 'CI']}]
    ]),
    complaintId: '00',
    limitedLicenseType: true
};

const complaintWithExclusionBlocWithLangObj = {
    language: {
        'fr': {name: '1-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']},
	    'fr-fr': {name: '1-fr-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']},
        'en': {name: '1-en', longName: 'long name', shortName: 'shortName', specialMessage: 'special message', CIs: ['CI', 'CI']}
    },
    exclusionBlocs: ['01'],
    complaintId: '00',
    limitedLicenseType: true
};

const complaintWithoutExclusionBlocWithLangObj = {
    language: {
        'fr': {name: '1-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']},
        'fr-fr': {name: '1-fr-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']},
        'en': {name: '1-en', longName: 'long name', shortName: 'shortName', specialMessage: 'special message', CIs: ['CI', 'CI']}
    },
    complaintId: '00',
    limitedLicenseType: true
};

describe('complaintManager.localizeComplaint()', () => {

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 2 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(2);
	});

	let resultingComplaint;
    const locales = ['en', 'fr-fr', 'fr'];

    locales.forEach(locale => {
        describe(`normally, with exclusion block - language : Map - locale : ${locale}`, () => {
            beforeEach(() => {
                resultingComplaint = sut(complaintWithExclusionBloc, locale);
            });
    
            afterEach(() => {});
    
            /* `resultingResult` */
            _itShouldResultWithSomething();
            _itShouldResultWithAnObject();
            _itShouldResultWithIdAndTypeProperties(complaintWithExclusionBloc);
            _itShouldResultWithComplaintWithPropertyDeepEquals('exclusionBlocs', complaintWithExclusionBloc.exclusionBlocs);
            _itShouldResultWithLangSubProperties(complaintWithExclusionBloc.language.get(locale));
        });
    });

    locales.forEach(locale => {
        describe(`normally, without exclusion block - language : Map - locale : ${locale}`, () => {
            beforeEach(() => {
                resultingComplaint = sut(complaintWithoutExclusionBloc, locale);
            });
    
            afterEach(() => {});
    
            /* `resultingResult` */
            _itShouldResultWithSomething();
            _itShouldResultWithAnObject();
            _itShouldResultWithIdAndTypeProperties(complaintWithoutExclusionBloc);
            _itShouldResultWithComplaintWithPropertyDeepEquals('exclusionBlocs', []);
            _itShouldResultWithLangSubProperties(complaintWithoutExclusionBloc.language.get(locale));
        });
    });

    locales.forEach(locale => {
        describe(`normally, with exclusion block - language : Obj - locale : ${locale}`, () => {
            beforeEach(() => {
                resultingComplaint = sut(complaintWithExclusionBlocWithLangObj, locale);
            });
    
            afterEach(() => {});
    
            /* `resultingResult` */
            _itShouldResultWithSomething();
            _itShouldResultWithAnObject();
            _itShouldResultWithIdAndTypeProperties(complaintWithExclusionBlocWithLangObj);
            _itShouldResultWithComplaintWithPropertyDeepEquals('exclusionBlocs', complaintWithExclusionBlocWithLangObj.exclusionBlocs);
            _itShouldResultWithLangSubProperties(complaintWithExclusionBlocWithLangObj.language[locale]);
        });
    });

    locales.forEach(locale => {
        describe(`normally, without exclusion block - language : Obj - locale : ${locale}`, () => {
            beforeEach(() => {
                resultingComplaint = sut(complaintWithoutExclusionBlocWithLangObj, locale);
            });
    
            afterEach(() => {});
    
            /* `resultingResult` */
            _itShouldResultWithSomething();
            _itShouldResultWithAnObject();
            _itShouldResultWithIdAndTypeProperties(complaintWithoutExclusionBlocWithLangObj);
            _itShouldResultWithComplaintWithPropertyDeepEquals('exclusionBlocs', []);
            _itShouldResultWithLangSubProperties(complaintWithoutExclusionBlocWithLangObj.language[locale]);
        });
    });

    /* `resultingResult`*/
	function _itShouldResultWithSomething() {
		it(`should result with something`, () => {
			expect(resultingComplaint).to.exist;
		});
	}

	function _itShouldResultWithAnObject() {
		it(`should result with an object`, () => {
			expect(resultingComplaint).to.be.an('object');
		});
    }

    function _itShouldResultWithIdAndTypeProperties(complaint) {
        _itShouldResultWithComplaintWithProperty('complaintId', complaint.complaintId);
        _itShouldResultWithComplaintWithProperty('limitedLicenseType', complaint.limitedLicenseType);
    }
    
    function _itShouldResultWithLangSubProperties(language) {
        _itShouldResultWithComplaintWithProperty('name', language.name);
        _itShouldResultWithComplaintWithProperty('shortName', language.shortName);
        _itShouldResultWithComplaintWithProperty('longName', language.longName);
        _itShouldResultWithComplaintWithProperty('specialMessage', language.specialMessage);
        _itShouldResultWithComplaintWithPropertyDeepEquals('CIs', language.CIs);
    }

	function _itShouldResultWithComplaintWithProperty(property, value) {
		it(`should result with complaint having property '${property}'`, () => {
			expect(resultingComplaint).to.have.property(property).which.equals(value);
		});
    }
    
	function _itShouldResultWithComplaintWithPropertyDeepEquals(property, value) {
		it(`should result with complaint having property '${property}'`, () => {
			expect(resultingComplaint).to.have.property(property).which.deep.equals(value);
		});
	}
});
