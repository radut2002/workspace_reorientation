const moment = require('moment');
require('dotenv').config(); //This is used to load env vars like db infos and api keys
const userManager = require('../lib/userManager');
const displayModes = require('../lib/models/user').DISPLAY_MODE_ENUM;
const roleTypes = require('../lib/roles').roleTypes;
const placeManager = require('../lib/placeManager');
const complaintManager = require('../lib/complaintManager');
const rdvManager = require('../lib/rdvManager');
const doctorManager = require('../lib/doctorManager');
const administrativeRegionManager = require('../lib/administrativeRegionManager');
const ipLocationService = require('../lib/ipLocationService');
const logger = require('../lib/logger');
const placeTypes = require('../lib/placeTypes');
const trialPathologies = require('../lib/trialPathologies');
const pandemicPathologies = require('../lib/pandemicPathologies');
const licenseTypes = require('../lib/license').licenseTypes;
const colors = require('../lib/colors');
const utils = require('../lib/utils');
const exportsRoutes = require('./exports');
const async = require('async');
const errorCodes = require('../lib/errorCodes');
const ReorientationError = require('../lib/ReorientationError');
const sisterClinicTypes = require('../lib/models/place').sisterClinicTypes;
const RDV_TYPES = require('./../lib/rdvTypes').RDV_TYPES;
const CASE_TYPES = require('./../lib/caseTypes').CASE_TYPES;
const APPT_DESTINATION = require('./../lib/apptDestination').APPT_DESTINATION;
const instanceLocation = process.env.REOR_INSTANCE || 'NA';
const defaultCountryRestrictions = (instanceLocation) === 'EU' ? "FR" : "CA";

/*
	about route.
*/

/**
 * Returns the about page.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.about = (req, res, next) => {
	res.render('about.pug', {
		title: req.i18n.__('_ABOUT_TITLE')
	});
};

/*
	auth route.
*/

/**
 * Returns the auth page.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.auth = (req, res, next) => {
	async.parallel([
		(callback) => {
			ipLocationService.getLocation(req.ip, ['continent_code', 'country_code', 'region_code'], (err, result) => {
				if (err) {
					logger.error(`[App] ipLocationService: Error while fetching ip location information from ` +
						`external API (ipStack). from="${req.ip}", error type="${err.type}", error info="${err.info}"`);
					callback(null, null);
				} else {
					if (result) {
						callback(null, {
							continentCode: result.continent_code,
							countryCode: result.country_code,
							regionCode: result.region_code
						});
					} else {
						callback(null, null);
					}
				}
			});
		},
		(callback) => {
			const countryCode = defaultCountryRestrictions; //possible values : CA, FR
			administrativeRegionManager.getRegions(countryCode, null, { regionName: 1 }, (err, result) => {
				if (err) {
					callback(null, []);
				} else {
					callback(null, result);
				}
			});
		},
		(callback) => {
			placeManager.getRegistrablePlaces(callback);
		}
	], (err, results) => {
		if (err) return next(err);

		const clinics = [];
		const hospitals = [];
		results[2].forEach((place) => {
			if (place.placeType === placeTypes.clinic) {
				clinics.push(place);
			} else {
				hospitals.push(place);
			}
		});

		res.render('auth.pug', {
			title: req.i18n.__('_AUTH_CONNECTION_NAV_TITLE'),
			currentRegion: results[0],
			regions: results[1],
			places: {
				clinics: clinics,
				hospitals: hospitals
			},
			isCaptchaValidation: !utils.stringToBoolean(process.env.RECAPTCHA_OFF),
			captchaSiteKey: process.env.RECAPTCHA_SITE_KEY,
			emailRegEx: utils.emailRegEx,
			xssPreventionRegEx: utils.xssPreventionRegex,
			passwordRegEx: utils.passwordRegEx,
			firstNameLastNameRegEx: utils.firstNameLastNameRegEx,
			phoneNumber: {
				mask: utils.phoneMask[res.locals.reorInstance],
				regex: utils.phoneRegex[res.locals.reorInstance]
			},
			extensionRegEx: utils.extensionRegEx,
			isAuthentication: true
		});
	});
};


/*
	set user location route.
*/

/**
 * Returns the setUserLocation page.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.setUserLocation = (req, res, next) => {
	userManager.getUserByEmailWithMultipleLocations(req.session.user.email, false, (err, user) => {
		if (err) return next(err);

		user.multipleLocations = user.multipleLocations.filter(location => location.role === roleTypes.UNSET || location.status);

		res.render('setUserLocation.pug', {
			title: req.i18n.__('_AUTH_CONNECTION_LOCATION_NAV_TITLE'),
			userLocations: user.multipleLocations,
			userRoles: roleTypes
		});
	});
}

/*
	dashboard route.
*/

/**
 * Returns the dashboard page. Post-login main landing page.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.dashboard = (req, res, next) => {
	async.parallel([
		function fetchPlaces(callback) {
			if (req.user.role === roleTypes.ADMIN) {
				placeManager.getAllSectorsWithClinics(req.i18n, false, callback);
			} else {
				placeManager.getSectorsWithClinics(req.user.lieuPratique, req.i18n, false, callback);
			}
		},
		function countDeactivatedUsers(callback) {
			userManager.countDeactivatedUsers(req.user.lieuPratique, req.user.email, callback);
		},
		function fetchRootPlace(callback) {
			const select = {
				description: 1,
				placeId: 1,
				_id: 0
			};
			let placeId = null;

			if (req.user.role !== roleTypes.ADMIN) {
				placeId = req.user.lieuPratique;
				placeManager.getPlaceById(placeId, select, req.i18n, callback);
			} else {
				callback();
			}
		}
	], (err, results) => {
		if (err) return next(err);

		res.render('dashboard.pug', {
			title: req.i18n.__('_NAVIGATION_DASHBOARD'),
			sectors: results[0],
			deactivatedUserCount: results[1],
			colors: colors,
			rootPlace: results[2]
		});
	});
};


/*
	profileSettings route.
*/

