'use strict';

// Testing libraries
const chai = require('chai');
const sinon = require('sinon');
chai.use(require('sinon-chai'));
chai.use(require('chai-things'));
const expect = chai.expect;

// Testing helpers
const loggerHelper = require('../../../loggerHelper');
const i18n = require('../../../translationHelper').i18n;

// Libraries
require('../../../../lib/models/user');
const ReorientationError = require('../../../../lib/ReorientationError');
const errorCodes = require('../../../../lib/errorCodes');
const emailUtils = require('../../../../lib/emailUtils');
const User = require('mongoose').model('User');
const roleTypes = require('../../../../lib/roles').roleTypes;
const CHANGE_LOCATION_TYPE = require('../../../../lib/locationChangeType');

// System under test
const sut = require('../../../../lib/userManager').activateUser;

describe('userManager.activateUser()', () => {
	let placeIds, foundUser, updatedUser, email, error, sendConfirmationEmail, lieuPratique, oldLieuPratique, oldRole, role, body, requestedChangeType;
	let resultingError, resultingUser, resultingUpdatedUser;

	before(() => {
		loggerHelper.stub();
	});

	after(() => {
		loggerHelper.restore();
	});

	it('is 4 parameters function', () => {
		expect(sut).to.be.a('Function').of.length(4);
	});

	describe(`when 'User.findOne' returns an error`, () => {
		before((done) => {
			stubDependencies();

			error = new Error('Some User.findOne low level error');
			User.findOne.callsFake((email, callback) => callback(error, null));

			sut(
				body,
				placeIds,
				i18n,
				(err, user, updateUser) => {
					resultingError = err;
					resultingUser = user;
					resultingUpdatedUser = updateUser;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `User.findOne`
		itShouldCallUserFindOneNormally();

		// `User.findOneAndUpdate`
		itShouldNotCallUserFindOneAndUpdate();

		// `emailUtils.sendEmail`
		itShouldNotCallEmailUtilsSendEmail();

		// `resultingUser`
		itShouldNotResultWithUser();

		// `resultingUpdatedUser`
		itShouldNotResultWithUpdatedUser();

		// `resultingError`
		itShouldResultWithError('Some User.findOne low level error');
	});

	describe(`when 'User.findOne' raises a 'noSuchUser' error`, () => {
		before((done) => {
			stubDependencies();

			User.findOne.callsFake((email, callback) => callback(null, null));

			sut(
				body,
				placeIds,
				i18n,
				(err, user, updateUser) => {
					resultingError = err;
					resultingUser = user;
					resultingUpdatedUser = updateUser;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `User.findOne`
		itShouldCallUserFindOneNormally();

		// `User.findOneAndUpdate`
		itShouldNotCallUserFindOneAndUpdate();

		// `emailUtils.sendEmail`
		itShouldNotCallEmailUtilsSendEmail();

		// `resultingUser`
		itShouldNotResultWithUser();

		// `resultingUpdatedUser`
		itShouldNotResultWithUpdatedUser();

		// `resultingError`
		itShouldResultWithReorError(errorCodes.NoSuchUser, 'User account not found');
	});

	describe(`when 'User.findOne' raises a 'noRoleSet' error by having a null role`, () => {
		before((done) => {
			stubDependencies();

			role = null;
			body.role = role;

			User.findOne.callsFake((email, callback) => callback(null, foundUser));

			sut(
				body,
				placeIds,
				i18n,
				(err, user, updateUser) => {
					resultingError = err;
					resultingUser = user;
					resultingUpdatedUser = updateUser;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `User.findOne`
		itShouldCallUserFindOneNormally();

		// `User.findOneAndUpdate`
		itShouldNotCallUserFindOneAndUpdate();

		// `emailUtils.sendEmail`
		itShouldNotCallEmailUtilsSendEmail();

		// `resultingUser`
		itShouldNotResultWithUser();

		// `resultingUpdatedUser`
		itShouldNotResultWithUpdatedUser();

		// `resultingError`
		itShouldResultWithReorError(errorCodes.NoRoleSet, 'User role not set');
	});

	describe(`when 'User.findOne' raises a 'noRoleSet' error by having an empty role`, () => {
		before((done) => {
			stubDependencies();

			role = '';
			body.role = role;

			User.findOne.callsFake((email, callback) => callback(null, foundUser));

			sut(
				body,
				placeIds,
				i18n,
				(err, user, updateUser) => {
					resultingError = err;
					resultingUser = user;
					resultingUpdatedUser = updateUser;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `User.findOne`
		itShouldCallUserFindOneNormally();

		// `User.findOneAndUpdate`
		itShouldNotCallUserFindOneAndUpdate();

		// `emailUtils.sendEmail`
		itShouldNotCallEmailUtilsSendEmail();

		// `resultingUser`
		itShouldNotResultWithUser();

		// `resultingUpdatedUser`
		itShouldNotResultWithUpdatedUser();

		// `resultingError`
		itShouldResultWithReorError(errorCodes.NoRoleSet, 'User role not set');
	});

	describe(`when 'User.findOne' raises a 'Gone' error`, () => {
		before((done) => {
			stubDependencies();

			foundUser.deleted = true;
			User.findOne.callsFake((email, callback) => callback(null, foundUser));

			sut(
				body,
				placeIds,
				i18n,
				(err, user, updateUser) => {
					resultingError = err;
					resultingUser = user;
					resultingUpdatedUser = updateUser;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `User.findOne`
		itShouldCallUserFindOneNormally();

		// `User.findOneAndUpdate`
		itShouldNotCallUserFindOneAndUpdate();

		// `emailUtils.sendEmail`
		itShouldNotCallEmailUtilsSendEmail();

		// `resultingUser`
		itShouldNotResultWithUser();

		// `resultingUpdatedUser`
		itShouldNotResultWithUpdatedUser();

		// `resultingError`
		itShouldResultWithReorError(errorCodes.Gone, 'User is already deleted');
	});

	describe(`when 'User.findOne' raises a 'NoRoleChange' error when the role update is not valid`, () => {
		const roleUpdates = [
			{ oldRole: roleTypes.GESTIONNAIREETABLISSEMENT, newRole: roleTypes.GESTIONNAIRECLINIC },
			{ oldRole: roleTypes.GESTIONNAIREETABLISSEMENT, newRole: roleTypes.AGENTCLINIC },
			{ oldRole: roleTypes.PROFILSTATISTICS, newRole: roleTypes.GESTIONNAIRECLINIC },
			{ oldRole: roleTypes.PROFILSTATISTICS, newRole: roleTypes.AGENTCLINIC },
			{ oldRole: roleTypes.GESTIONNAIREINSTALLATION, newRole: roleTypes.GESTIONNAIRECLINIC },
			{ oldRole: roleTypes.GESTIONNAIREINSTALLATION, newRole: roleTypes.AGENTCLINIC },
			{ oldRole: roleTypes.INFSEARCH, newRole: roleTypes.GESTIONNAIRECLINIC },
			{ oldRole: roleTypes.INFSEARCH, newRole: roleTypes.AGENTCLINIC },
			{ oldRole: roleTypes.INFTRIAGE, newRole: roleTypes.GESTIONNAIRECLINIC },
			{ oldRole: roleTypes.INFTRIAGE, newRole: roleTypes.AGENTCLINIC },
			{ oldRole: roleTypes.TRIAGEREADONLY, newRole: roleTypes.GESTIONNAIRECLINIC },
			{ oldRole: roleTypes.TRIAGEREADONLY, newRole: roleTypes.AGENTCLINIC },
			{ oldRole: roleTypes.GESTIONNAIRECLINIC, newRole: roleTypes.GESTIONNAIREETABLISSEMENT },
			{ oldRole: roleTypes.GESTIONNAIRECLINIC, newRole: roleTypes.PROFILSTATISTICS },
			{ oldRole: roleTypes.GESTIONNAIRECLINIC, newRole: roleTypes.GESTIONNAIREINSTALLATION },
			{ oldRole: roleTypes.GESTIONNAIRECLINIC, newRole: roleTypes.INFSEARCH },
			{ oldRole: roleTypes.GESTIONNAIRECLINIC, newRole: roleTypes.INFTRIAGE },
			{ oldRole: roleTypes.GESTIONNAIRECLINIC, newRole: roleTypes.TRIAGEREADONLY },
			{ oldRole: roleTypes.AGENTCLINIC, newRole: roleTypes.GESTIONNAIREETABLISSEMENT },
			{ oldRole: roleTypes.AGENTCLINIC, newRole: roleTypes.PROFILSTATISTICS },
			{ oldRole: roleTypes.AGENTCLINIC, newRole: roleTypes.GESTIONNAIREINSTALLATION },
			{ oldRole: roleTypes.AGENTCLINIC, newRole: roleTypes.INFSEARCH },
			{ oldRole: roleTypes.AGENTCLINIC, newRole: roleTypes.INFTRIAGE },
			{ oldRole: roleTypes.AGENTCLINIC, newRole: roleTypes.TRIAGEREADONLY }
		]
		roleUpdates.forEach(roleUpdate => {
			describe(`when old role is '${roleUpdate.oldRole}' and new role is '${roleUpdate.newRole}'.`, () => {
				before((done) => {
					stubDependencies();
		
					foundUser.role = roleUpdate.oldRole;
					User.findOne.callsFake((email, callback) => callback(null, foundUser));
	
					body.role = roleUpdate.newRole;
		
					sut(
						body,
						placeIds,
						i18n,
						(err, user, updateUser) => {
							resultingError = err;
							resultingUser = user;
							resultingUpdatedUser = updateUser;
							done();
						}
					);
				});
		
				after(restoresAllStubs);
		
				// `User.findOne`
				itShouldCallUserFindOneNormally();
		
				// `User.findOneAndUpdate`
				itShouldNotCallUserFindOneAndUpdate();
		
				// `emailUtils.sendEmail`
				itShouldNotCallEmailUtilsSendEmail();
		
				// `resultingUser`
				itShouldNotResultWithUser();
		
				// `resultingUpdatedUser`
				itShouldNotResultWithUpdatedUser();
		
				// `resultingError`
				itShouldResultWithReorError(errorCodes.NoRoleChange, 'User role not change');
			});
		});
	});

	describe(`when 'User.findOne' raises a 'Forbidden' error`, () => {
		before((done) => {
			stubDependencies();

			//role change is not valid
			foundUser.lieuPratique = "999";
			User.findOne.callsFake((email, callback) => callback(null, foundUser));

			sut(
				body,
				placeIds,
				i18n,
				(err, user, updateUser) => {
					resultingError = err;
					resultingUser = user;
					resultingUpdatedUser = updateUser;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `User.findOne`
		itShouldCallUserFindOneNormally();

		// `User.findOneAndUpdate`
		itShouldNotCallUserFindOneAndUpdate();

		// `emailUtils.sendEmail`
		itShouldNotCallEmailUtilsSendEmail();

		// `resultingUser`
		itShouldNotResultWithUser();

		// `resultingUpdatedUser`
		itShouldNotResultWithUpdatedUser();

		// `resultingError`
		itShouldResultWithReorError(errorCodes.Forbidden, 'does not have authority on requested user');
	});

	describe(`when 'User.findOneAndUpdate' raises an error`, () => {
		before((done) => {
			stubDependencies();

			error = new Error('Some User.findOneAndUpdate low level error');
			User.findOneAndUpdate.callsFake((email, doc, options, callback) => callback(error, null));

			sut(
				body,
				placeIds,
				i18n,
				(err, user, updateUser) => {
					resultingError = err;
					resultingUser = user;
					resultingUpdatedUser = updateUser;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `User.findOne`
		itShouldCallUserFindOneNormally();

		// `User.findOneAndUpdate`
		itShouldCallUserFindOneAndUpdateNormally();

		// `emailUtils.sendEmail`
		itShouldNotCallEmailUtilsSendEmail();

		// `resultingUser`
		itShouldNotResultWithUser();

		// `resultingUpdatedUser`
		itShouldNotResultWithUpdatedUser();

		// `resultingError`
		itShouldResultWithError('Some User.findOneAndUpdate low level error');
	});

	describe(`when 'emailUtils.sendEmail' raises an error`, () => {
		before((done) => {
			stubDependencies();

			error = new Error('Some emailUtils.sendEmail low level error');
			emailUtils.sendEmail.callsFake((user, template, locales, callback) => callback(error));

			sut(
				body,
				placeIds,
				i18n,
				(err, user, updateUser) => {
					resultingError = err;
					resultingUser = user;
					resultingUpdatedUser = updateUser;
					done();
				}
			);
		});

		after(restoresAllStubs);

		// `User.findOne`
		itShouldCallUserFindOneNormally();

		// `User.findOneAndUpdate`
		itShouldCallUserFindOneAndUpdateNormally();

		// `emailUtils.sendEmail`
		itShouldCallEmailUtilsSendEmailNormally();

		// `resultingUser`
		itShouldNotResultWithUser();

		// `resultingUpdatedUser`
		itShouldNotResultWithUpdatedUser();

		// `resultingError`
		itShouldResultWithError('Some emailUtils.sendEmail low level error');
	});

	describe(`usually`, () => {
		describe('without multiLocationsUser item', () => {
			before((done) => {
				stubDependencies();

				sut(
					body,
					placeIds,
					i18n,
					(err, user, updateUser) => {
						resultingError = err;
						resultingUser = user;
						resultingUpdatedUser = updateUser;
						done();
					}
				);
			});

			after(restoresAllStubs);

			// `User.findOne`
			itShouldCallUserFindOneNormally();

			// `User.findOneAndUpdate`
			itShouldCallUserFindOneAndUpdateNormally();
			itShouldCallUserFindOneAndUpdateOnceWithSetToProperValues();

			// `emailUtils.sendEmail`
			itShouldCallEmailUtilsSendEmailNormally();

			// `resultingUser`
			itShouldResultWithUser();

			// `resultingUpdatedUser`
			itShouldResultWithUpdatedUser();

			// `resultingError`
			itShouldNotReturnAnError();
		});

		describe('without multiLocationsUser item - downgrading a gestEtablissement', () => {
			before((done) => {
				stubDependencies();

				lieuPratique = '101';
				body.lieuPratique = lieuPratique;

				oldLieuPratique = '200';
				body.oldLieuPratique = oldLieuPratique;

				oldRole = roleTypes.GESTIONNAIREETABLISSEMENT;
				body.oldRole = oldRole;

				role = roleTypes.INFTRIAGE;
				body.role = role;

				foundUser.lieuPratique = oldLieuPratique;
				foundUser.role = roleTypes.GESTIONNAIREETABLISSEMENT;

				updatedUser = JSON.parse(JSON.stringify(foundUser));
				updatedUser.lieuPratique = lieuPratique;
				updatedUser.role = role;

				User.findOne
					.callsFake((email, callback) => callback(null, foundUser));
				User.findOneAndUpdate
					.callsFake((email, doc, options, callback) => callback(null, foundUser, updatedUser));
				emailUtils.sendEmail
					.callsFake((user, template, locales, callback) => callback(null, foundUser, updatedUser));

				sut(
					body,
					placeIds,
					i18n,
					(err, user, updateUser) => {
						resultingError = err;
						resultingUser = user;
						resultingUpdatedUser = updateUser;
						done();
					}
				);
			});

			after(restoresAllStubs);

			// `User.findOne`
			itShouldCallUserFindOneNormally();

			// `User.findOneAndUpdate`
			itShouldCallUserFindOneAndUpdateNormally();
			itShouldCallUserFindOneAndUpdateOnceWithSetToProperValues();

			// `emailUtils.sendEmail`
			itShouldCallEmailUtilsSendEmailNormally();

			// `resultingUser`
			itShouldResultWithUser();

			// `resultingUpdatedUser`
			itShouldResultWithUpdatedUser();

			// `resultingError`
			itShouldNotReturnAnError();
		});

		describe(`when activating a multiLocationsUser item`, () => {
			before((done) => {
				stubDependencies();

				lieuPratique = '102';
				body.lieuPratique = lieuPratique;

				oldLieuPratique = '102';
				body.oldLieuPratique = oldLieuPratique;

				oldRole = roleTypes.INFSEARCH;
				body.oldRole = oldRole;

				foundUser.multipleLocations = [
					{ placeId: '101', status: true, role: roleTypes.INFTRIAGE },
					{ placeId: '102', status: false, role: roleTypes.INFSEARCH }
				];
				updatedUser = JSON.parse(JSON.stringify(foundUser));
				updatedUser.multipleLocations[1].status = true;

				User.findOne
					.callsFake((email, callback) => callback(null, foundUser));
				User.findOneAndUpdate
					.callsFake((email, doc, options, callback) => callback(null, foundUser, updatedUser));
				emailUtils.sendEmail
					.callsFake((user, template, locales, callback) => callback(null, foundUser, updatedUser));

				sut(
					body,
					placeIds,
					i18n,
					(err, user, updateUser) => {
						resultingError = err;
						resultingUser = user;
						resultingUpdatedUser = updateUser;
						done();
					}
				);
			});

			after(restoresAllStubs);

			// `User.findOne`
			itShouldCallUserFindOneNormally();

			// `User.findOneAndUpdate`
			itShouldCallUserFindOneAndUpdateWithMultipleLocationsConditions();
			itShouldCallUserFindOneAndUpdateWithMultipleLocationsSetToProperValues();

			// `emailUtils.sendEmail`
			itShouldCallEmailUtilsSendEmailNormally();

			// `resultingUser`
			itShouldResultWithUser();

			// `resultingUpdatedUser`
			itShouldResultWithUpdatedUser();

			// `resultingError`
			itShouldNotReturnAnError();
		});

		describe(`when activating a multiLocationsUser item - downgrading a user from gestEtablissement`, () => {
			before((done) => {
				stubDependencies();

				lieuPratique = '101';
				body.lieuPratique = lieuPratique;

				oldLieuPratique = '200';
				body.oldLieuPratique = oldLieuPratique;

				oldRole = roleTypes.GESTIONNAIREETABLISSEMENT;
				body.oldRole = oldRole;

				role = roleTypes.INFTRIAGE;
				body.role = role;

				foundUser.multipleLocations = [
					{ placeId: '200', status: false, role: roleTypes.GESTIONNAIREETABLISSEMENT },
					{ placeId: '102', status: true, role: roleTypes.INFSEARCH }
				];
				updatedUser = JSON.parse(JSON.stringify(foundUser));
				updatedUser.multipleLocations[0].status = true;
				updatedUser.multipleLocations[0].placeId = '101';
				updatedUser.multipleLocations[0].role = roleTypes.INFTRIAGE;

				User.findOne
					.callsFake((email, callback) => callback(null, foundUser));
				User.findOneAndUpdate
					.callsFake((email, doc, options, callback) => callback(null, foundUser, updatedUser));
				emailUtils.sendEmail
					.callsFake((user, template, locales, callback) => callback(null, foundUser, updatedUser));

				sut(
					body,
					placeIds,
					i18n,
					(err, user, updateUser) => {
						resultingError = err;
						resultingUser = user;
						resultingUpdatedUser = updateUser;
						done();
					}
				);
			});

			after(restoresAllStubs);

			// `User.findOne`
			itShouldCallUserFindOneNormally();

			// `User.findOneAndUpdate`
			itShouldCallUserFindOneAndUpdateWithMultipleLocationsConditions();
			itShouldCallUserFindOneAndUpdateWithMultipleLocationsSetToProperValues();

			// `emailUtils.sendEmail`
			itShouldCallEmailUtilsSendEmailNormally();

			// `resultingUser`
			itShouldResultWithUser();

			// `resultingUpdatedUser`
			itShouldResultWithUpdatedUser();

			// `resultingError`
			itShouldNotReturnAnError();
		});

		describe(`when activating a multiLocationsUser item - transfer request`, () => {
			before((done) => {
				stubDependencies();

				requestedChangeType = CHANGE_LOCATION_TYPE.TRANSFER;
				body.requestedChangeType = requestedChangeType;

				lieuPratique = '102';
				body.lieuPratique = lieuPratique;

				oldLieuPratique = '102';
				body.oldLieuPratique = oldLieuPratique;

				role = roleTypes.INFTRIAGE;
				body.role = role;

				oldRole = roleTypes.UNSET;
				body.oldRole = oldRole;

				foundUser.multipleLocations = [
					{ placeId: '101', status: true, role: roleTypes.INFTRIAGE },
					{ placeId: '102', status: false, role: roleTypes.UNSET, requestedChangeType: CHANGE_LOCATION_TYPE.TRANSFER }
				];
				updatedUser = JSON.parse(JSON.stringify(foundUser));
				updatedUser.multipleLocations[0].status = false;
				updatedUser.multipleLocations[1].status = true;
				updatedUser.multipleLocations[1].role = roleTypes.INFTRIAGE;

				User.findOne
					.callsFake((email, callback) => callback(null, foundUser));
				User.findOneAndUpdate
					.callsFake((email, doc, options, callback) => callback(null, foundUser, updatedUser));
				emailUtils.sendEmail
					.callsFake((user, template, locales, callback) => callback(null, foundUser, updatedUser));

				sut(
					body,
					placeIds,
					i18n,
					(err, user, updateUser) => {
						resultingError = err;
						resultingUser = user;
						resultingUpdatedUser = updateUser;
						done();
					}
				);
			});

			after(restoresAllStubs);

			// `User.findOne`
			itShouldCallUserFindOneNormally();

			// `User.findOneAndUpdate`
			itShouldCallUserFindOneAndUpdateWithMultipleLocationsConditions();
			itShouldCallUserFindOneAndUpdateWithMultipleLocationsSetToProperValues();

			// `emailUtils.sendEmail`
			itShouldCallEmailUtilsSendEmailNormally();

			// `resultingUser`
			itShouldResultWithUser();

			// `resultingUpdatedUser`
			itShouldResultWithUpdatedUser();

			// `resultingError`
			itShouldNotReturnAnError();
		});

		describe(`when activating a multiLocationsUser item - add request`, () => {
			before((done) => {
				stubDependencies();

				requestedChangeType = CHANGE_LOCATION_TYPE.ADD;
				body.requestedChangeType = requestedChangeType;

				lieuPratique = '102';
				body.lieuPratique = lieuPratique;

				oldLieuPratique = '102';
				body.oldLieuPratique = oldLieuPratique;

				oldRole = roleTypes.UNSET;
				body.oldRole = oldRole;

				role = roleTypes.INFTRIAGE;
				body.role = role;

				foundUser.multipleLocations = [
					{ placeId: '101', status: true, role: roleTypes.INFTRIAGE },
					{ placeId: '102', status: false, role: roleTypes.UNSET, requestedChangeType: CHANGE_LOCATION_TYPE.ADD }
				];
				updatedUser = JSON.parse(JSON.stringify(foundUser));
				updatedUser.multipleLocations[1].status = true;
				updatedUser.multipleLocations[1].role = roleTypes.INFTRIAGE;

				User.findOne
					.callsFake((email, callback) => callback(null, foundUser));
				User.findOneAndUpdate
					.callsFake((email, doc, options, callback) => callback(null, foundUser, updatedUser));
				emailUtils.sendEmail
					.callsFake((user, template, locales, callback) => callback(null, foundUser, updatedUser));

				sut(
					body,
					placeIds,
					i18n,
					(err, user, updateUser) => {
						resultingError = err;
						resultingUser = user;
						resultingUpdatedUser = updateUser;
						done();
					}
				);
			});

			after(restoresAllStubs);

			// `User.findOne`
			itShouldCallUserFindOneNormally();

			// `User.findOneAndUpdate`
			itShouldCallUserFindOneAndUpdateWithMultipleLocationsConditions();
			itShouldCallUserFindOneAndUpdateWithMultipleLocationsSetToProperValues();

			// `emailUtils.sendEmail`
			itShouldCallEmailUtilsSendEmailNormally();

			// `resultingUser`
			itShouldResultWithUser();

			// `resultingUpdatedUser`
			itShouldResultWithUpdatedUser();

			// `resultingError`
			itShouldNotReturnAnError();
		});

		describe(`when activating a multiLocationsUser item and user is inactivated`, () => {
			before((done) => {
				stubDependencies();

				lieuPratique = '102';
				body.lieuPratique = lieuPratique;

				oldLieuPratique = '102';
				body.oldLieuPratique = oldLieuPratique;

				oldRole = roleTypes.INFSEARCH;
				body.oldRole = oldRole;

				role = roleTypes.INFTRIAGE;
				body.role = role;

				foundUser.multipleLocations = [
					{ placeId: '101', status: false, role: roleTypes.INFTRIAGE },
					{ placeId: '102', status: false, role: roleTypes.INFSEARCH }
				];
				foundUser.activated = false;
				updatedUser = JSON.parse(JSON.stringify(foundUser));
				updatedUser.activated = true;
				updatedUser.role = roleTypes.INFSEARCH;
				updatedUser.lieuPratique = '102';
				updatedUser.multipleLocations[1].status = true;

				User.findOne
					.callsFake((email, callback) => callback(null, foundUser));
				User.findOneAndUpdate
					.callsFake((email, doc, options, callback) => callback(null, foundUser, updatedUser));
				emailUtils.sendEmail
					.callsFake((user, template, locales, callback) => callback(null, foundUser, updatedUser));

				sut(
					body,
					placeIds,
					i18n,
					(err, user, updateUser) => {
						resultingError = err;
						resultingUser = user;
						resultingUpdatedUser = updateUser;
						done();
					}
				);
			});

			after(restoresAllStubs);

			// `User.findOne`
			itShouldCallUserFindOneNormally();

			// `User.findOneAndUpdate`
			itShouldCallUserFindOneAndUpdateNormally();
			itShouldCallUserFindOneAndUpdateWithMultipleLocationsConditions();
			itShouldCallUserFindOneAndUpdateOnceWithSetToProperValues();
			itShouldCallUserFindOneAndUpdateWithMultipleLocationsSetToProperValues();

			// `emailUtils.sendEmail`
			itShouldCallEmailUtilsSendEmailNormally();

			// `resultingUser`
			itShouldResultWithUser();

			// `resultingUpdatedUser`
			itShouldResultWithUpdatedUser();

			// `resultingError`
			itShouldNotReturnAnError();
		});
	});

	function stubDependencies() {
		placeIds = ['101', '102', '103', '104', '200'];
		lieuPratique = '101';
		oldLieuPratique = '101';
		email = 'someuser@org.com';
		sendConfirmationEmail = "true";
		oldRole = roleTypes.UNSET;
		role = roleTypes.INFTRIAGE;
		requestedChangeType = {};
		body = {
			email,
			sendConfirmationEmail,
			lieuPratique,
			oldLieuPratique,
			role,
			oldRole,
			requestedChangeType
		};
		foundUser = {
			email: email,
			deleted: false,
			activated: false,
			lieuPratique: oldLieuPratique,
			role: roleTypes.UNSET
		};
		updatedUser = JSON.parse(JSON.stringify(foundUser));

		sinon.stub(User, 'findOne')
			.callsFake((email, callback) => callback(null, foundUser));
		sinon.stub(User, 'findOneAndUpdate')
			.callsFake((email, doc, options, callback) => callback(null, foundUser, updatedUser));
		sinon.stub(emailUtils, 'sendEmail')
			.callsFake((user, template, locales, callback) => callback(null, foundUser, updatedUser));
	}

	function restoresAllStubs() {
		User.findOne.restore();
		User.findOneAndUpdate.restore();
		emailUtils.sendEmail.restore();
	}


	// `User.findOne`

	function itShouldCallUserFindOneNormally() {
		it(`should call 'User.findOne' once`, () => {
			expect(User.findOne).to.have.been.calledOnce;
		});
		it(`should call 'User.findOne' with 2 arguments`, () => {
			expect(User.findOne.getCall(0).args).to.have.lengthOf(2);
		});
		it(`should call 'User.findOne' with matching type arguments`, () => {
			expect(User.findOne).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'User.findOne' with email as first argument`, () => {
			expect(User.findOne.getCall(0).args[0])
				.to.have.property('email')
				.which.deep.equals(email);
		});
	}


	// `User.findOneAndUpdate`

	function itShouldCallUserFindOneAndUpdateNormally() {
		it(`should call 'User.findOneAndUpdate' once`, () => {
			expect(User.findOneAndUpdate).to.have.been.calledOnce;
		});
		it(`should call 'User.findOneAndUpdate' with 4 arguments`, () => {
			expect(User.findOneAndUpdate.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'User.findOneAndUpdate' with matching type arguments`, () => {
			expect(User.findOneAndUpdate).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.object,
				sinon.match.object,
				sinon.match.func
			);
		});
		it(`should call 'User.findOneAndUpdate' with the email as first argument`, () => {
			expect(User.findOneAndUpdate.getCall(0).args[0])
				.to.have.property('email')
				.which.deep.equals(email);
		});
	}

	function itShouldCallUserFindOneAndUpdateOnceWithSetToProperValues() {
		it(`should call 'User.findOneAndUpdate' with $set property with arguments`, () => {
			expect(User.findOneAndUpdate.getCall(0).args[1]).to.have.property('$set')
				.which.has.property('activated')
				.which.equals(true);
			expect(User.findOneAndUpdate.getCall(0).args[1]).to.have.property('$set')
				.which.has.property('role')
				.which.equals(roleTypes.INFTRIAGE);
			expect(User.findOneAndUpdate.getCall(0).args[1]).to.have.property('$set')
				.which.has.property('lieuPratique')
				.which.equals(lieuPratique);
		});
	}

	function itShouldCallUserFindOneAndUpdateWithMultipleLocationsConditions() {
		it(`should call 'User.findOneAndUpdate' with multipleLocations conditions`, () => {
			expect(User.findOneAndUpdate).to.have.been.calledOnce;
			expect(User.findOneAndUpdate.getCall(0).args[2])
				.which.has.property("new")
				.which.equals(true);
			expect(User.findOneAndUpdate).to.have.been.calledWithMatch(conditions =>
				conditions.email == email
			);
		});
	}

	function itShouldCallUserFindOneAndUpdateWithMultipleLocationsSetToProperValues() {
		it(`should call 'User.findOneAndUpdate' with $set property with arguments`, () => {
			expect(User.findOneAndUpdate.getCall(0).args[1]).to.have.property('$set')
				.which.has.property("activated")
				.which.equals(true);
			expect(User.findOneAndUpdate.getCall(0).args[1]).to.have.property('$set')
				.which.has.property("role")
				.which.equals(roleTypes.INFTRIAGE);
			expect(User.findOneAndUpdate.getCall(0).args[1]).to.have.property('$set')
				.which.has.property("lieuPratique")
				.which.equals(lieuPratique);
		});
	}

	function itShouldNotCallUserFindOneAndUpdate() {
		it(`should not call 'User.findOneAndUpdate'`, () => {
			expect(User.findOneAndUpdate).to.not.have.been.called;
		});
	}


	// `emailUtils.sendEmail`

	function itShouldCallEmailUtilsSendEmailNormally() {
		it(`should call 'emailUtils.sendEmail' once`, () => {
			expect(emailUtils.sendEmail).to.have.been.calledOnce;
		});
		it(`should call 'emailUtils.sendEmail' with 4 arguments`, () => {
			expect(emailUtils.sendEmail.getCall(0).args).to.have.lengthOf(4);
		});
		it(`should call 'emailUtils.sendEmail' with matching type arguments`, () => {
			expect(emailUtils.sendEmail).to.have.been.calledWith(
				sinon.match.object,
				sinon.match.string,
				sinon.match.object,
				sinon.match.func
			);
		});
	}

	function itShouldNotCallEmailUtilsSendEmail() {
		it(`should not call 'emailUtils.sendEmail'`, () => {
			expect(emailUtils.sendEmail).not.to.have.been.called;
		});
	}


	// `resultingUser`

	function itShouldNotResultWithUser() {
		it('should not result with a user', () => {
			expect(resultingUser).to.not.exist;
		});
	}

	function itShouldResultWithUser() {
		it('should result with a user', () => {
			expect(resultingUser).to.exist;
		});
	}


	// `resultingUpdatedUser`

	function itShouldNotResultWithUpdatedUser() {
		it('should not result with updated user', () => {
			expect(resultingUpdatedUser).to.not.exist;
		});
	}

	function itShouldResultWithUpdatedUser() {
		it('should result with updated user', () => {
			expect(resultingUpdatedUser).to.exist;
		});
	}


	// `resultingError`

	function itShouldNotReturnAnError() {
		it('does not result in an error', () => {
			expect(resultingError).not.to.exist;
		});
	}

	function itShouldResultWithError(message) {
		it('should result with an error', () => {
			expect(resultingError).to.exist;
		});
		it(`results in error message containing "${message}"`, () => {
			expect(resultingError).to.have.property('message').which.contains(message);
		});
	}

	function itShouldResultWithReorError(code, message) {
		it('should result with an error', () => {
			expect(resultingError).to.exist;
		});
		it('should result with an error of type ReorientationError', () => {
			expect(resultingError).to.be.an.instanceOf(ReorientationError);
		});
		it(`results in "${code}" error code`, () => {
			expect(resultingError).to.be.instanceOf(ReorientationError).with.property('code', code);
		});
		it(`results in error message containing "${message}"`, () => {
			expect(resultingError).to.have.property('message').which.contains(message);
		});
	}
});
