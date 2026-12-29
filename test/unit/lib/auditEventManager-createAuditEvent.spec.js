'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;

// Testing helpers
require('./../../../lib/db.js');
const loggerHelper = require('../../loggerHelper');
const tzid = "America/New_York";
const moment = require('moment-timezone');
moment.tz.setDefault(tzid);

// System under test

const AuditEvent = require('mongoose').model('Audit_event');
const sut = require('../../../lib/auditEventManager').createAuditEvent;

describe('lib/auditEventManager.js .createAuditEvent()', () => {
	let error, resultingError, resultingPlaces, auditEventParam;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is a 2 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(2);
	});

	describe('usually', () => {
		before(done => {
			stubDependencies();

			sut(
				auditEventParam,
				(err, result) => {
					done();
				}
			);
		});

		after(restoresAllStubs);

        // `AuditEvent.create`
        itShouldCallAuditEventCreateNormally();
        
	});

	function stubDependencies() {
        auditEventParam = {
            user: {
                email: 'a@b.c'
            },
            netAddress: '123456',
            actionType: 'some action',
            objectType: 'some object type',
            reference: 'some reference',
            properties: [
                {
                    propertyType: 'some property',
                    propertyValue: 'some value'
                }
            ]
        }

        sinon.stub(AuditEvent, 'create').callsFake((event, callback) => callback(null, {}));
	}

	function restoresAllStubs() {
        AuditEvent.create.restore();
	}


    // `AuditEvent.create`

    function itShouldCallAuditEventCreateNormally() {
        it(`should call 'AuditEvent.create' once`, () => {
            expect(AuditEvent.create).to.have.been.calledOnce;
        });
        it(`should call 'AuditEvent.create' with 2 arguments`, () => {
            expect(AuditEvent.create.getCall(0).args).to.have.lengthOf(2);
        });
        it(`should call 'AuditEvent.create' with matching type arguments`, () => {
            expect(AuditEvent.create).to.have.been.calledWith(
                sinon.match.object,
                sinon.match.func
            );
        });
        const eventProps = [ 'userId', 'networkAddress', 'timestamp', 'action', 'auditObjects' ];
        eventProps.forEach(prop => {
            it(`should call 'AuditEvent.create' with ${prop} property`, () => {
                expect(AuditEvent.create.getCall(0).args[0])
                    .to.have.property(prop).which.exist;
            });
        });
    }
});