/**
 * Returns the localized key for the specified user role.
 *
 * @param {String} role User role.
 */
function _getLocalizedRole(role) {
	switch (role) {
		case roleTypes.GESTIONNAIREETABLISSEMENT:
			return '_USERMANAGEMENT_MODAL_GEST_ETAB';
		case roleTypes.PROFILSTATISTICS:
			return '_USERMANAGEMENT_MODAL_PROFIL_STATS';
		case roleTypes.GESTIONNAIREINSTALLATION:
			return '_USERMANAGEMENT_MODAL_GEST_INST';
		case roleTypes.GESTIONNAIRECLINIC:
			return '_USERMANAGEMENT_MODAL_GEST_CLINIC';
		case roleTypes.AGENTCLINIC:
			return '_USERMANAGEMENT_MODAL_AGT_CLINIC';
		case roleTypes.INFSEARCH:
			return '_USERMANAGEMENT_MODAL_INF_SEARCH';
		case roleTypes.INFTRIAGE:
			return '_USERMANAGEMENT_MODAL_INF_TRIAGE';
		case roleTypes.TRIAGEREADONLY:
			return '_USERMANAGEMENT_MODAL_TRIAGE_READ_ONLY';
		case roleTypes.UNSET:
			return '_USERMANAGEMENT_UNSET_ROLE';
		case roleTypes.ADMIN:
			return '_USERMANAGEMENT_ADMIN_ROLE';
	}
}

/**
 * Renders the profileSettings page.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.profileSettings = (req, res, next) => {
	res.render('profileSettings.pug', {
		title: req.i18n.__('_NAVIGATION_PROFILE'),
		localizedUserRole: req.i18n.__(_getLocalizedRole(req.user.role)),
		phoneNumber: {
			mask: utils.phoneMask[res.locals.reorInstance],
			regex: utils.phoneRegex[res.locals.reorInstance]
		},
		extensionRegEx: utils.extensionRegEx,
		firstNameLastNameRegEx: utils.firstNameLastNameRegEx
	});
}

/*
	getRootPlace route.
*/

/**
 * Gets the root place based on the user's lieu pratique.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Function} callback Callback function.
 */
function getRootPlaceId(req, res, next, callback) {
	if (req.user.role === roleTypes.ADMIN) {
		callback(null, req, res, next, null);
	} else {
		placeManager.getRootPlaceId(req.user.lieuPratique, (error, rootPlaceId) => {
			callback(error, req, res, next, rootPlaceId);
		});
	}
}
module.exports.getRootPlaceId = getRootPlaceId;

/*
	userManagement route.
*/

/**
 * Gets a place by ID.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {String} placeId Place's ID.
 * @param {Function} callback Callback function.
 */
function _getPlaceById(req, res, next, placeId, callback) {
	const select = {
		placeId: 1,
		sendEmail: 1,
		name: 1,
		_id: 0
	};
	const sort = {
		placeId: 1
	};

	if (req.user.role === roleTypes.ADMIN) {
		callback(null, req, res, next, null);
	} else {
		placeManager.getPlacesById([placeId], select, sort, (error, places) => {
			if (error) {
				callback(error, req, res, next, null);
			} else {
				callback(null, req, res, next, places[0]);
			}
		})
	}
}


/**
 * Gets all users the current user has authority on.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Object} place User's root place.
 * @param {Function} callback Callback function.
 */
function _getAllUsers(req, res, next, place, callback) {
	userManager.getAllUsers(req.user, [], (error, users) => callback(error, req, res, next, place, users));
}


/**
 * Gets user registrablesPlaces.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Object} place User's root place.
 * @param {[Object]} users.
 * @param {Function} callback Callback function.
 */
function _getUserRegistrablePlaces(req, res, next, place, users, callback) {
	placeManager.getRegistrablePlaces((err, places) => {
		if (err) return callback(err, req, res, next);

		const clinics = [];
		const hospitals = [];
		places.forEach((place) => {
			if (place.placeType === placeTypes.clinic) {
				clinics.push(place);
			} else {
				hospitals.push(place);
			}
		});

		callback(null, req, res, next, place, users, { clinics: clinics, hospitals: hospitals });
	});
}


/**
 * Renders the usermanager page.
 * The logic for sendEmail is there to handle an admin user
 *
 * @param {Error} err Error if any are thrown.
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Object} place User's root place.
 * @param {[Object]} users.
 * @param {[Object]} places, registrable places.
 * @param {Array} users List of all users the current user has authority on.
 */
function _renderUserManagementPage(err, req, res, next, place, users, places) {
	if (err) {
		next(err);
	} else {
		res.render('userManagement.pug', {
			title: req.i18n.__('_USERMANAGEMENT_TITLE'),
			places: places,
			allUsers: users,
			sendEmail: (place) ? place.sendEmail : true,
		});
	}
}

/**
 * User management page render.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.userManagement = (req, res, next) => {
	logger.info(`[User] User management requested from '${req.user.email}' at 'lieu pratique': ${req.user.lieuPratique}`);
	async.waterfall([
		async.constant(req, res, next),
		getRootPlaceId,
		_getPlaceById,
		_getAllUsers,
		_getUserRegistrablePlaces,
	], _renderUserManagementPage);
}


/*
	placeManagement route.
*/

/**
 * Gets all places the current user has authority on.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback function.
 */
function _getAllPlaces(req, res, next, callback) {
	placeManager.getAllPlaces(req.user.lieuPratique, false, (err, allPlaces) => {
		if (err) {
			callback(err, req, res, next, null, null, null);
		} else {
			callback(null, req, res, next, allPlaces, null, null);
		}
	});
}

/**
 * Retrieves all the regions contained in the instance. It is made to be able to work with both the clinic update and creation routes.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Array} allPlaces All places the current user has authority on.
 * @param {Array} allHospitals Hospitals places list (attach to Etablissement).
 * @param {Array} pendingPlaces Pending places list.
 * @param {Function} callback callback function.
 */
