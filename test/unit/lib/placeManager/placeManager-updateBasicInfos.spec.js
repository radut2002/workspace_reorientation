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
const sut = require('../../../../lib/placeManager').updateBasicInfos;

describe('lib/placeManager.js .updateBasicInfos()', () => {
	let resultingError, resultingResult, placeId, updates, expectedError, err;
	const tzid = "America/New_York";

	before(() => {
		loggerHelper.stub();
	});

	after(()=> {
		loggerHelper.restore();
	});

	describe(`when 'Place.updateOne' returns a reorientation error duplicatedKey in case of name`, () => {
		before(done => {
			stubDependencies();
			updates = { name: 'something'};

			//database error
			err = {code:11000, keyPattern:{name: 1}};
			// Expected error
			expectedError = new ReorientationError(
				errorCodes.DuplicatedKey,
				`There is already a document with the unique value '${updates.name}' for the field "name".`,
				i18n.__('_ERR_PLACE_DUPLICATED_KEY', updates.name),
				409
			);

			Place.updateOne.callsFake((match, update, callback) => callback(err));

			sut(placeId, updates, i18n, (err, res) => {
				resultingError = err;
				resultingResult = res;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.save`
		itShouldCallPlaceUpdateOneNormally();

		// `resultingError`
		itShouldResultWithReorError(errorCodes.DuplicatedKey, 409);
		itResultsInErrorMessage("There is already a document with the unique value 'something' for the field \"name\".");
	});

	describe(`when 'Place.updateOne' returns an error`, () => {
		before(done => {
			stubDependencies();
			updates = { name: 'something'};

			//database error
			err = new Error('some error');
			Place.updateOne.callsFake((match, update, callback) => callback(err));

			sut(placeId, updates, i18n, (err, res) => {
				resultingError = err;
				resultingResult = res;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.save`
		itShouldCallPlaceUpdateOneNormally();

		// `resultingError`
		itResultsInErrorMessage('some error');
	});

	describe('usually', () => {
		before(done => {
			stubDependencies();

			sut(placeId, updates, i18n,(err, res) => {
				resultingError = err;
				resultingResult = res;
				done();
			});
		});

		after(restoresAllStubs);

		// `Place.updateOne`
		itShouldCallPlaceUpdateOneNormally();
	});

	function stubDependencies() {
		placeId = 'xx';
		updates = { something: 'something'};

		sinon.stub(Place, 'updateOne').callsFake((match, update, callback) => callback(null, {}));
	}

	function restoresAllStubs() {
		Place.updateOne.restore();
	}
	

	// `Place.updateOne`

	function itShouldCallPlaceUpdateOneNormally () {
		it(`should call 'Place.updateOne' once`, () => {
			expect(Place.updateOne).to.have.been.calledOnce;
		});
		it(`should call 'Place.updateOne' with 3 arguments`, () => {
			expect(Place.updateOne.getCall(0).args).to.have.lengthOf(3);
		});
		it(`should call 'Place.updateOne' with matching type arguments`, () => {
			expect(Place.updateOne).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'Place.updateOne' with matching placeId`, () => {
			expect(Place.updateOne.getCall(0).args[0]).to.have.property('placeId').which.deep.equals(placeId);
		});
		it(`should call 'Place.updateOne' with the demanded updates`, () => {
			expect(Place.updateOne.getCall(0).args[1]).to.have.property('$set').which.deep.equals(updates);
		});
	}

	// `error`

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
