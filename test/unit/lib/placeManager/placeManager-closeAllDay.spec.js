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
const moment = require('moment-timezone');
const ReorientationError = require('../../../../lib/ReorientationError');
const timezone = "America/New_York";
const i18n = require('../../../translationHelper').i18n;
require('../../../../lib/db');
const Place = require('mongoose').model('Place');
const Rdv = require('mongoose').model('Rdv');
const rdvManager = require('../../../../lib/rdvManager');
const errorCodes = require('../../../../lib/errorCodes');

// System under test
const sut = require('../../../../lib/placeManager').closeAllDay;

describe('lib/placeManager.js .closeAllDay()', () => {
	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 6 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(6);
	});

	let idClinic, timeSlotsToClose, punctualOpeningsToRemove, resultingResult, resultingError, err;

	describe(`usually`, () => {
		before((done) => {
			stubDependencies();

			sut(
				idClinic,
				timeSlotsToClose,
				punctualOpeningsToRemove,
				timezone,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `rdvManager.doesExistByClinicIdAndRdvTime`
		itShouldCallRdvManagerDoesExistByClinicIdAndRdvTimeNormally();

		// `Place.updateOne`
		itShouldCallPlaceUpdateOneMultipleTimes();
		itShouldCallPlaceUpdateOneWithGoodArguments();

		// `resultingResult`
		itShouldResultNormally();

		// `resultingError`
		itShouldNotResultWithError();
	});

	describe(`usually - with empty timeSlotsToClose`, () => {
		before((done) => {
			stubDependencies();

			timeSlotsToClose = [];

			sut(
				idClinic,
				timeSlotsToClose,
				punctualOpeningsToRemove,
				timezone,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `rdvManager.doesExistByClinicIdAndRdvTime`
		itShouldCallRdvManagerDoesExistByClinicIdAndRdvTimeNormally();

		// `Place.updateOne`
		itShouldCallPlaceUpdateOneMultipleTimes();
		itShouldCallPlaceUpdateOneWithGoodArguments();

		// `resultingResult`
		itShouldResultNormally();

		// `resultingError`
		itShouldNotResultWithError();
	});

	describe(`usually - with empty punctualOpeningsToRemove`, () => {
		before((done) => {
			stubDependencies();

			punctualOpeningsToRemove = [];

			sut(
				idClinic,
				timeSlotsToClose,
				punctualOpeningsToRemove,
				timezone,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `rdvManager.doesExistByClinicIdAndRdvTime`
		itShouldCallRdvManagerDoesExistByClinicIdAndRdvTimeNormally();

		// `Place.updateOne`
		itShouldCallPlaceUpdateOneMultipleTimes();
		itShouldCallPlaceUpdateOneWithGoodArguments();

		// `resultingResult`
		itShouldResultNormally();

		// `resultingError`
		itShouldNotResultWithError();
	});

	describe(`when 'rdvManager.doesExistByClinicIdAndRdvTime' returns an error`, () => {
		before((done) => {
			stubDependencies();

			err = new Error(`some 'rdvManager.doesExistByClinicIdAndRdvTime' error`);
			rdvManager.doesExistByClinicIdAndRdvTime.callsFake((idClinic, timeSlotsToClose, timezone, callback) => callback(err));

			sut(
				idClinic,
				timeSlotsToClose,
				punctualOpeningsToRemove,
				timezone,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `rdvManager.doesExistByClinicIdAndRdvTime`
		itShouldCallRdvManagerDoesExistByClinicIdAndRdvTimeNormally();

		// `Place.updateOne`
		itShouldNotCallPlaceUpdateOne();

		// `resultingResult`

		// `resultingError`
		itShouldResultWithError();
	});

	describe(`when 'rdvManager.doesExistByClinicIdAndRdvTime' returns true`, () => {
		before((done) => {
			stubDependencies();

			rdvManager.doesExistByClinicIdAndRdvTime.callsFake((idClinic, timeSlotsToClose, timezone, callback) => callback(null, true));

			// Expected error
			err = new ReorientationError(
				errorCodes.AlreadyTaken,
				`One of the time slot has already an appoinment taken for the clinic with a 'placeId' of '${idClinic}'.`,
				null,
				409
			);

			sut(
				idClinic,
				timeSlotsToClose,
				punctualOpeningsToRemove,
				timezone,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `rdvManager.doesExistByClinicIdAndRdvTime`
		itShouldCallRdvManagerDoesExistByClinicIdAndRdvTimeNormally();

		// `Place.updateOne`
		itShouldNotCallPlaceUpdateOne();

		// `resultingResult`

		// `resultingError`
		itShouldResultWithReorError();
	});

	describe(`when 'Place.updateOne' returns an error on first call`, () => {
		before((done) => {
			stubDependencies();

			err = new Error(`some 'Place.updateOne' error`);
			Place.updateOne.onCall(0).callsFake((filter, projection, options, callback) => callback(err));

			sut(
				idClinic,
				timeSlotsToClose,
				punctualOpeningsToRemove,
				timezone,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `rdvManager.doesExistByClinicIdAndRdvTime`
		itShouldCallRdvManagerDoesExistByClinicIdAndRdvTimeNormally();

		// `Place.updateOne`
		itShouldCallPlaceUpdateOneOnce()
		itShouldCallPlaceUpdateOneWithGoodArguments();

		// `resultingResult`

		// `resultingError`
		itShouldResultWithError();
	});

	describe(`when 'Place.updateOne' returns an error on second call`, () => {
		before((done) => {
			stubDependencies();

			err = new Error(`some 'Place.updateOne' error`);
			Place.updateOne.onCall(1).callsFake((filter, projection, options, callback) => callback(err));

			sut(
				idClinic,
				timeSlotsToClose,
				punctualOpeningsToRemove,
				timezone,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `rdvManager.doesExistByClinicIdAndRdvTime`
		itShouldCallRdvManagerDoesExistByClinicIdAndRdvTimeNormally();

		// `Place.updateOne`
		itShouldCallPlaceUpdateOneTwice()
		itShouldCallPlaceUpdateOneWithGoodArguments();

		// `resultingResult`

		// `resultingError`
		itShouldResultWithError();
	});

	describe(`when 'Place.updateOne' returns an error on third call`, () => {
		before((done) => {
			stubDependencies();

			err = new Error(`some 'Place.updateOne' error`);
			Place.updateOne.onCall(2).callsFake((filter, projection, options, callback) => callback(err));

			sut(
				idClinic,
				timeSlotsToClose,
				punctualOpeningsToRemove,
				timezone,
				i18n,
				(err, result) => {
					resultingError = err;
					resultingResult = result;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `rdvManager.doesExistByClinicIdAndRdvTime`
		itShouldCallRdvManagerDoesExistByClinicIdAndRdvTimeNormally();

		// `Place.updateOne`
		itShouldCallPlaceUpdateOneThrice();
		itShouldCallPlaceUpdateOneWithGoodArguments();

		// `resultingResult`

		// `resultingError`
		itShouldResultWithError();
	});

	function stubDependencies() {
		idClinic = '00';
		timeSlotsToClose = [ moment().add(1, 'day').startOf('day') ];
		punctualOpeningsToRemove = [ moment().add(1, 'day').startOf('day').add(30, 'minutes') ];

		sinon.stub(rdvManager, 'doesExistByClinicIdAndRdvTime').callsFake((idClinic, timeSlotsToClose, timezone, callback) => callback(null, false));

		sinon.stub(Place, 'updateOne').callsFake((filter, projection, options, callback) => callback(null, {nModified: 1}));

	}

	function restoresAllStubs() {
		rdvManager.doesExistByClinicIdAndRdvTime.restore();
		Place.updateOne.restore();
	}


	// `rdvManager.doesExistByClinicIdAndRdvTime`

	function itShouldCallRdvManagerDoesExistByClinicIdAndRdvTimeNormally() {
		it(`should call 'rdvManager.doesExistByClinicIdAndRdvTime' once`, () => {
			expect(rdvManager.doesExistByClinicIdAndRdvTime).to.have.been.calledOnce;
		});
		it(`should call 'rdvManager.doesExistByClinicIdAndRdvTime' with 4 arguments`, () => {
			expect(rdvManager.doesExistByClinicIdAndRdvTime.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'rdvManager.doesExistByClinicIdAndRdvTime' with matching types arguments`, () => {
			expect(rdvManager.doesExistByClinicIdAndRdvTime).to.have.been.calledWith(
				sinon.match.string,
				sinon.match.array,
				sinon.match.string,
				sinon.match.func
			);
		});
		it(`should call 'rdvManager.doesExistByClinicIdAndRdvTime' with the timeSlotsToClose`, () => {
			expect(rdvManager.doesExistByClinicIdAndRdvTime.getCall(0).args[1]).to.deep.equal(timeSlotsToClose);
		});
	}



	// `Place.updateOne`

	function itShouldNotCallPlaceUpdateOne() {
		it(`should not call 'Place.updateOne'`, () => {
			expect(Place.updateOne).to.have.not.been.called;
		});
	}

	function itShouldCallPlaceUpdateOneWithGoodArguments() {
		it(`should call 'Place.updateOne' with 4 arguments`, () => {
			expect(Place.updateOne.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'Place.updateOne' with 4 arguments matching types`, () => {
			expect(Place.updateOne).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
	}

	function itShouldCallPlaceUpdateOneMultipleTimes() {
		it(`should call 'Place.updateOne' multiple times`, () => {
			const nbOfCall = (2 * punctualOpeningsToRemove.length) + 1;
			expect(Place.updateOne.callCount).to.equal(nbOfCall);
		});
	}

	function itShouldCallPlaceUpdateOneOnce() {
		it(`should call 'Place.updateOne' Once`, () => {
			expect(Place.updateOne).to.have.been.calledOnce;
		});
	}

	function itShouldCallPlaceUpdateOneTwice() {
		it(`should call 'Place.updateOne' twice`, () => {
			expect(Place.updateOne).to.have.been.calledTwice;
		});
	}

	function itShouldCallPlaceUpdateOneThrice() {
		it(`should call 'Place.updateOne' thrice`, () => {
			expect(Place.updateOne).to.have.been.calledThrice;
		});
	}

	// `resultingResult`

	function itShouldResultNormally() {
		it(`should result with something`, () => {
			expect(resultingResult).to.be.an('array');
		});
	}


	// `resultingError`

	function itShouldNotResultWithError() {
		it(`should not result with error`, () => {
			expect(resultingError).to.not.exist;
		});
	}

	function itShouldResultWithError() {
		it(`should result with error`, () => {
			expect(resultingError).to.exist;
		});
	}

	function itShouldResultWithReorError() {
		it(`should result with error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with error of type ReorientationError`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError);
		});
	}
});