function _getRegions(req, res, next, allPlaces, allHospitals, pendingPlaces, callback) {
	/* These values are hard-coded for now but they would need to be set form a different data source
	* if we started having regions in countries other than France. */
	const instanceLocation = process.env.REOR_INSTANCE || 'NA';
	const countryCode = (instanceLocation) === 'EU' ? "FR" : "CA"
	const select = '-_id';
	const sort = null;

	administrativeRegionManager.getRegions(countryCode, select, sort, (err, regions) => {
		if (err) {
			callback(err, req, res, next, allPlaces, allHospitals, pendingPlaces, null);
		} else {
			callback(null, req, res, next, allPlaces, allHospitals, pendingPlaces, regions);
		}
	});
}

/**
 * Renders the placeManagement page.
 *
 * @param {Error} err Error, if any are thrown.
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Array} allPlaces All places the current user has authority on.
 * @param {Array} allHospitals Unused parameter.
 * @param {Array} pendingPlaces Unused parameter.
 * @param {Object} regions All the regions the clinics are part of.
 */
function _renderPlaceManagement(err, req, res, next, allPlaces, allHospitals, pendingPlaces, regions) {
	if (err) {
		next(err)
	} else {
		res.render('placeManagement.pug', {
			title: req.i18n.__('_PLACEMANAGEMENT_TITLE'),
			allPlaces: allPlaces,
			countryRestrictions: defaultCountryRestrictions,
			canProducePdf: exportsRoutes.canProducePdf(),
			canConfigurePlaces: utils.canConfigurePlaces(req.user.role),
			canCreatePlaces: utils.canCreatePlaces(req.user.role),
			sisterClinicTypes: sisterClinicTypes,
			rdvTypes: RDV_TYPES,
			automaticClosureDelayValues: utils.AUTOMATIC_CLOSURE_DELAY_VALUES,
			canConfigurePatientLimit: utils.isPatientLimitActivated(),
			phoneNumber: {
				mask: utils.phoneMask[res.locals.reorInstance],
				regex: utils.phoneRegex[res.locals.reorInstance]
			},
			gmapsApiKey: process.env.GMAPS_FE_API_KEY,
			max40RegEx: utils.max40RegEx,
			max256RegEx: utils.max256RegEx,
			max64RegEx: utils.max64RegEx,
			xssPreventionRegEx: utils.xssPreventionRegex,
			regions: regions
		});
	}
}

/**
 * placeManagement route.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.placeManagement = (req, res, next) => {
	logger.info(`[Places] Place management requested from '${req.user.email}' at 'lieu pratique': ${req.user.lieuPratique}`);
	async.waterfall([
		async.constant(req, res, next),
		_getAllPlaces,
		_getRegions
	], _renderPlaceManagement);
}

/**
 * get children places, hospital for Etablissement.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {String} rootPlaceId, rootPlaceId of current user.
 * @param {Function} callback' callback function.
 */
function _getChildrenPlaces(req, res, next, rootPlaceId, callback) {
	placeManager.getChildrenPlaces(!rootPlaceId ? '12' : rootPlaceId, (err, result) => callback(err, req, res, next, result))
}

/**
 * get pending places, clinic creation is not finish.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Array} allHospitals Hospitals places list (attach to Etablissement).
 * @param {Function} callback' callback function.
 */
function _getPendingPlaces(req, res, next, allHospitals, callback) {
	const select = {
		_id: 0,
		placeId: 1,
		creationStatuses: 1,
		name: 1
	};
	placeManager.getPendingPlaces(req.user.lieuPratique, select, (err, pendingPlaces) => callback(err, req, res, next, null, allHospitals, pendingPlaces));
}

/**
 * Renders and returns the Clinic Creation page.
 *
 * @param {Error} err Error from previous call.
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Array} allPlaces Unused parameter.
 * @param {Array} allHospitals Hospitals places list (attach to Etablissement).
 * @param {Array} pendingPlaces Pending places list.
 */
function _renderPlaceManagementCreate(err, req, res, next, allPlaces, allHospitals, pendingPlaces, regions) {
	if (err) {
		next(err)
	} else {
		const currentUserHospital = (req.user.role === roleTypes.GESTIONNAIREINSTALLATION) ?
			allHospitals.find(item => item.placeId === req.user.lieuPratique).description :
			'';

		res.render('placeManagementCreate.pug', {
			title: req.i18n.__('_PLACEMANAGEMENT_TITLE'),
			userHospital: currentUserHospital,
			hospitals: allHospitals,
			pendingPlaces: pendingPlaces,
			countryRestrictions: defaultCountryRestrictions,
			canConfigurePlaces: utils.canConfigurePlaces(req.user.role),
			sisterClinicTypes: sisterClinicTypes,
			rdvTypes: RDV_TYPES,
			automaticClosureDelayValues: utils.AUTOMATIC_CLOSURE_DELAY_VALUES,
			canConfigurePatientLimit: utils.isPatientLimitActivated(),
			phoneNumber: {
				mask: utils.phoneMask[res.locals.reorInstance],
				regex: utils.phoneRegex[res.locals.reorInstance]
			},
			max64RegEx: utils.max64RegEx,
			max256RegEx: utils.max256RegEx,
			xssPreventionRegEx: utils.xssPreventionRegex,
			gmapsApiKey: process.env.GMAPS_FE_API_KEY,
			regions: regions
		});
	}
}

/**
 * Place management create page render.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.placeManagementCreate = (req, res, next) => {
	logger.info(`[Places] Place management create requested from '${req.user.email}' at lieu pratique '${req.user.lieuPratique}'`);
	async.waterfall([
		async.constant(req, res, next),
		getRootPlaceId,
		_getChildrenPlaces,
		_getPendingPlaces,
		_getRegions
	], _renderPlaceManagementCreate);
}


//Page de gestion des contre-indications des plaintes
exports.complaintManagement = function (req, res, next) {
	complaintManager.getLocalizedComplaintNames(req.i18n.getLocale(), function (err, complaints) {
		if (!err) {
			res.render('complaintManagement.pug', {
				title: 'Administration des plaintes (CI)',
				allComplaints: complaints
			});
		} else {
			res.end();
			return;
		}
	});
};


/*
	searchManagement route.
*/

