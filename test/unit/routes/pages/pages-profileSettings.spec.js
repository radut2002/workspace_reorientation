'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
chai.use(sinonChai);
const expect = chai.expect;
const mockRes = require('sinon-express-mock').mockRes;

// Testing helpers
const mockReq = require('../../../requestHelper').mockReq;

// System under test
const { roleTypes } = require('../../../../lib/roles');
const sut = require('../../../../routes/pages').profileSettings;

describe('routes/pages.js .profileSettings()', () => {
	it('is a 3 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(3);
	});

	let req, res, next, requestOptions;
	
	const roles = [
		{ role: roleTypes.GESTIONNAIREETABLISSEMENT, localizedTag: '_USERMANAGEMENT_MODAL_GEST_ETAB' },
		{ role: roleTypes.GESTIONNAIREINSTALLATION, localizedTag: '_USERMANAGEMENT_MODAL_GEST_INST' },
		{ role: roleTypes.GESTIONNAIRECLINIC, localizedTag: '_USERMANAGEMENT_MODAL_GEST_CLINIC' },
		{ role: roleTypes.AGENTCLINIC, localizedTag: '_USERMANAGEMENT_MODAL_AGT_CLINIC' },
		{ role: roleTypes.INFSEARCH, localizedTag: '_USERMANAGEMENT_MODAL_INF_SEARCH' },
		{ role: roleTypes.INFTRIAGE, localizedTag: '_USERMANAGEMENT_MODAL_INF_TRIAGE' },
		{ role: roleTypes.TRIAGEREADONLY, localizedTag: '_USERMANAGEMENT_MODAL_TRIAGE_READ_ONLY' },
		{ role: roleTypes.UNSET, localizedTag: '_USERMANAGEMENT_UNSET_ROLE' },
		{ role: roleTypes.ADMIN, localizedTag: '_USERMANAGEMENT_ADMIN_ROLE' }
	];

	roles.forEach(role => {
		describe(`usually - for role '${role.role}'`, () => {
			before(() => {
				requestOptions = {
					user: {
						role: role.role
					}
				};
	
				req = mockReq(requestOptions);
				res = mockRes();
				next = sinon.spy();
	
				sut(req, res, next);
			});
	
			// `res.render`
			itShouldCallResRenderNormally(role.localizedTag);
		});
	});

	
	// `res.render`

	function itShouldCallResRenderNormally(localizedRoleTag) {
		it(`should call 'res.render' once`, () => {
			expect(res.render).to.have.been.calledOnce;
		});
		it(`should call 'res.render' with 2 params`, () => {
			expect(res.render.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'res.render' with the pug file name`, () => {
			expect(res.render.getCall(0).args[0]).to.deep.equal('profileSettings.pug');
		});
		it(`should call 'res.render' with 'title' in second arg`, () => {
			expect(res.render.getCall(0).args[1]).to.have.property('title').which.deep.equals(req.i18n.__('_NAVIGATION_PROFILE'));
		});
		it(`should call 'res.render' with 'foundRdvInfo' in second arg`, () => {
			expect(res.render.getCall(0).args[1]).to.have.property('localizedUserRole').which.deep.equals(req.i18n.__(localizedRoleTag));
		});
	}
});
