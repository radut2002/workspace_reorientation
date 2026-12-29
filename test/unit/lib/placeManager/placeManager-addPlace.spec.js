'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const i18n = require('../../../translationHelper').i18n;

// Libraries
const Place = require('mongoose').model('Place');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
// System under test
const sut = require('../../../../lib/placeManager').addPlace;

describe('lib/placeManager.js .addPlace()', () => {
	let resultingError, resultingResult, placeId, payload, err, expectedError, tzid;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	describe(`when 'Place.save' returns a reorientation error duplicatedKey in case of name`, () => {
		before(done => {
			stubDependencies();

			//database error
			err = {code:11000, keyPattern:{name: 1}};
			// Expected error
			expectedError = new ReorientationError(
				errorCodes.DuplicatedKey,
				`There is already a document with the unique value '${payload.name}' for the field "name".`,
				i18n.__('_ERR_PLACE_DUPLICATED_KEY', payload.name),
				409
			);

			Place.prototype.save.callsFake((callback) => callback(err));

			sut(payload, i18n, tzid,(err, res) => {
				resultingError = err;
				resultingResult = res;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.save`
		itShouldCallPlaceSave();

		// Reorientation Error
		itShouldResultWithReorError(errorCodes.DuplicatedKey, 409);
		itResultsInErrorMessage("document with the unique value 'a name'");
	});

	describe(`when 'Place.save' returns a reorientation error duplicatedKey in case of placeId`, () => {
		before(done => {
			stubDependencies();

			//database error
			err = {code:11000, keyPattern:{placeId: 1}};
			// Expected error
			expectedError = new ReorientationError(
				errorCodes.DuplicatedKey,
				`There is already a document with the unique value '${payload.placeId}' for the field "placeId".`,
				i18n.__('_ERR_PLACE_DUPLICATED_KEY', payload.placeId),
				409
			);

			Place.prototype.save.callsFake((callback) => callback(err));

			sut(payload, i18n, tzid,(err, res) => {
				resultingError = err;
				resultingResult = res;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.save`
		itShouldCallPlaceSave();

		// Reorientation Error
		itShouldResultWithReorError(errorCodes.DuplicatedKey, 409);
		itResultsInErrorMessage("document with the unique value 'xx'");
	});

	describe(`when 'Place.save' returns a unknown error`, () => {
		before(done => {
			stubDependencies();

			//database error
			err = new Error(`some 'place.save' error`);

			Place.prototype.save.callsFake((callback) => callback(err));

			sut(payload, i18n, tzid,(err, res) => {
				resultingError = err;
				resultingResult = res;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.save`
		itShouldCallPlaceSave();

		// Reorientation Error
		itResultsInErrorMessage("some 'place.save' error");
	});

	describe('usually', () => {
		before(done => {
			stubDependencies();

			sut(payload, i18n, tzid,(err, res) => {
				resultingError = err;
				resultingResult = res;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.save`
		itShouldCallPlaceSave();
	});

	function stubDependencies() {
		tzid ='America/Toronto';
		placeId = 'xx';
		payload = { placeId:placeId, name: 'a name', description: 'a description'};

		sinon.stub(Place.prototype, 'save').callsFake((callback) => callback(null, payload));
	}

	function restoresAllStubs() {
		Place.prototype.save.restore();
	}

	function itShouldCallPlaceSave () {
		it(`should call 'Place.save' once`, () => {
			expect(Place.prototype.save).to.have.been.calledOnce;
		});
		it(`should call 'Place.save' with 1 arguments`, () => {
			expect(Place.prototype.save.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'Place.save' with matching type arguments`, () => {
			expect(Place.prototype.save).to.have.been.calledWith(
				sinon.match.func
			);
		});
	}

	function itShouldResultWithReorError(code, status) {
		it(`should result with error`, () => {
			expect(resultingError).to.exist;
		});
		it(`should result with error of type ReorientationError`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError);
		});
		it(`results in "${ code }" error code`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError).with.property('code', code);
		});
		it(`results in "${ status }" error status`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError).with.property('status', status);
		});
	}

	function itResultsInErrorMessage(message) {
		it(`results in error message containing "${ message }"`, () => {
			expect(resultingError).to.have.property('message').which.contains(message);
		});
	}
});