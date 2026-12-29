'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
chai.use(require('sinon-chai'));
chai.use(require('chai-things'));
const expect = chai.expect;

// Libraries
const RDV_STATUSES = require('../../../../lib/rdvManager').RDV_STATUSES;

// System under test
const sut = require('../../../../lib/rdvManager').getRevertRdvStatus;

describe('rdvManager.getRevertRdvStatus()', () => {
	let resultingResult;

	it('is 1 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(1);
	});

    describe(`when appointment's status is ${RDV_STATUSES.ARRIVED}`, () => {
        before(() => {
            stubDependencies();

            resultingResult = sut(RDV_STATUSES.ARRIVED);
        });

        after(restoresAllStubs);

        it(`should return ${RDV_STATUSES.TAKEN}`, () => {
            expect(resultingResult).to.deep.equals(RDV_STATUSES.TAKEN);
        });
    });

    describe(`when appointment's status is ${RDV_STATUSES.REMOVED}`, () => {
        before(() => {
            stubDependencies();

            resultingResult = sut(RDV_STATUSES.REMOVED);
        });

        after(restoresAllStubs);

        it(`should return ${RDV_STATUSES.TAKEN}`, () => {
            expect(resultingResult).to.deep.equals(RDV_STATUSES.TAKEN);
        });
    });

    describe(`when appointment's status is ${RDV_STATUSES.CANCELED}`, () => {
        before(() => {
            stubDependencies();

            resultingResult = sut(RDV_STATUSES.CANCELED);
        });

        after(restoresAllStubs);

        it(`should return ${RDV_STATUSES.TAKEN}`, () => {
            expect(resultingResult).to.deep.equals(RDV_STATUSES.TAKEN);
        });
    });

    describe(`when appointment's status is ${RDV_STATUSES.SEEN}`, () => {
        before(() => {
            stubDependencies();

            resultingResult = sut(RDV_STATUSES.SEEN);
        });

        after(restoresAllStubs);

        it(`should return ${RDV_STATUSES.ARRIVED}`, () => {
            expect(resultingResult).to.deep.equals(RDV_STATUSES.ARRIVED);
        });
    });

    describe(`when appointment's status is ${RDV_STATUSES.LEFT}`, () => {
        before(() => {
            stubDependencies();

            resultingResult = sut(RDV_STATUSES.LEFT);
        });

        after(restoresAllStubs);

        it(`should return ${RDV_STATUSES.ARRIVED}`, () => {
            expect(resultingResult).to.deep.equals(RDV_STATUSES.ARRIVED);
        });
    });

    describe(`when appointment's status is ${RDV_STATUSES.RETURNED}`, () => {
        before(() => {
            stubDependencies();

            resultingResult = sut(RDV_STATUSES.RETURNED);
        });

        after(restoresAllStubs);

        it(`should return ${RDV_STATUSES.SEEN}`, () => {
            expect(resultingResult).to.deep.equals(RDV_STATUSES.SEEN);
        });
    });
    
    describe(`when appointment's status is ${RDV_STATUSES.TAKEN}`, () => {
        before(() => {
            stubDependencies();

            resultingResult = sut(RDV_STATUSES.TAKEN);
        });

        after(restoresAllStubs);

        it(`should return null`, () => {
            expect(resultingResult).to.not.exist;
        });
    });
    
	function stubDependencies() { }

	function restoresAllStubs() { }
});