/**
 * Handles requests to the rendez-vous search (management) page.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 */
exports.searchManagement = (req, res) => {
	res.render('searchManagement.pug', {
		title: req.i18n.__('_SEARCHMANAGEMENT_TITLE'),
		rdvTypes: RDV_TYPES
	});
};


/*
	advancedManagement route.
*/

/**
 * Gets the installations of the current user.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {String} rootPlaceId Root place ID of the current user.
 * @param {Function} callback Callback function.
 */
function _getInstallations(req, res, next, rootPlaceId, callback) {
	if ((req.user.role === roleTypes.GESTIONNAIRECLINIC)) {
		placeManager.getInstallationsForClinicFromSectors(req.user.lieuPratique, (error, installations) => {
			callback(error, req, res, next, installations);
		});
	} else {
		let match;
		switch (req.user.role) {
			case roleTypes.ADMIN:
				match = {
					placeType: placeTypes.hospital
				};
				break;
			case roleTypes.GESTIONNAIREINSTALLATION:
				match = {
					placeId: {
						$eq: req.user.lieuPratique
					}
				};
				break;
			default:
				match = {
					parentPlaces: {
						$in: rootPlaceId
					},
					placeType: placeTypes.hospital
				};
		}
		const select = {
			name: 1,
			placeId: 1,
			_id: 0
		};
		const sort = {
			placeId: 1
		};

		placeManager.getPlaces(match, select, sort, (error, installations) => callback(error, req, res, next, installations));
	}
}

/**
 * Gets sectors with clinics.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Array} installations Array of installation.
 * @param {Function} callback Callback's function.
 */
function _getSectorsWithClinics(req, res, next, installations, callback) {
	if (req.user.role === roleTypes.GESTIONNAIRECLINIC) {
		placeManager.getClinicByIdWithSisterClinics(req.user.lieuPratique, (error, clinics) => {
			if (error) return callback(error, req, res, next, installations, null);

			// Create a fake empty sector.
			const sector = {
				id: null,
				name: '',
				clinics: clinics
			};

			callback(error, req, res, next, installations, [sector]);
		});
	} else if (req.user.role === roleTypes.ADMIN) {
		placeManager.getAllSectorsWithClinics(req.i18n, false, (error, sectors) => {
			callback(error, req, res, next, installations, sectors);
		});
	} else {
		placeManager.getSectorsWithClinics(req.user.lieuPratique, req.i18n, false, (error, sectors) => {
			callback(error, req, res, next, installations, sectors);
		});
	}
}

/**
 * Renders the page with places collection (installations with clinics).
 *
 * @param {Error} err raised by previous function calls.
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Array} installations Array of installation.
 * @param {Array} sectors collection (sectors with clinics).
 */
function _renderAdvancedManagementPage(err, req, res, next, installations, sectors) {
	if (err) {
		next(err);
	} else {
		res.render('advancedManagement.pug', {
			title: req.i18n.__('_ADVMANAGEMENT_TITLE'),
			installations: installations,
			sectors: sectors,
			colors: colors,
			currentMonth: moment().locale(req.i18n.getLocale()).format('MMMM'),
			lastMonth: moment().subtract(1, 'month').locale(req.i18n.getLocale()).format('MMMM'),
			caseTypes: CASE_TYPES,
			apptDestination: APPT_DESTINATION,
			rdvTypes: RDV_TYPES
		});
	}
}

/**
 * Advanced Management page (stats)
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 */
exports.advancedManagement = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		getRootPlaceId,
		_getInstallations,
		_getSectorsWithClinics,
	], _renderAdvancedManagementPage);
};


/*
	selectInit route.
*/

/**
 * Handles requests to the "Universal exclusion criteria" page.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 */
exports.selectInit = (req, res) => {
	res.render('selectInit.pug', {
		title: req.i18n.__('_SELECTINIT_TITLE')
	});
};


/*
	selectCategory route.
*/

/**
 * Complaint selection page.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 */
exports.selectCategory = (req, res, next) => {
	async.waterfall([
		(callback) => complaintManager.getLocalizedComplaintShortNames(req.i18n.getLocale(), callback),
		(complaints, callback) => {
			const map = {};

			complaints.forEach(complaint => {
				map[complaint.complaintId] = complaint;
			});

			callback(null, map);
		}
	], (err, complaintMap) => {
		if (err) return next(err);

		res.render('selectCategory.pug', {
			title: req.i18n.__('_SELECTCATEGORY_TITLE'),
			complaintMap: complaintMap,
			licenseType: req.licenseType,
			trialPathologies: trialPathologies,
			licenseTypes: licenseTypes
		});
	});
};


/*
	validateComplaintIdForPlaceLicense route.
*/

/**
 * Validates a complaint ID based on the place's license.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Function} callback Callback function.
 */
function validateComplaintIdForPlaceLicense(req, res, next, callback) {
	const complaintId = req.params.complaintId || req.body.complaint.complaintId;
	const licenseType = req.licenseType;
	const userLieuPratique = req.user.lieuPratique;
	let error = null;

	if ((licenseType === licenseTypes.TRIAL && !trialPathologies.includes(complaintId)) || (licenseType === licenseTypes.FULL && complaintId === '1302')) {
		error = new ReorientationError(
			errorCodes.NoSuchComplaint,
			'The requested complaint is not available',
			null,
			400
		);

		logger.error('[Authorization] Place (ID) \'' + userLieuPratique + ' \' tried to access complaint (ID) \'' + complaintId + '\' while being on trial mode');
	}

	callback(error, req, res, next);
}
module.exports.validateComplaintIdForPlaceLicense = validateComplaintIdForPlaceLicense;


/*
	validateComplaintIdForPlaceLicense route.
*/

