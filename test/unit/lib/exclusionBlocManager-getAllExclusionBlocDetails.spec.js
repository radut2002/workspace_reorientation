'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../loggerHelper');
const logger = require('../../../lib/logger');

// System under test
require('../../../lib/db');
const Exclusion_bloc = require('mongoose').model('Exclusion_bloc');
const exclusionBlocManager = require('../../../lib/exclusionBlocManager');
const sut = exclusionBlocManager.getAllExclusionBlockDetails;

const exclusionBlocsWithoutComplaints = [
	{
		blocId: '01',
		language: new Map([
			['fr', {name: '1-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
			['fr-fr', {name: '1-fr-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
			['en', {name: '1-en', longName: 'long name', shortName: 'shortName', specialMessage: 'special message', CIs: ['CI', 'CI']}]
		])
	},
	{
		blocId: '02',
		language: new Map([
			['fr', {name: '2-fr', longName: 'nom long2', shortName: 'nomCourt2', specialMessage: 'message special2', CIs: ['CI', 'CI']}],
			['fr-fr', {name: '2-fr-fr', longName: 'nom long2', shortName: 'nomCourt2', specialMessage: 'message special2', CIs: ['CI', 'CI']}],
			['en', {name: '2-en', longName: 'long name2', shortName: 'shortName2', specialMessage: 'special message2', CIs: ['CI', 'CI']}]
		])
	}
];

const exclusionBlocsWithoutComplaintsLangObj = [
	{
		blocId: '01',
		language: {
			'fr': {name: '1-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']},
			'fr-fr': {name: '1-fr-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']},
			'en': {name: '1-en', longName: 'long name', shortName: 'shortName', specialMessage: 'special message', CIs: ['CI', 'CI']}
		}
	},
	{
		blocId: '02',
		language: {
			'fr': {name: '2-fr', longName: 'nom long2', shortName: 'nomCourt2', specialMessage: 'message special2', CIs: ['CI', 'CI']},
			'fr-fr': {name: '2-fr-fr', longName: 'nom long2', shortName: 'nomCourt2', specialMessage: 'message special2', CIs: ['CI', 'CI']},
			'en': {name: '2-en', longName: 'long name2', shortName: 'shortName2', specialMessage: 'special message2', CIs: ['CI', 'CI']}
		}
	}
];

const exclusionBlocsWithComplaintsLangObj = [
	{
		blocId: '01',
		language: {
			'fr': {name: '1-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']},
			'fr-fr': {name: '1-fr-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']},
			'en': {name: '1-en', longName: 'long name', shortName: 'shortName', specialMessage: 'special message', CIs: ['CI', 'CI']}
		},
		complaints: [
			{
				complaintId: 'compId1',
				limitedLicenseType: false,
				exclusionBlocs: ['01', '00'],
				language: {
					'fr': {name: '1-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']},
					'fr-fr': {name: '1-fr-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']},
					'en': {name: '1-en', longName: 'long name', shortName: 'shortName', specialMessage: 'special message', CIs: ['CI', 'CI']}
				}
			},
			{
				complaintId: 'compId2',
				limitedLicenseType: false,
				exclusionBlocs: ['01', '00'],
				language: {
					'fr': {name: '1-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']},
					'fr-fr': {name: '1-fr-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']},
					'en': {name: '1-en', longName: 'long name', shortName: 'shortName', specialMessage: 'special message', CIs: ['CI', 'CI']}
				}
			}
		]
	},
	{
		blocId: '02',
		language: {
			'fr': {name: '1-fr', longName: 'nom long2', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']},
			'fr-fr': {name: '1-fr-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']},
			'en': {name: '1-en', longName: 'long name2', shortName: 'shortName', specialMessage: 'special message', CIs: ['CI', 'CI']}
		},
		complaints: [
			{
				complaintId: 'compId1',
				limitedLicenseType: false,
				exclusionBlocs: ['01', '00'],
				language: {
					'fr': {name: '1-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']},
					'fr-fr': {name: '1-fr-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']},
					'en': {name: '1-en', longName: 'long name', shortName: 'shortName', specialMessage: 'special message', CIs: ['CI', 'CI']}
				}
			},
			{
				complaintId: 'compId2',
				limitedLicenseType: false,
				exclusionBlocs: ['01', '00'],
				language: {
					'fr': {name: '1-fr', longName: 'nom long2', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']},
					'fr-fr': {name: '1-fr-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']},
					'en': {name: '1-en', longName: 'long name2', shortName: 'shortName', specialMessage: 'special message', CIs: ['CI', 'CI']}
				}
			}
		]
	}
];

