'use strict';

// Testing libraries
const chai = require('chai');
chai.use(require('sinon-chai'));
chai.use(require('chai-things'));
const expect = chai.expect;

// System under test
const sut = require('../../../lib/utils').stringToBoolean;

describe('utils.stringToBoolean', () => {
	it('is a function', () => {
		expect(sut).to.be.a('Function');
	});

	let result;
	const valueResponseArray = [
		{ parameter: 'allo', expectedResult: true, description: `when giving a random lowercase string` },
		{ parameter: 'true', expectedResult: true, description: `when giving 'true' as a string` },
		{ parameter: 'false', expectedResult: false, description: `when giving 'false' as a string` },
		{ parameter: 'yes', expectedResult: true, description: `when giving 'yes' as a string` },
		{ parameter: 'no', expectedResult: false, description: `when giving 'no' as a string` },
		{ parameter: '1', expectedResult: true, description: `when giving '1' as a string` },
		{ parameter: '0', expectedResult: false, description: `when giving '0' as a string` },
	];

	valueResponseArray.forEach(v => {
		describe(v.description, () => {
			before(() => {
				result = sut(v.parameter);
			});
	
			it(`should result with a boolean`, () => {
				expect(result).to.be.a('Boolean');
			});
			it(`should result true`, () => {
				expect(result).to.equal(v.expectedResult);
			});
		});
	});
});