/**
 * Retrieves the localized complaints.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Function} callback Callback function.
 */
function _selectSpecific(req, res, next, callback) {
	const complaintId = req.params.complaintId;
	const complementaryComplaintId = req.query.complementaryComplaintId;

	async.parallel([
		function getComplaint(callback) {
			complaintManager.getComplaintById(complaintId, null, (err, complaint) => {
				if (err) {
					callback(err, null);
				} else {
					let localizedComplaint = complaintManager.localizeComplaint(complaint, req.i18n.getLocale());
					callback(null, localizedComplaint);
				}
			});
		},
		function getComplementaryComplaint(callback) {
			if (req.reorPandemicMode && complementaryComplaintId) {
				complaintManager.getComplaintById(complementaryComplaintId, null, (err, complaint) => {
					if (err) {
						callback(err, null);
					} else {
						let localizedComplaint = complaintManager.localizeComplaint(complaint, req.i18n.getLocale());
						callback(null, localizedComplaint);
					}
				});
			} else {
				callback(null, null);
			}
		},
	], (err, results) => {
		if (err) {
			callback(err, req, res, next, null);
		} else {
			let localizedComplaint = results[0];
			// We have a complementary complaint, so replace CIs of main complaint by complementary complaint CIs
			if (results[1] != null) {
				localizedComplaint.CIs = results[1].CIs;
			}
			callback(null, req, res, next, localizedComplaint);
		}
	});
}

/**
 * Renders the selectSpecific page.
 *
 * @param {Error} error raised by previous function calls.
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Object} localizedComplaint The localized complaint.
 */
function _renderselectSpecificPage(error, req, res, next, localizedComplaint) {
	if (error) {
		next(error);
	} else {
		res.render('selectSpecific.pug', {
			title: req.i18n.__('_SELECTSPECIFIC_TITLE', localizedComplaint.name),
			complaint: localizedComplaint,
			complementaryComplaintId: req.query.complementaryComplaintId,
			pandemicPathologies: pandemicPathologies
		});
	}
}

/**
 * SelectSpecific page (specific pathology).
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 */
exports.selectSpecific = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		validateComplaintIdForPlaceLicense,
		_selectSpecific,
	], _renderselectSpecificPage);
};


/*
	scheduleGlobal route.
*/

function _getHospitalIdsForRdvWithMD(req, res, next, callback) {
	let rootPlaceId;
	let hospitalIds = [req.user.lieuPratique];
	if (req.user.role === roleTypes.ADMIN) {
		rootPlaceId = '12';
	} else if (req.user.role === roleTypes.GESTIONNAIREETABLISSEMENT) {
		rootPlaceId = req.user.lieuPratique;
	}
	if (req.user.role === roleTypes.GESTIONNAIREETABLISSEMENT || req.user.role === roleTypes.ADMIN) {
		placeManager.getPlaceById(rootPlaceId, { _id: 0, childPlaces: 1 }, req.i18n, (err, result) => {
			if (err) {
				callback(err, req, res, next, null);
			} else {
				callback(null, req, res, next, result.childPlaces);
			}
		});
	} else {
		callback(null, req, res, next, hospitalIds);
	}
}

/** Hospital uses external systems for reorientations.
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {[String]} hospitalIds hospital ids for user.
 * @param {Function} callback callback function.
 */
function _usesExternalSystems(req, res, next, hospitalIds, callback) {
	placeManager.usesExternalSystems(hospitalIds, (error, useExternalSystems) => {
		callback(error, req, res, next, hospitalIds, useExternalSystems);
	});
}

/**
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {[String]} hospitalIds hospital ids for user.
 * @param {Boolean} useExternalSystems specifies if external systems are enabled for the hospital.
 * @param {Function} callback callback function.
 */
function _verifyAccessToExternalSystems(req, res, next, hospitalIds, useExternalSystems, callback) {
	if (!useExternalSystems) {
		const reorError = new ReorientationError(errorCodes.Unavailable, 'External systems have been disabled for this place.', req.i18n.__(
			'_ERR_UNAVAILABLE_EXTERNAL_APPT_PAGE'
		), 403);
		callback(reorError, req, res, next, hospitalIds, false)
	} else {
		callback(null, req, res, next, hospitalIds, useExternalSystems)
	}
}

/**
 * Has Rdv With Doctor.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {[String]} hospitalIds hospital ids for user.
 * @param {Boolean} useExternalSystems specifies if external systems are enabled for the hospital.
 * @param {Function} callback Callback function.
 */
function _hasDoctorRedirection(req, res, next, hospitalIds, useExternalSystems, callback) {
	if (useExternalSystems) {
		placeManager.hasDoctorRedirection(hospitalIds, (error, hasDoctorRedirection) => {
			callback(error, req, res, next, hospitalIds, useExternalSystems, hasDoctorRedirection && utils.stringToBoolean(process.env.REOR_PARTNER_DOCTORS_MODE));
		});
	} else {
		callback(null, req, res, next, hospitalIds, useExternalSystems, false);
	}
}

/**
 * Gets the complaint from the given complaint's ID.
 * (req, res, next, callback)
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {[String]} hospitalIds hospital ids for user .
 * @param {Boolean} useExternalSystems specifies if external systems are enabled for the hospital.
 * @param {Boolean} hasDoctorRedirection Can do a Partner Doctor redirection.
 * @param {Function} callback Callback function.
 */
function _getComplaint(req, res, next, hospitalIds, useExternalSystems, hasDoctorRedirection, callback) {
	const complaintId = req.params.complaintId;

	complaintManager.getComplaintById(complaintId, null, (error, complaint) => {
		let localizedComplaint = null;

		if (error !== null) {
			error.status = (error.code === 'Not found' ? 404 : 500);
		} else {
			localizedComplaint = complaintManager.localizeComplaint(complaint, req.i18n.getLocale());
			// cleanup
			delete localizedComplaint.specialMessage;
			delete localizedComplaint.CIs;
		}

		callback(error, req, res, next, hospitalIds, useExternalSystems, hasDoctorRedirection, localizedComplaint);
	});
}