const exclusionBlocsWithComplaintsLangMap = [
	{
		blocId: '01',
		language: new Map([
			['fr', {name: '1-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
			['fr-fr', {name: '1-fr-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
			['en', {name: '1-en', longName: 'long name', shortName: 'shortName', specialMessage: 'special message', CIs: ['CI', 'CI']}]
		]),
		complaints: [
			{
				complaintId: 'compId1',
				limitedLicenseType: false,
				exclusionBlocs: ['01', '00'],
				language: new Map([
					['fr', {name: '1-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
					['fr-fr', {name: '1-fr-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
					['en', {name: '1-en', longName: 'long name', shortName: 'shortName', specialMessage: 'special message', CIs: ['CI', 'CI']}]
				])
			},
			{
				complaintId: 'compId2',
				limitedLicenseType: false,
				exclusionBlocs: ['01', '00'],
				language: new Map([
					['fr', {name: '1-fr', longName: 'nom long2', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
					['fr-fr', {name: '1-fr-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
					['en', {name: '1-en', longName: 'long name2', shortName: 'shortName', specialMessage: 'special message', CIs: ['CI', 'CI']}]
				])
			}
		]
	},
	{
		blocId: '02',
		language: new Map([
			['fr', {name: '1-fr', longName: 'nom long2', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
			['fr-fr', {name: '1-fr-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
			['en', {name: '1-en', longName: 'long name2', shortName: 'shortName', specialMessage: 'special message', CIs: ['CI', 'CI']}]
		]),
		complaints: [
			{
				complaintId: 'compId1',
				limitedLicenseType: false,
				exclusionBlocs: ['01', '00'],
				language: new Map([
					['fr', {name: '1-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
					['fr-fr', {name: '1-fr-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
					['en', {name: '1-en', longName: 'long name', shortName: 'shortName', specialMessage: 'special message', CIs: ['CI', 'CI']}]
				])
			},
			{
				complaintId: 'compId2',
				limitedLicenseType: false,
				exclusionBlocs: ['01', '00'],
				language: new Map([
					['fr', {name: '1-fr', longName: 'nom long2', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
					['fr-fr', {name: '1-fr-fr', longName: 'nom long', shortName: 'nomCourt', specialMessage: 'message special', CIs: ['CI', 'CI']}],
					['en', {name: '1-en', longName: 'long name2', shortName: 'shortName', specialMessage: 'special message', CIs: ['CI', 'CI']}]
				])
			}
		]
	},
];

describe('complaintManager.getAllExclusionBlockDetails()', () => {

	beforeEach(() => {
		loggerHelper.stub();
	});

	afterEach(() => {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let resultingError, resultingComplaint, error;
	const locales = ['en', 'fr-fr', 'fr'];
	let mockFindOne;

	locales.forEach(locale => {
		describe(`usually, when not including children (related complaints) - lang type : Map - locale : ${locale}`, () => {
			beforeEach(done => {
				stubDependencies();

				Exclusion_bloc.find.callsFake(f => {
					f(null, exclusionBlocsWithoutComplaints);

					return mockFindOne;
				});

				sut(locale, false, (err, result) => {
					resultingError = err;
					resultingComplaint = result;
					done();
				});
			});

			afterEach(restoreAllStubs);

			// `Exclusion_bloc.find`
			itShouldCallExclusionBlocFindNormally();

			// `Exclusion_bloc.aggregate`
			itShouldNotCallExclusionBlocAggregate();

			// `resultingResult`
			itShouldResultWithSomething();

			exclusionBlocsWithoutComplaints.forEach((bloc, index) => {
				_itShouldResultWithProperty(index, 'blocId', bloc.blocId);
				_itShouldResultWithProperty(index, 'name', bloc.language.get(locale).name);
				_itShouldResultWithProperty(index, 'longName', bloc.language.get(locale).longName);
				_itShouldResultWithProperty(index, 'specialMessage', bloc.language.get(locale).specialMessage);
				_itShouldResultWithProperty(index, 'CIs', bloc.language.get(locale).CIs);

			});

			// `resultingError`
			itShouldNotResultWithError();

			// `logger.log`
			itShouldNotCallLoggerLog();
		});
	});

	locales.forEach(locale => {
		describe(`usually, when not including complaints - lang type : Obj - locale : ${locale}`, () => {
			beforeEach(done => {
				stubDependencies();

				Exclusion_bloc.find.callsFake(f => {
					f(null, exclusionBlocsWithoutComplaintsLangObj);

					return mockFindOne;
				});

				sut(locale, false, (err, result) => {
					resultingError = err;
					resultingComplaint = result;
					done();
				});
			});

			afterEach(restoreAllStubs);

			// `Exclusion_bloc.find`
			itShouldCallExclusionBlocFindNormally();

			// `Exclusion_bloc.aggregate`
			itShouldNotCallExclusionBlocAggregate();

			// `resultingResult`
			itShouldResultWithSomething();

			exclusionBlocsWithoutComplaintsLangObj.forEach((bloc, index) => {
				_itShouldResultWithProperty(index, 'blocId', bloc.blocId);
				_itShouldResultWithProperty(index, 'name', bloc.language[locale].name);
				_itShouldResultWithProperty(index, 'longName', bloc.language[locale].longName);
				_itShouldResultWithProperty(index, 'specialMessage', bloc.language[locale].specialMessage);
				_itShouldResultWithProperty(index, 'CIs', bloc.language[locale].CIs);

			});

			// `resultingError`
			itShouldNotResultWithError();

			// `logger.log`
			itShouldNotCallLoggerLog();
		});
	});

	locales.forEach(locale => {
		describe(`usually, when including children (related complaints) - lang type : Obj - locale : ${locale}`, () => {
			beforeEach(done => {
				stubDependencies();

				Exclusion_bloc.find.callsFake(f => {
					f(null, exclusionBlocsWithComplaintsLangObj);

					return mockFindOne;
				});

				sut(locale, false, (err, result) => {
					resultingError = err;
					resultingComplaint = result;
					done();
				});
			});

			afterEach(restoreAllStubs);

			// `Exclusion_bloc.find`
			itShouldCallExclusionBlocFindNormally();

			// `Exclusion_bloc.aggregate`
			itShouldNotCallExclusionBlocAggregate();

			// `resultingResult`
			itShouldResultWithSomething();

			exclusionBlocsWithComplaintsLangObj.forEach((bloc, index) => {
				_itShouldResultWithProperty(index, 'blocId', bloc.blocId);
				_itShouldResultWithProperty(index, 'name', bloc.language[locale].name);
				_itShouldResultWithProperty(index, 'longName', bloc.language[locale].longName);
				_itShouldResultWithProperty(index, 'specialMessage', bloc.language[locale].specialMessage);
				_itShouldResultWithProperty(index, 'CIs', bloc.language[locale].CIs);

				it(`should result with complaint having property 'complaints'`, () => {
					expect(resultingComplaint[index]).to.have.property('complaints');
				});

				bloc.complaints.forEach((childComp, ind) => {
					_itShouldResultWithComplaintsSubProperty(index, ind, 'complaintId', childComp.complaintId);
					_itShouldResultWithComplaintsSubProperty(index, ind, 'limitedLicenseType', childComp. limitedLicenseType);
					_itShouldResultWithComplaintsSubProperty(index, ind, 'exclusionBlocs', childComp.exclusionBlocs);
					_itShouldResultWithComplaintsSubProperty(index, ind, 'name', childComp.language[locale].name);
					_itShouldResultWithComplaintsSubProperty(index, ind, 'longName', childComp.language[locale].longName);
					_itShouldResultWithComplaintsSubProperty(index, ind, 'specialMessage', childComp.language[locale].specialMessage);
					_itShouldResultWithComplaintsSubProperty(index, ind, 'CIs', childComp.language[locale].CIs);
				});
			});

			// `resultingError`
			itShouldNotResultWithError();

			// `logger.log`
			itShouldNotCallLoggerLog();
		});
	});

	locales.forEach(locale => {
		describe(`usually, when including children (related complaints) - lang type : Map - locale : ${locale}`, () => {
			beforeEach(done => {
				stubDependencies();

				Exclusion_bloc.find.callsFake(f => {
					f(null, exclusionBlocsWithComplaintsLangMap);

					return mockFindOne;
				});

				sut(locale, false, (err, result) => {
					resultingError = err;
					resultingComplaint = result;
					done();
				});
			});

			afterEach(restoreAllStubs);

			// `Exclusion_bloc.find`
			itShouldCallExclusionBlocFindNormally();

			// `Exclusion_bloc.aggregate`
			itShouldNotCallExclusionBlocAggregate();

			// `resultingResult`
			itShouldResultWithSomething();

			exclusionBlocsWithComplaintsLangMap.forEach((bloc, index) => {
				_itShouldResultWithProperty(index, 'blocId', bloc.blocId);
				_itShouldResultWithProperty(index, 'name', bloc.language.get(locale).name);
				_itShouldResultWithProperty(index, 'longName', bloc.language.get(locale).longName);
				_itShouldResultWithProperty(index, 'specialMessage', bloc.language.get(locale).specialMessage);
				_itShouldResultWithProperty(index, 'CIs', bloc.language.get(locale).CIs);

				it(`should result with complaint having property 'complaints'`, () => {
					expect(resultingComplaint[index]).to.have.property('complaints');
				});

				bloc.complaints.forEach((childComp, ind) => {
					_itShouldResultWithComplaintsSubProperty(index, ind, 'complaintId', childComp.complaintId);
					_itShouldResultWithComplaintsSubProperty(index, ind, 'limitedLicenseType', childComp. limitedLicenseType);
					_itShouldResultWithComplaintsSubProperty(index, ind, 'exclusionBlocs', childComp.exclusionBlocs);
					_itShouldResultWithComplaintsSubProperty(index, ind, 'name', childComp.language.get(locale).name);
					_itShouldResultWithComplaintsSubProperty(index, ind, 'longName', childComp.language.get(locale).longName);
					_itShouldResultWithComplaintsSubProperty(index, ind, 'specialMessage', childComp.language.get(locale).specialMessage);
					_itShouldResultWithComplaintsSubProperty(index, ind, 'CIs', childComp.language.get(locale).CIs);
				});
			});

			// `resultingError`
			itShouldNotResultWithError();

			// `logger.log`
			itShouldNotCallLoggerLog();
		});
	});

	locales.forEach(locale => {
		describe(`usually, when including children (related complaints) - lang type : Map - locale : ${locale}`, () => {
			beforeEach(done => {
				stubDependencies();

				error = new Error('Some Exclusion_bloc.find error');

				Exclusion_bloc.find.callsFake(f => {
					f(error, null);

					return mockFindOne;
				});

				sut(locale, false, (err, result) => {
					resultingError = err;
					resultingComplaint = result;
					done();
				});
			});

			afterEach(restoreAllStubs);

			// `Exclusion_bloc.find`
			itShouldCallExclusionBlocFindNormally();

			// `Exclusion_bloc.aggregate`
			itShouldNotCallExclusionBlocAggregate();

			// `resultingResult`
			itShouldNotResultWithSomething();

			// `resultingError`
			itShouldResultWithError();
			itShouldMatchErrorMessage();

			// `logger.log`
			itShouldCallLoggerLogWithError();
		});
	})

	function stubDependencies() {
		sinon.stub(Exclusion_bloc, 'find');
		sinon.stub(Exclusion_bloc, 'aggregate');

		mockFindOne = {
			lean: function () {
				return this;
			}
		};
	}

	function restoreAllStubs() {
		Exclusion_bloc.find.restore();
		Exclusion_bloc.aggregate.restore();
	}


	// `Exclusion_bloc.find`

	function itShouldCallExclusionBlocFindNormally() {
		_itShouldCallExclusionBlocFindOnce();
		_itShouldCallExclusionBlocWithOneParamater();
		_itShouldCallExclusionBlocWithFunctionAsParam();
	}

	function _itShouldCallExclusionBlocFindOnce() {
		it(`should call 'Exclusion_bloc.find' once`, () => {
			expect(Exclusion_bloc.find).to.have.been.calledOnce;
		});
	}

	function _itShouldCallExclusionBlocWithOneParamater() {
		it(`should call 'Exclusion_bloc.find' with one parameter`, () => {
			expect(Exclusion_bloc.find.getCall(0).args).to.be.lengthOf(1);
		});
	}

	function _itShouldCallExclusionBlocWithFunctionAsParam() {
		it(`should call 'Exclusion_bloc.find' with a function as parameter`, () => {
			expect(Exclusion_bloc.find.getCall(0).args[0]).to.be.a('Function');
		});
	}

	// `Exclusion_bloc.aggregate`

	function itShouldNotCallExclusionBlocAggregate () {
		it(`should not call 'Exclusion_bloc.aggregate'`, () => {
			expect(Exclusion_bloc.aggregate).to.have.not.been.called;
		});
	}


	// `resultingResult`

	function itShouldNotResultWithSomething() {
		it(`should not result with something`, () => {
			expect(resultingComplaint).to.be.undefined;
		});
	}

	function itShouldResultWithSomething() {
		it(`should result with something`, () => {
			expect(resultingComplaint).to.exist;
		});
	}

	function _itShouldResultWithProperty(index, property, value) {
		it(`should result with complaint having property '${property}'`, () => {
			expect(resultingComplaint[index]).to.have.property(property).which.deep.equals(value);
		});
	}

	function _itShouldResultWithComplaintsSubProperty(index, ind, property, value) {
		it(`should result with children complaint having property '${property}'`, () => {
			expect(resultingComplaint[index].complaints[ind]).to.have.property(property).which.deep.equals(value);
		});
	}

	// `resultingError`

	function itShouldNotResultWithError() {
		it(`should not result with error`, () => {
			expect(resultingError).to.be.null;
		});
	}

	function itShouldResultWithError() {
		it(`should result with error`, () => {
			expect(resultingError).to.exist;
		});
	}

	function itShouldMatchErrorMessage() {
		it(`should result with error message`, () => {
			expect(resultingError).to.have.property('message').which.deep.equals(error.message);
		});
	}


	// `logger.log`

	function itShouldNotCallLoggerLog() {
		it(`should not call 'logger.log'`, () => {
			expect(logger.log).to.have.not.been.called;
		});
	}

	function itShouldCallLoggerLogWithError() {
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithErrorLevel();
		_itShouldCallLoggerLogWithExclusionBlocsSuffix();
		_itShouldCallLoggerLogWithErrorMessage();
	}

	function _itShouldCallLoggerLogOnce() {
		it(`should call 'logger.log' once`, () => {
			expect(logger.log).to.have.been.calledOnce;
		});
	}

	function _itShouldCallLoggerLogWithErrorLevel() {
		it(`should call 'logger.log' with 'error' level`, () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match('error'),
				sinon.match.string
			);
		});
	}

	function _itShouldCallLoggerLogWithExclusionBlocsSuffix() {
		it(`should call 'logger.log' with 'Exclusion_blocs' suffix`, () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match('[Exclusion_Blocks]')
			);
		});
	}

	function _itShouldCallLoggerLogWithErrorMessage() {
		it(`should call 'logger.log' with error message`, () => {
			expect(logger.log).to.have.been.calledWith(
				sinon.match.string,
				sinon.match(error.message)
			);
		});
	}
});
