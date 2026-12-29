'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
const mockRes = require('sinon-express-mock').mockRes;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const mockReq = require('../../../requestHelper').mockReq;

// Libraries
const logger = require('../../../../lib/logger');

// System under test
const placeManager = require('../../../../lib/placeManager');
const sut = require('../../../../routes/exclusionBlocks').getExclusionBlocksForClinic;

describe('routes/exclusionBlocks.js .getExclusionBlocksForClinic()', () => {

	before(function() {
		loggerHelper.stub();
	});

	after(function() {
		loggerHelper.restore();
	});

	it('is a 3 parameters function', function() {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let req, res, next, error;
	let requestOptions, targetPlaceId, exclusionBlocs;

	describe('when error in `placeManager.getExclusionBlocksByPlaceID`', () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();
			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			error = new Error('some error');
			placeManager.getExclusionBlocksByPlaceID.callsFake((id, i18n, callback) => callback(new Error('some error'), null));

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getExclusionBlocksByPlaceID`
		itShouldCallPlaceManagerGetExclusionNormally();

		// `logger`
		_itShouldCallLoggerLogOnce();
		_itShouldCallLoggerLogWithLevel('error');
		_itShouldCallLoggerLogWithExclusionBlocMsgPrefix();
		_itShouldCallLoggerLogWithTheErrorMessage();

		// `res.status`
		itShouldCallResStatusWith(500);

		// `res.send`
		itShouldCallResSendWithError('_INFO_UNKNOWN_ERROR', '_INFO_TOAST_TYPE_ERROR');

		// `res.json`
		itShouldNotCallResJson();
	});

	describe('usually', () => {
		before(() => {
			loggerHelper.reset();
			stubDependencies();
			req = mockReq(requestOptions);
			res = mockRes();
			next = sinon.spy();

			sut(req, res, next);
		});

		after(restoresAllStubs);

		// `placeManager.getExclusionBlocksByPlaceID`
		itShouldCallPlaceManagerGetExclusionNormally();

		// `res.json`
		itShouldCallResJsonNormally();
	});

	function stubDependencies() {
        targetPlaceId = 'aa';
		requestOptions = {
			params: { idClinic: targetPlaceId }
		};
		exclusionBlocs = [
			{
				placeId: targetPlaceId,
				blocId: 'aa',
				blocName: 'bloc name',
				pathologies: [
					{
						pathologyName: 'patho1',
						pathologyId: '01',
						active: true
					}, {
						pathologyName: 'patho2',
						pathologyId: '02',
						active: true
					}
				]
			}
		];

		sinon.stub(placeManager, 'getExclusionBlocksByPlaceID').callsFake((id, i18n, callback) => callback(null, exclusionBlocs));
	}

	function restoresAllStubs() {
		placeManager.getExclusionBlocksByPlaceID.restore();
	}

	// `placeManager.getExclusionBlocksByPlaceID`

	function itShouldCallPlaceManagerGetExclusionNormally() {
		_itShouldCallPlaceManagerGetExclusionOnce();
		_itShouldCallPlaceManagerGetExclusionWith3Params();
		_itShouldCallPlaceManagerGetExclusionWithGoodParams();
	}

	function _itShouldCallPlaceManagerGetExclusionOnce () {
		it('should call `placeManager.getExclusionBlocksByPlaceID` once', () => {
			expect(placeManager.getExclusionBlocksByPlaceID).to.have.been.calledOnce;
		});
	}

	function _itShouldCallPlaceManagerGetExclusionWith3Params () {
		it('should call `placeManager.getExclusionBlocksByPlaceID` with 3 params', () => {
			expect(placeManager.getExclusionBlocksByPlaceID.getCall(0).args).to.have.lengthOf(3);
		});
	}

	function _itShouldCallPlaceManagerGetExclusionWithGoodParams () {
		it('should call `placeManager.getExclusionBlocksByPlaceID` with good params', () => {
			expect(placeManager.getExclusionBlocksByPlaceID).to.have.been.calledWith(
				targetPlaceId,
				sinon.match.string,
				sinon.match.func
			);
		});
	}

	function itShouldNotCallPlaceManagerGetExclusion () {
		it('should call not `placeManager.getExclusionBlocksByPlaceID`', () => {
			expect(placeManager.getExclusionBlocksByPlaceID).to.have.not.been.called;
		});
	}


	// `logger`

	function _itShouldCallLoggerLogOnce() {
		it('should call `logger.log` once', () => {
			expect(logger.log).to.have.been.calledOnce;
		});
	}

	function _itShouldCallLoggerLogWithLevel(level) {
		it(`should call "logger.log" with an "${ level }" level`, () => {
			expect(logger.log).to.have.been.calledWith(level, sinon.match.string);
		});
	}

	function _itShouldCallLoggerLogWithExclusionBlocMsgPrefix() {
		it('should call `logger.log` with `[Exclusion_Bloc]` message prefix', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match('[Exclusion_Bloc]'));
		});
	}
	function _itShouldCallLoggerLogWithTheErrorCode(errorCode) {
		it(`should call \`logger.log\` with \`${errorCode}\``, () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(errorCode));
		});
	}
	function _itShouldCallLoggerLogWithTheErrorMessage() {
		it('should call `logger.log` with `error.message`', () => {
			expect(logger.log).to.have.been.calledWith(sinon.match.string, sinon.match(error.message));
		});
	}


	// `res.status`

	function itShouldCallResStatusWith(status) {
		_itShouldCallResStatusOnce()
		_itShouldCallResStatusWithStatus(status);
	}

	function _itShouldCallResStatusOnce() {
		it('should call `res.status` once', () => {
			expect(res.status).to.have.been.calledOnce;
		});
	}

	function _itShouldCallResStatusWithStatus(status) {
		it(`should call "res.status" with status ${ status }`, () => {
			expect(res.status).to.have.been.calledWith(status);
		});
	}


	// `res.send`

	function itShouldCallResSendWithError(msg, type) {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithOneParam();
		_itShouldCallResSendWithMessage(msg);
		_itShouldCallResSendWithType(type);
	}

	function itShouldCallResSendWithReorError(type) {
		_itShouldCallResSendOnce();
		_itShouldCallResSendWithOneParam();
		_itShouldCallResSendWithErrorMessage();
		_itShouldCallResSendWithType(type);
	}

	function _itShouldCallResSendOnce() {
		it('should call `res.send` once', () => {
			expect(res.send).to.have.been.calledOnce;
		});
	}

	function _itShouldCallResSendWithOneParam() {
		it(`should call "res.send" with has one params`, () => {
			expect(res.send.getCall(0).args).to.be.lengthOf(1);
		});
	}

	function _itShouldCallResSendWithMessage(msg) {
		it('should call `res.send` with `message`', () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message').which.deep.equals(req.i18n.__(msg));
		});
	}

	function _itShouldCallResSendWithErrorMessage() {
		it('should call `res.send` with `message`', () => {
			expect(res.send.getCall(0).args[0]).to.have.property('message').which.deep.equals(error.localizedMessage);
		});
	}

	function _itShouldCallResSendWithType(type) {
		it('should call `res.send` with `type`', () => {
			expect(res.send.getCall(0).args[0]).to.have.property('type').which.deep.equals(req.i18n.__(type));
		});
	}


	// `res.json`

	function itShouldCallResJsonNormally() {
		_itShouldCallResJsonOnce();
		_itShouldCallResJsonWithTheExcludedBlocs();
		_itShouldCallResJsonWithOneParam();
	}

	function _itShouldCallResJsonOnce () {
		it('should call `res.json` once', () => {
			expect(res.json).to.have.been.calledOnce;
		});
	}

	function _itShouldCallResJsonWithOneParam () {
		it('should call `res.json` one param', () => {
			expect(res.json.getCall(0).args).to.have.lengthOf(1);
		});
	}

	function _itShouldCallResJsonWithTheExcludedBlocs () {
		it('should call `res.json` with the excluded blocs', () => {
			expect(res.json).to.have.been.calledWith(exclusionBlocs);
		});
	}

	function itShouldNotCallResJson() {
		it('should not call `res.json`', () => {
			expect(res.json).to.not.have.been.called;
		});
	}
});