/**
 * Gets the list of sectors including their clinics.
 *
 * If the current user has a role of ADMIN, all known sectors are returned, otherwise, only sectors related to the
 * user's workplace are returned.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {[String]} hospitalIds hospital ids for user .
 * @param {Boolean} useExternalSystems specifies if external systems are enabled for the hospital.
 * @param {Boolean} hasDoctorRedirection Can do a Partner Doctor redirection.
 * @param {Object} complaint Curently selected complaint.
 * @param {Function} callback Callback function.
 */
function _getUserSectorsWithClinics(req, res, next, hospitalIds, useExternalSystems, hasDoctorRedirection, complaint, callback) {

	const isSuspectedCovid = parseInt(req.query.complementaryComplaintId) === 402;

	const handleSectors = (err, sectors) => {
		// In case of pandemic mode, if the complaintId is not in pandemicPathologies collection
		// remove sector that support covid
		if (!err) {
			if (req.reorPandemicMode) {
				if (!isSuspectedCovid && !pandemicPathologies.some(id => id === complaint.complaintId)) {
					sectors = sectors.filter(item => !item.supportPandemic);
				}
				//CASE of suppected or confirmed covid-19 patient, display only clinics that accept covic-19 cases
				if (isSuspectedCovid) {
					sectors = sectors
						.filter(sector => sector.clinics.some(clinic => clinic.supportPandemic && !clinic.home))
						.map(sector => Object.assign({}, sector, {
							clinics: sector.clinics.filter(clinic => clinic.supportPandemic && !clinic.home)
						}));
				}
			} else {
				sectors = sectors.filter(item => !item.supportPandemic);
			}
		}
		callback(err, req, res, next, hospitalIds, useExternalSystems, hasDoctorRedirection, complaint, sectors, isSuspectedCovid);
	}

	if (req.user.role === roleTypes.ADMIN) {
		placeManager.getAllSectorsWithClinics(req.i18n, true, handleSectors);
	} else {
		placeManager.getSectorsWithClinics(req.user.lieuPratique, req.i18n, true, handleSectors);
	}
}

/**
 * Renders the page with places collection (installations with clinics).
 *
 * @param {Error} error raised by previous function calls.
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {string} hospitalIds List of hospitals' ID.
 * @param {Boolean} useExternalSystems specifies if external systems are enabled for the hospital.
 * @param {Boolean} hasDoctorRedirection Can do a Partner Doctor redirection.
 * @param {Object} complaint Curently selected complaint.
 * @param {Array} sectors Array of the sectors and their clinics.
 * @param {Boolean} isSuspectedCovid Wether the patient is COVID suspected or not.
 */
function _renderSchedulePage(error, req, res, next, hospitalIds, useExternalSystems, hasDoctorRedirection, complaint, sectors, isSuspectedCovid) {
	if (error) {
		next(error);
	} else {
		const isPandemicComplaint = pandemicPathologies.includes(complaint.complaintId);

		res.render('schedule.pug', {
			title: req.i18n.__('_SCHEDULE_TITLE'),
			hospitalIds: hospitalIds,
			countryRestrictions: defaultCountryRestrictions,
			selectedComplaint: complaint,
			sectors: sectors,
			languageCode: req.i18n.getLocale(),
			sisterClinicTypes: sisterClinicTypes,
			suspectedCovid: isSuspectedCovid,
			isPandemicComplaint: isPandemicComplaint,
			hasDoctorRedirection: hasDoctorRedirection,
			useExternalSystems: useExternalSystems,
			rdvTypes: RDV_TYPES,
			gmapsApiKey: process.env.GMAPS_FE_API_KEY,
			isSimpleDisplayMode: req.user.displayMode === displayModes.SIMPLIFIED,
			phoneNumber: {
				mask: utils.phoneMask[res.locals.reorInstance],
				regex: utils.phoneRegex[res.locals.reorInstance]
			}
		});
	}
}

/**
 * Schedule Global page (Installations and clinics of Établissements).
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 */
exports.scheduleGlobal = (req, res, next) => {
	async.waterfall([
		async.constant(req, res, next),
		validateComplaintIdForPlaceLicense,
		_getHospitalIdsForRdvWithMD,
		_usesExternalSystems,
		_hasDoctorRedirection,
		_getComplaint,
		_getUserSectorsWithClinics
	], _renderSchedulePage);
};


/*
	scheduleGlobalReadOnly route.
*/

/**
 * Renders the ReadOnly Schedule.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 */
exports.scheduleGlobalReadOnly = (req, res, next) => {

	const callback = (err, sectors) => {
		if (err) {
			next(err);
		} else {
			if (!req.reorPandemicMode) {
				sectors = sectors.filter(item => !item.supportPandemic);
			}
			res.render('scheduleReadOnly.pug', {
				title: req.i18n.__('_SCHEDULEREADONLY_TITLE'),
				sectors: sectors,
				sisterClinicTypes: sisterClinicTypes,
				rdvTypes: RDV_TYPES,
				isSimpleDisplayMode: req.user.displayMode === displayModes.SIMPLIFIED
			});
		}
	}

	if (req.user.role === roleTypes.ADMIN) {
		placeManager.getAllSectorsWithClinics(req.i18n, true, callback);
	} else {
		placeManager.getSectorsWithClinics(req.user.lieuPratique, req.i18n, true, callback);
	}
};


/*
	scheduleGlobalReadOnly route.
*/

