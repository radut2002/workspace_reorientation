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
const Sector = require('mongoose').model('Sector');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');

// System under test
const sut = require('../../../../lib/sectorManager').addSector;

describe('lib/sectorManager.js .addSector()', () => {
	let resultingError, resultingResult, mockFindOne, err, sectorId, payload, expectedResult, expectedError;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	describe(`when 'Sector.save' returns a reorientation error duplicatedKey in case of sectorId`, () => {
		before(done => {
			stubDependencies();

			//database error
			err = {code:11000, keyPattern:{sectorId: 1}};
			// Expected error
			expectedError = new ReorientationError(
				errorCodes.DuplicatedKey,
				`There is already a document with the unique value '${payload.sectorId}' for the field "sectorId".`,
				i18n.__('_ERR_SECTOR_DUPLICATED_KEY', payload.sectorId),
				409
			);

			Sector.prototype.save.callsFake((callback) => callback(err));

			sut(payload, i18n,(err, res) => {
				resultingError = err;
				resultingResult = res;
				done();
			});
		});

		after(restoresAllStubs);

		// `Sector.save`
		itShouldCallSectorSave();

		// Reorientation Error
		itShouldResultWithReorError(errorCodes.DuplicatedKey, 409);
		itResultsInErrorMessage("document with the unique value '9'");
	});

	describe(`when 'Sector.save' returns a unknown error`, () => {
		before(done => {
			stubDependencies();

			//database error
			err = new Error(`some 'Sector.save' error`);

			Sector.prototype.save.callsFake((callback) => callback(err));

			sut(payload, i18n,(err, res) => {
				resultingError = err;
				resultingResult = res;
				done();
			});
		});

		after(restoresAllStubs);

		// `Sector.save`
		itShouldCallSectorSave();

		// Error
		itResultsInErrorMessage("some 'Sector.save' error");
	});

	describe('usually', () => {
		before(done => {
			stubDependencies();

			sut(payload, i18n,(err, res) => {
				resultingError = err;
				resultingResult = res;
				done();
			});
		});

		after(restoresAllStubs);

		// `Sector.save`
		itShouldCallSectorSave();
	});

	function stubDependencies() {
		sectorId = 9;
		payload = {
			sectorId:sectorId,
			language: {
				"fr": {name: 'un nom', description: 'une description'},
				"en": {name: 'a name', description: 'a description'}
			}
		};

		sinon.stub(Sector.prototype, 'save').callsFake((callback) => callback(null, payload));
	}

	function restoresAllStubs() {
		Sector.prototype.save.restore();
	}

	// `Sector.save`

	function itShouldCallSectorSave() {
		it(`should call 'Sector.save' once`, () => {
			expect(Sector.prototype.save).to.have.been.calledOnce;
		});
		it(`should call 'Sector.save' with 1 arguments`, () => {
			expect(Sector.prototype.save.getCall(0).args).to.have.lengthOf(1);
		});
		it(`should call 'Sector.save' with matching type arguments`, () => {
			expect(Sector.prototype.save).to.have.been.calledWith(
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