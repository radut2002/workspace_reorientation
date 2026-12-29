'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Testing helpers
const i18n = require('../../../translationHelper').i18n;

// Librairies
const Rdv = require('mongoose').model('Rdv');
const statsManager = require('../../../../lib/statsManager');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');

// System under test
const sut = statsManager.getStatsCurrentActivity;

describe('statsManager.getStatsCurrentActivity()', () => {
	it('is a function', () => {
		expect(sut).to.be.a('Function').which.has.lengthOf(3);
	});

	let range, countDocRes, error, resultingError, resultingStats;

	describe(`when 'Rdv.countDocuments' returns an error`, () => {
		before(done => {
			stubDependencies();

			error = new Error('some error');
			Rdv.countDocuments.callsFake((ops, callback) => callback(error));
			
			sut(range, i18n, (err, stats) => {
				resultingError = err;
				resultingStats = stats;
				done();
			});
		});

		after(restoresAllStubs);
		
		// `Rdv.countDocuments`
		itShouldCallRdvCountDocumentsNormally();

		// `resultingError`
		itShouldResultWithAnError();

		// `resultingStats`
		itShouldNotReturnResult();
	});

	describe(`when range isn't valid`, () => {
		before(done => {
			stubDependencies();

			range = 'random range';
			
			sut(range, i18n, (err, stats) => {
				resultingError = err;
				resultingStats = stats;
				done();
			});
		});

		after(restoresAllStubs);
		
		// `Rdv.countDocuments`
		itShouldNotCallRdvCountDocuments();

		// `resultingError`
		itShouldResultWithReorError();

		// `resultingStats`
		itShouldNotReturnResult();
	});

	describe(`usually`, () => {
		const ranges = ['currentDay', 'currentWeek', 'forever'];
		ranges.forEach(r => {
			describe(`for range '${r}'`, () => {
				before(done => {
					stubDependencies();
					
					range = r;
	
					sut(range, i18n, (err, stats) => {
						resultingError = err;
						resultingStats = stats;
						done();
					});
				});
		
				after(restoresAllStubs);
				
				// `Rdv.countDocuments`
				itShouldCallRdvCountDocumentsNormally();
		
				// `resultingError`
				itShouldNotResultWithAnError();
		
				// `resultingStats`
				itShouldReturnResult();
			});
		});
	});


	function stubDependencies() {
		range = 'currentDay';
		countDocRes = {};

		sinon.stub(Rdv, 'countDocuments').callsFake((opts, callback) => callback(null, countDocRes));
	}

	function restoresAllStubs() {
		Rdv.countDocuments.restore();
	}


	// `Rdv.countDocuments`

	function itShouldNotCallRdvCountDocuments() {
		it(`should not call 'Rdv.countDocuments'`, () => {
			expect(Rdv.countDocuments).to.have.not.been.called;
		});
	}

	function itShouldCallRdvCountDocumentsNormally() {
		it(`should call 'Rdv.countDocuments' once`, () => {
			expect(Rdv.countDocuments).to.have.been.calledOnce;
		});
		it(`should call 'Rdv.countDocuments' with 2 arguments`, () => {
			expect(Rdv.countDocuments.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'Rdv.countDocuments' with matching type arguments`, () => {
			expect(Rdv.countDocuments).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'Rdv.countDocuments' with 'timeTaken'`, () => {
			expect(Rdv.countDocuments.getCall(0).args[0]).to.have.property('timeTaken');
		});
		it(`should call 'Rdv.countDocuments' with 'deleted' set to false`, () => {
			expect(Rdv.countDocuments.getCall(0).args[0]).to.have.property('deleted').which.is.false;
		});
	}


	// `resultingError`

	function itShouldNotResultWithAnError() {
		it(`should not result with an error`, () => {
			expect(resultingError).to.not.exist;
		});
	}

	function itShouldResultWithAnError() {
		it(`should result with an error`, () => {
			expect(resultingError).to.exist;
		});
	}

	function itShouldResultWithReorError() {
		it(`should result with an error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with an error of type Reorientation`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError);
		});
		it(`should result with an invalid stats range error code`, () => {
			expect(resultingError).to.have.property('code').which.equals(errorCodes.InvalidStatsRange);
		});
		it(`should result with a message having the wrong range`, () => {
			expect(resultingError).to.have.property('message').which.contains(range);
		});
		it(`should result with status 400`, () => {
			expect(resultingError).to.have.property('status').which.equals(400);
		});
	}


	// `resultingStats`

	function itShouldNotReturnResult() {
		it(`should not return a result`, () => {
			expect(resultingStats).to.not.exist;
		});
	}

	function itShouldReturnResult() {
		it(`should return a result`, () => {
			expect(resultingStats).to.exist;
		});
	}
});