/**
 * Specific Schedule page render
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.scheduleSpecific = (req, res, next) => {
	const clinicId = req.params.clinicId;

	if (req.user.lieuPratique !== clinicId && req.user.role !== roleTypes.ADMIN) {
		const errorMessage = `User "${req.user.email}" with role "${req.user.role}" does not have access to clinic "${clinicId}"'s schedule.`;
		logger.error(`[Schedule-clinic] ${errorMessage}`);

		const error = new Error(errorMessage);
		error.status = 403;

		next(error);
	} else {
		placeManager.getClinicByIdWithSisterClinics(clinicId, (err, places) => {
			if (err) {
				next(err);
			} else {
				res.render('scheduleClinic.pug', {
					title: req.i18n.__('_SCHEDULECLINIC_TITLE', places[0].description),
					clinics: places,
					sisterClinicTypes: sisterClinicTypes,
					rdvTypes: RDV_TYPES
				});
			}
		});
	}
}


/*
	confirmRDV route.
*/

/**
 * Appointment confirmation page.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 */
exports.confirmRDV = (req, res, next) => {
	const idPatient = req.params.idPatient;

	async.waterfall([
		function getRootPlaceId(callback) {
			//If we are an admin, we still want to take a RDV. We will default to the CIUSSS Nord-de-lile's logo in that case.
			placeManager.getRootPlaceId((req.user.lieuPratique === '00') ? '12' : req.user.lieuPratique, callback);
		},
		function getRootPlace(rootPlaceId, callback) {
			placeManager.getPlaceById(rootPlaceId, null, req.i18n, (err, rootPlace) => {
				callback(err, rootPlace);
			});
		},
		function getInfoRdv(rootPlace, callback) {
			rdvManager.getInfoOneRdv(idPatient, req.i18n, (err, rdv) => {
				callback(err, rootPlace, rdv);
			});
		},
		function getClinicInfo(rootPlace, rdv, callback) {
			if (rdv.idClinic) {
				//TO VALIDATE WITH P.O. DISPLAY CONFIRM FOR A RDV EVEN IF CLINIC IS NOT ACTIVE
				placeManager.getPlaceById(rdv.idClinic, null, req.i18n, (err, clinic) => {
					callback(err, rootPlace, rdv, clinic);
				});
			} else {
				callback(null, rootPlace, rdv, null);
			}
		},
		function getInstallationInfo(rootPlace, rdv, clinic, callback) {
			const placeId = (rdv.idPlaceCreator === '00') ? '12' : rdv.idPlaceCreator;

			placeManager.getPlaceById(placeId, { description: 1, _id: 0 }, req.i18n, (err, installation) => {
				callback(err, rootPlace, rdv, clinic, installation);
			});
		},
		function getQrCodeForClinic(rootPlace, rdv, clinic, installation, callback) {
			if (clinic || rdv.doctor) {
				const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(clinic ? clinic.formattedAddress : rdv.doctor.formattedAddress)}`;

				utils.getQRCode(url, (err, qrcode) => {
					callback(err, rootPlace, rdv, clinic, installation, qrcode);
				});
			} else {
				callback(null, rootPlace, rdv, clinic, installation, null);
			}
		},
	], (err, rootPlace, rdv, clinic, installation, qrcode) => {
		if (err) {
			logger.warn(`[RDV] ${err.message}`);
			next(err);
		} else {
			// If available, translate the complaint name in the requested language.
			const locale = req.i18n.getLocale();
			if (rdv.complaintNames && rdv.complaintNames[locale]) {
				rdv.rdvComplaint = rdv.complaintNames[locale];
			}


			res.render('confirmRDV.pug', {
				title: req.i18n.__('_CONFIRMRDV_PAGE_TITLE'),
				foundRdvInfo: rdv,
				clinicInfo: clinic,
				rootPlaceLogoImage: rootPlace.logoImage,
				rootPlaceLocale: rootPlace.locale,
				creatorInstallation: installation.description,
				clinicQrCode: qrcode,
				reorInstance: res.locals.reorInstance,
				rdvTypes: RDV_TYPES
			});
		}
	});
};


/*
	doctor management route.
*/


/**
 * Check if env var set for partner doctor mode.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Function} callback Callback function.
 */
function _isPartnerDoctorModeOn(req, res, next, callback) {
	if (!utils.stringToBoolean(process.env.REOR_PARTNER_DOCTORS_MODE)) {
		const error = new ReorientationError(
			errorCodes.UnavailablePartnerDoctorMode,
			'The requested partner doctor page is not available',
			req.i18n.__('_ERR_UNAVAILABLE_PARTNER_DOCTOR_PAGE'),
			400
		);
		callback(error, req, res, next);
	} else {
		callback(null, req, res, next);
	}
}

/**
 * Gets the hospitals from the given rootPlace's ID.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {Function} callback Callback function.
 */
function _getHospitalIds(req, res, next, callback) {
	if (req.user.role === roleTypes.ADMIN) {
		callback(null, req, res, next, []);
	} else if (req.user.role === roleTypes.GESTIONNAIREINSTALLATION) {
		callback(null, req, res, next, [req.user.lieuPratique]);
	} else {
		const select = { childPlaces: 1, _id: 0 };
		placeManager.getPlaceById(req.user.lieuPratique, select, req.i18n, (error, etablissement) => {
			if (error) {
				callback(error, req, res, next, null);
			} else {
				callback(null, req, res, next, etablissement.childPlaces);
			}
		});
	}
}

/**
 * Gets the doctors from the given hospital's Ids.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {[String]} hospitalIds result from previous call.
 * @param {Function} callback Callback function.
 */
function _getDoctors(req, res, next, hospitalIds, callback) {
	const select = {
		"_id": 0,
		"doctorId": 1,
		"name": 1,
		"address": 1,
		"phone": 1,
		"active": 1,
		"hospitalIds": 1
	};
	const sort = {
		"name": 1
	};
	doctorManager.getDoctors('', hospitalIds, select, sort, (error, doctors) => {
		callback(error, req, res, next, hospitalIds, doctors);
	});
}

/**
 * Gets the hospitals from the given hospital's Ids.
 *
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {[String]} hospitalIds result from previous call.
 * @param {[Object]} doctors result from previous call.
 * @param {Function} callback Callback function.
 */
function _getHospitals(req, res, next, hospitalIds, doctors, callback) {
	const select = {
		"_id": 0,
		"placeId": 1,
		"name": 1,
		"description": 1
	};
	const sort = {
		"name": 1
	};
	if (req.user.role === roleTypes.ADMIN) {
		placeManager.getPlacesByTypes(['hospital'], select, sort, (error, hospitals) => {
			callback(error, req, res, next, hospitals, doctors);
		});
	} else {
		placeManager.getPlacesById(hospitalIds, select, sort, (error, hospitals) => {
			callback(error, req, res, next, hospitals, doctors);
		});
	}
}

/**
 * Render the list of doctors.
 *
 * @param {Error} error raised by previous function calls.
 * @param {Request} req Express request object.
 * @param {Response} res Express response object.
 * @param {Function} next Express middleware.
 * @param {[Object]} doctors result from previous call.
 */
function _renderDoctorManagement(error, req, res, next, hospitals, doctors) {
	if (error) {
		next(error);
	} else {
		var userHospital = (req.user.role === roleTypes.GESTIONNAIREINSTALLATION) ? hospitals.find(hospital => hospital.placeId === req.user.lieuPratique) : null;
		res.render('doctorManagement.pug', {
			title: req.i18n.__('_DOCTORMANAGEMENT_TITLE'),
			countryRestrictions: defaultCountryRestrictions,
			doctors: doctors,
			userHospital: (userHospital) ? userHospital.description : '',
			hospitals: hospitals,
			phoneNumber: {
				mask: utils.phoneMask[res.locals.reorInstance],
				regex: utils.phoneRegex[res.locals.reorInstance]
			},
			max100RegEx: utils.max100RegEx,
			xssPreventionRegEx: utils.xssPreventionRegex,
			gmapsApiKey: process.env.GMAPS_FE_API_KEY
		});
	}
}

/**
 * doctorManagement route.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.doctorManagement = (req, res, next) => {
	logger.info(`[Doctors] Doctor management requested from '${req.user.email}' at 'lieu pratique': ${req.user.lieuPratique}`);
	async.waterfall([
		async.constant(req, res, next),
		_isPartnerDoctorModeOn,
		_getHospitalIds,
		_getDoctors,
		_getHospitals,
	], _renderDoctorManagement);
}

/**
 * userLocationChangeRequest route
 * User location change request page render.
 *
 * @param {Object} req Express' request object.
 * @param {Object} res Express' response object.
 * @param {Function} next Express' middleware.
 */
exports.userLocationChangeRequest = (req, res, next) => {
	logger.info(`[User] Change location requested from '${req.session.user.email}' at 'lieu pratique': ${req.session.user.lieuPratique}`);
	async.waterfall([
		async.constant(req, res, next),
		_getUserByEmailWithMultipleLocations,
		_getRegistrablePlaces,
	], _renderUserLocationChangeRequestPage);
}

/**
 * Gets a user with multiple location by email.
 *
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Function} callback Callback function.
 */
function _getUserByEmailWithMultipleLocations(req, res, next, callback) {
	userManager.getUserByEmailWithMultipleLocations(req.session.user.email, false, (err, user) => {
		if (err) {
			return callback(err, req, res, next, null);
		}

		if (!user) {
			const error = new ReorientationError(
				errorCodes.NoSuchUser,
				`Can not find '${req.session.user.email}' user.`,
				req.i18n.__('_ERR_USER_NOT_FOUND'),
				404
			);

			return callback(error, req, res, next);
		}

		callback(null, req, res, next, user);
	});
}

/**
 * Gets all the places which have their `registrable` property set to true (sorted by description).
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Object} user Current user.
 * @param {Function} callback Callback function.
 */
function _getRegistrablePlaces(req, res, next, user, callback) {
	placeManager.getRegistrablePlaces((err, places) => {
		if (err) return callback(err, req, res, next);

		const clinics = [];
		const hospitals = [];
		const activeplaces = user.multipleLocations ? user.multipleLocations.map(m => m.placeId) : [];

		places.forEach((place) => {
			if (place.placeId !== req.session.user.lieuPratique && !activeplaces.includes(place.placeId)) {
				if (place.placeType === placeTypes.clinic) {
					clinics.push(place);
				} else {
					hospitals.push(place);
				}
			}
		});

		callback(null, req, res, next, user, clinics, hospitals);
	});
}

/**
 * Renders the change request page page.
 *
 * @param {Error} err Error if any are thrown.
 * @param {Request} req Express' request object.
 * @param {Response} res Express' response object.
 * @param {Function} next Express' middleware.
 * @param {Object} user Current user.
 * @param {Array} clinics Clinics places list.
 * @param {Array} hospitals Hospitals places list.
 */
function _renderUserLocationChangeRequestPage(err, req, res, next, user, clinics, hospitals) {
	if (err) {
		if (err instanceof ReorientationError) {
			logger.warn(`[User] Change location request from '${req.session.user.email}' in lieu pratique '${req.session.user.lieuPratique}' encountered an error. Code: ${err.code}. Message: ${err.message}.`);
		}

		next(err);
	} else {
		const isTransferValid = (!user.multipleLocations) || (user.multipleLocations.length === 0) || (user.multipleLocations.length === 1 && Object.keys(user.multipleLocations[0]).length === 0);

		res.render('userLocationChangeRequest.pug', {
			places: {
				clinics: clinics,
				hospitals: hospitals
			},
			localizedUserRole: req.i18n.__(_getLocalizedRole(req.session.user.role)),
			isTransferValid: isTransferValid,
			isCaptchaValidation: !utils.stringToBoolean(process.env.RECAPTCHA_OFF),
			captchaSiteKey: process.env.RECAPTCHA_SITE_KEY,
			emailRegEx: utils.emailRegEx,
			passwordRegEx: utils.passwordRegEx,
			phoneNumber: {
				mask: utils.phoneMask[res.locals.reorInstance],
				regex: utils.phoneRegex[res.locals.reorInstance]
			},
			extensionRegEx: utils.extensionRegEx,
			firstNameLastNameRegEx: utils.firstNameLastNameRegEx
		});
	}
}
