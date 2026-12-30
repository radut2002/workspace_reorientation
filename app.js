require('newrelic');
require('dotenv').config(); //This is used to load env vars like db infos and api keys
require('log-timestamp');
const db = require('./lib/db.js');
const dbConnect = require('./lib/dbConnect.js');
const userManager = require('./lib/userManager');
const express = require('express');
const i18n = require('i18n-2');
const flash = require('express-flash');
const path = require('path');
const staticify = require('staticify')(path.join(__dirname, 'public'));
const fs = require('fs');
const favicon = require('serve-favicon');
const cookieParser = require('cookie-parser');
const http = require('http');
const sessions = require("client-sessions");
const csrf = require('csurf');
const helmet = require('helmet');
const xssClean = require('xss-clean');
const hpp = require('hpp');
const mongoSanitize = require('express-mongo-sanitize');
const moment = require('moment-timezone');
//Setting proper timezone according to instance type
const instanceLocation = process.env.REOR_INSTANCE || 'NA';
const defaultTimezone = (instanceLocation) === 'EU' ? "Europe/Paris" : "America/New_York";
moment.tz.setDefault(defaultTimezone);

const routes = require('./routes');
const routes_pages = require('./routes/pages');
const routes_complaints = require('./routes/complaints');
const routes_exclusionBlocks = require('./routes/exclusionBlocks');
const routes_users = require('./routes/users');
const routes_rdvs = require('./routes/rdvs');
const routes_places = require('./routes/places');
const routes_statistics = require('./routes/statistics');
const routes_doctors = require('./routes/doctors');
const routes_sectors = require('./routes/sectors');
const routes_schedules = require('./routes/schedules');
const roles = require('./lib/roles.js');
const routes_exports = require('./routes/exports.js');
const roleTypes = roles.roleTypes;
const placeTypes = require('./lib/placeTypes.js');
const navbarMiddleware = require('./lib/navbarMiddleware');
const licenseValidation = require('./lib/license').licenseValidation;
const utilsLanguages = require('./lib/utilsLanguages');
const errorCodes = require('./lib/errorCodes');
const utils = require('./lib/utils');
const app = express();
const cluster = require('cluster');
const logger = require('./lib/logger');
const httpLogger = require('./lib/httpLoggerMiddleware');

const REOR_WORKER_NUMBER = process.env.REOR_WORKER_NUMBER || 1;

if (cluster.isPrimary) {
	logger.info('[App] Master cluster setting up ' + REOR_WORKER_NUMBER + ' workers...');

	for (var i = 0; i < REOR_WORKER_NUMBER; i++) {
		cluster.fork();
	}

	cluster.on('online', function (worker) {
		logger.info('[App] Worker ' + worker.process.pid + ' is online');
	});

	cluster.on('exit', function (worker, code, signal) {
		logger.info('[App] Worker ' + worker.process.pid + ' died with code: ' + code + ', and signal: ' + signal);
		logger.info('[App] Starting a new worker');
		cluster.fork();
	});
} else {
	//set port
	app.set('port', process.env.PORT || 3000);

	// application parameter to get the client's ip address
	app.set('trust proxy', 'loopback');

	//connection db
	dbConnect.connect();

	//Pour afficher le code source comme du monde (lisible)
	app.locals.pretty = true;
	app.locals.getVersionedPath = staticify.getVersionedPath;

	//Router logger (used to log all http requests)
	app.use(httpLogger());
	logger.info('[App] Express-Winston logging HTTP/S requests.');
	//endregion

	//select supportedLocales base on environnement var
	const supportedLocales = utilsLanguages.computeSupportedLanguages();

	// Configure the i18n module.
	i18n.expressBind(app, {
		locales: supportedLocales.map(locale => locale.code.toLowerCase()),
		defaultLocale: supportedLocales[0].code.toLowerCase(),
		directory: './locales',
		extension: '.json'
	});

	//region View engine setup
	// views location (path)
	app.set('views', path.join(__dirname, 'views'));
	//HTML vs PUG
	app.set('view engine', 'pug');
	// Set app version (mostly for jade templates, but could be used elsewhere)
	fs.readFile('package.json', 'utf8', (err, data) => {
		if (err) {
			logger.error('[App] Unable to parse package.json file content', err);
			throw err;
		} else {
			var packageContent = JSON.parse(data);
			if (packageContent && packageContent.version) {
				logger.info('[App] Current app version started: ', packageContent.version);
				app.set('appVersion', packageContent.version);
			} else {
				logger.error('[App] Unable to retrieve app version from package.json content');
				throw (new Error('NoAppVersion'));
			}
		}
	});
	// Output timezone of instance
	logger.info(`[App] Instance location: ${instanceLocation} set with timezone: ${defaultTimezone}`);
	//endregion

	///////////
	//USE

	// Header protections: anti-dns prefetch, anti-clickjacking, ie download exploit prevention,
	// hide the "powered by: express", HSTS, no sniff on mime and small xss protections
	app.use(helmet());

	app.use(staticify.middleware);
	app.use(favicon(__dirname + '/public/favicon.ico'));

	app.use(express.json());
	app.use(express.urlencoded({extended: true}));
	app.use(cookieParser());

	// HTTP parameter pollution, NoSQL Injection protection xss protection (unescape)
	app.use(xssClean());
	app.use(hpp({ checkBody: false }));
	app.use(mongoSanitize());

	const useHTTPS = (app.get('env') !== 'development');  //True if not in dev

	app.use(sessions({
		cookieName: 'session', // cookie name dictates the key name added to the request object
		secret: process.env.APP_SECRET, // should be a large unguessable string      //TODO [SECRET]
		//Production durations
		duration: (parseInt(process.env.APP_USER_SESSION_DURATION, 10) || 8) * 60 * 60 * 1000, // how long the session will stay valid in ms
		activeDuration: 0,
		ephemeral: false,    //if true, delete the cookie when browser shutdown
		// Https/SSL
		secure: useHTTPS //https cookies only
	}));
	logger.info(`[App] User session duration set to ${parseInt(process.env.APP_USER_SESSION_DURATION, 10) || 8 } hours.`);

	// Enables the flash middleware.
	app.use(flash());

	//tokens anti cross forgery
	app.use(csrf());

	// Disable cache for everything that is not a public static asset (rendered HTML or AJAX responses).
	app.use(function noCache(req, res, next) {
		res.set('Cache-Control', 'private,no-store,no-cache,max-age=0');
		next();
	});

	//HTTPS redirection for heroku and token securization
	if (app.get('env') !== 'development') { // only redirect in prod
		app.use((req, res, next) => {
			if (req.headers['x-forwarded-proto'] != 'https') {
				logger.info('[App] redirecting http call to https.');
				res.redirect(['https://', req.get('Host'), req.url].join(''));
			} else {
				app.set('trust proxy', 1);  //Used to allow the first proxy (where SSL termination is done)
				req.connection.proxySecure = true;
				next();
			}
		});
	}

	// Middleware to inject template variables for each views
	app.use((req, res, next) => {
		res.locals.appVersion = app.get('appVersion');
		res.locals.roleTypes = roleTypes;
		res.locals.placeTypes = placeTypes;
		res.locals.csrfToken = req.csrfToken();
		res.locals.reorInstance = process.env.REOR_INSTANCE || 'NA';
		res.locals.reorPandemicMode = utils.stringToBoolean(process.env.REOR_PANDEMICMODE);
		res.locals.reorPartnerDoctorsMode = utils.stringToBoolean(process.env.REOR_PARTNER_DOCTORS_MODE);
		res.locals.reorExtendedScheduleMode = utils.stringToBoolean(process.env.REOR_EXTENDED_SCHEDULE_MODE);

		//Set warning message in header if specified in env var
		if (process.env.APP_WARNING_MSG && process.env.APP_WARNING_MSG !== '') {
			res.locals.globalWarningMessage = process.env.APP_WARNING_MSG;
		}

		next();
	});

	// Middleware to inject env variables in request
	app.use((req, res, next) => {
		req.reorPandemicMode = utils.stringToBoolean(process.env.REOR_PANDEMICMODE);
		req.appVersion = app.get('appVersion');
		next();
	});

	app.get('/healthcheck', routes.healthcheck);    //healthcheck

	// Middleware that validates the current user session.
	app.use((req, res, next) => {
		if (!req.session || !req.session.user) {
			// If there is currently no session, there is nothing to validate.
			next();
		} else {
			userManager.checkSessionLogin(
				req.session.user.email,
				req.session.user.sessionToken,
				(err, user) => {
					if (err) {
						next(err);
					} else {
						// Attach the user to the request and make it available to the renderer through the locals.
						req.user = user;
						res.locals.user = {
							prenom: user.prenom,
							nom: user.nom,
							email: user.email,
							role: user.role,
							lieuPratique: user.lieuPratique,
							telephone: user.telephone,
							extension: user.extension,
							workPlace: user.workPlace,
							displayMode: user.displayMode
						};

						next();
					}
				}
			);
		}
	});

	// Middleware to handle the localization of the current request.
	//
	// Reads: req.user
	//
	// Writes:
	// - res.locals.supportedLocales
	// - res.locals.locale
	// - res.locals.specificLocale
	app.use((req, res, next) => {
		// If the current request is authenticated, use the user's language,
		// else use the user's institution (CIUSSS/établissement) language,
		// else it is taken from previously defined cookie.
		let configuredLocale, effectiveLocale;
		if (req.user && req.user.locale) {
			configuredLocale = req.user.locale.toLowerCase();
			effectiveLocale = req.i18n.setLocale(configuredLocale);
		}

		//fallback to institution, if user locale is not defined or valid
		if (effectiveLocale && configuredLocale && (effectiveLocale !== configuredLocale)) {
			logger.error(
				`[Users] User "${req.user.email}" has the ` +
				`"${configuredLocale}" locale configured but it is not supported. ` +
				`Falling back to institution locale.`);
			//fallback to cookie, if institution locale is not defined or valid
			if (req.user && req.user.institution && req.user.institution.locale) {
				configuredLocale = req.user.institution.locale.toLowerCase();
				effectiveLocale = req.i18n.setLocale(configuredLocale);
				if (effectiveLocale !== configuredLocale) {
					logger.error(
						`[Places] Place "${req.user.institution.placeId}" has the ` +
						`"${configuredLocale}" locale configured but it is not supported. ` +
						`Falling back to "${effectiveLocale}".`);
				}
			} else {
				// Set current request language from cookie value.
				req.i18n.setLocaleFromCookie();
			}
		}

		//special case locale as query params, no user is connected
		if (!req.user && req.query.locale) {
			configuredLocale = req.query.locale.toLowerCase();
			effectiveLocale = req.i18n.setLocale(configuredLocale);

			if (effectiveLocale !== configuredLocale) {
				logger.warn(
					`[App] Query param locale has the ` +
					`"${configuredLocale}" locale configured but it is not supported. ` +
					`Falling back to cookie value.`);
				effectiveLocale = null;
				configuredLocale = null;
			}
		}

		// Special case, no user is connected
		// Even if user is connected (session is still valid), use cookie value.
		if ((!effectiveLocale && !configuredLocale) || req.url === '/loginRegister') {
			req.i18n.setLocaleFromCookie();	// Set current request language from cookie value.
		}

		// Set global template locals for supported and current locales.
		res.locals.supportedLocales = supportedLocales;
		const locale = req.i18n.getLocale().toLowerCase();
		res.locals.locale = locale.slice(0, 2);
		// For those situations when a "specific locale" (including country code) is required.
		res.locals.specificLocale = (locale.length === 2) ? locale + '-ca' : locale;

		next();
	});

	//Fonction appellée pour chaque page qui nécessite un login (doit etre spécifiée en paramètre avant la route)
	function requireLogin(req, res, next) {
		let err = null;

		if (!req.user) {
			err = errorCodes.LoginRequired;
		} else if (!req.user.activated) {
			err = errorCodes.InactiveUser;
		} else if (req.user.lockedUntil != null && req.user.lockedUntil > new Date()) {
			err = errorCodes.UserLocked;
		}

		return next(err);
	}

	/**
	 * Fonction appellée pour chaque page qui nécessite un choix de localisation de la part de l'usager (après le login).
	 *
	 * @param {Request} req Express request object.
	 * @param {Response} res Express response object.
	 * @param {Function} next Express middleware.
	 */
	function requireUserLocation(req, res, next) {
		let err = null;

		if (req.session.user.mustSelectLocation) {
			err = errorCodes.UserLocationSelectionRequired;
		}

		return next(err);
	}

	/**
//Function called for unauthenticated api calls. For now this mechanic is limited to some generic statistics exposed.
	 *
	 * @param {Request} req Express request object.
	 * @param {Response} res Express response object.
	 * @param {Function} next Express middleware.
	 */
	function requireAPIPriviledge(req, res, next) {
		let err = null;

		if (process.env.APP_EXPOSED_API_KEY && process.env.APP_EXPOSED_API_KEY !== '') {
			const serverAPIKey = process.env.APP_EXPOSED_API_KEY;

			if (!req.headers.authorization || req.headers.authorization !== serverAPIKey) {
				err = errorCodes.Forbidden;
				logger.warn('[Authorization] Unauthorized request to the exposed API: Invalid key submitted.');
			}
		} else {
			logger.warn('[App] Exposed API key missing. A request was denied.');
			err = errorCodes.Forbidden;
		}

		if (err) {
			res.status(403).send({	//They error should stay generic.
				errorMessage: "The API request was denied."
			});
		} else {
			return next();
		}
	}

	//PAGES
	app.get('/', routes.root);

	app.get('/loginRequested', routes.authRequired);
	app.get('/loginRegister', routes_pages.auth);    //connexion et enregistrement
	app.get('/setUserLocation', requireLogin, routes_pages.setUserLocation);  //case of user registered to multiple places, select place after login

	app.get('/dashboard', requireLogin, requireUserLocation, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT]), navbarMiddleware, routes_pages.dashboard);    //page principale post-login
	app.get('/profileSettings', requireLogin, requireUserLocation, navbarMiddleware, routes_pages.profileSettings);
	app.get('/locationChangeRequest', requireLogin, navbarMiddleware, routes_pages.userLocationChangeRequest);
	app.get('/about', requireLogin, navbarMiddleware, routes_pages.about);
	app.get('/logout', routes.logout);

	app.get('/userManagement', requireLogin, requireUserLocation, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION, roleTypes.GESTIONNAIRECLINIC]), navbarMiddleware, routes_pages.userManagement);
	app.get('/placeManagement', requireLogin, requireUserLocation, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION, roleTypes.GESTIONNAIRECLINIC]), navbarMiddleware, routes_pages.placeManagement);
	app.get('/placeManagement/create', requireLogin, requireUserLocation, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION]), navbarMiddleware, routes_pages.placeManagementCreate);
	app.get('/doctorManagement', requireLogin, requireUserLocation, roles.requireRole([roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION]), navbarMiddleware, routes_pages.doctorManagement);
	app.get('/searchManagement', requireLogin, requireUserLocation, roles.requireRole([roleTypes.PROFILSTATISTICS, roleTypes.INFSEARCH, roleTypes.GESTIONNAIREINSTALLATION]), navbarMiddleware, routes_pages.searchManagement);
	app.get('/complaintManagement', requireLogin, requireUserLocation, roles.requireRole([roleTypes.ADMIN]), navbarMiddleware, routes_pages.complaintManagement);
	app.get('/advancedManagement', requireLogin, requireUserLocation, roles.requireRole([roleTypes.PROFILSTATISTICS, roleTypes.GESTIONNAIREINSTALLATION, roleTypes.GESTIONNAIRECLINIC]), navbarMiddleware, routes_pages.advancedManagement);

	app.get('/select/Init', requireLogin, requireUserLocation, roles.requireRole([roleTypes.TRIAGEREADONLY, roleTypes.GESTIONNAIREETABLISSEMENT]), navbarMiddleware, routes_pages.selectInit);
	app.get('/select/Category', requireLogin, requireUserLocation, roles.requireRole([roleTypes.TRIAGEREADONLY, roleTypes.GESTIONNAIREETABLISSEMENT]), navbarMiddleware, licenseValidation, routes_pages.selectCategory);
	app.get('/select/Specific/:complaintId', requireLogin, requireUserLocation, roles.requireRole([roleTypes.TRIAGEREADONLY, roleTypes.GESTIONNAIREETABLISSEMENT]), navbarMiddleware, licenseValidation, routes_pages.selectSpecific);
	app.get('/schedule/Global/:complaintId', requireLogin, requireUserLocation, roles.requireRole([roleTypes.INFTRIAGE, roleTypes.GESTIONNAIREETABLISSEMENT]), navbarMiddleware, licenseValidation, routes_pages.scheduleGlobal);
	app.get('/schedule/Specific/:clinicId', requireLogin, requireUserLocation, roles.requireRole([roleTypes.AGENTCLINIC]), navbarMiddleware, routes_pages.scheduleSpecific);
	app.get('/schedule/GlobalReadOnly', requireLogin, requireUserLocation, roles.requireRole([roleTypes.INFTRIAGE, roleTypes.GESTIONNAIREETABLISSEMENT]), navbarMiddleware, routes_pages.scheduleGlobalReadOnly);
	app.get('/confirmRDV/:idPatient', requireLogin, requireUserLocation, roles.requireRole([roleTypes.INFTRIAGE, roleTypes.GESTIONNAIREETABLISSEMENT]), navbarMiddleware, routes_pages.confirmRDV);

	app.get('/direction/:sourceId/:destinationId', requireLogin, routes.getDirection);
	app.get('/staticmap/:sourceId/:destinationId', requireLogin, routes.getStaticMap);

	app.get('/complaint/export', requireLogin, roles.requireRole([roleTypes.ADMIN]), routes_exports.complaintExport);

	//API
	// Base
	app.post('/login', routes.login);
	app.post('/register', routes.register);
	app.post('/logout', routes.logout);
	app.get('/forgotPassword/:token', routes.forgot);
	app.post('/submitPassReset', routes.submitPassReset);
	app.post('/submitNewPass', routes.submitNewPass);
	app.patch('/saveUserLocation/:placeId', routes.saveUserLocation);
	app.get('/error', routes.error);
	app.get('/getFossReport', routes.getFossReport);

	// Users and Groups Management
	app.put('/userManager/deleteUser', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION, roleTypes.GESTIONNAIRECLINIC]), routes_users.deleteUser);
	app.put('/userManager/activateUser', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION, roleTypes.GESTIONNAIRECLINIC]), routes_users.activateUser);
	app.put('/userManager/deactivateUser', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION, roleTypes.GESTIONNAIRECLINIC]), routes_users.deactivateUser);
	app.put('/userManager/setUserLocale', requireLogin, routes_users.setUserLocale);
	app.put('/userManager/updateUserProfil', requireLogin, routes_users.updateUserProfil);
	app.put('/userManager/requestLocationChange', requireLogin, routes_users.requestLocationChange);
	app.put('/userManager/transferUser', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION, roleTypes.GESTIONNAIRECLINIC]), routes_users.requestUserTransfer);
	app.get('/userManager/getDowngradableHospitals', requireLogin, roles.requireRole([roleTypes.GESTIONNAIREETABLISSEMENT]), routes_users.getDowngradableHospitals);

	// Places management
	app.get('/getPlannedHoursForClinic/:idClinic', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION]), routes_places.getPlannedHoursForClinic);
	app.get('/getBasicInformations/:idClinic', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION, roleTypes.GESTIONNAIRECLINIC]), routes_places.getPlaceBasicInfos);
	app.get('/getSchedulesForClinic/:idClinic', requireLogin, roles.requireRole([roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION]), routes_places.getSchedulesForClinic);
	app.get('/getAddableClinics/:hospitalSectorIds', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION, roleTypes.GESTIONNAIRECLINIC]), routes_places.getAddableClinics);
	app.get('/getClinicsAndHospitals', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.INFTRIAGE, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION]), routes_places.getClinicsAndHospitals);
	app.post('/addClinic', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION]), routes_places.addClinic);
	app.post('/closeAllDay/:idClinic', requireLogin, roles.requireRole([roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION, roleTypes.GESTIONNAIRECLINIC]), routes_places.closeAllDay);
	app.post('/addHolidays/:idClinic', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION, roleTypes.GESTIONNAIRECLINIC]), routes_places.addHolidays);
	app.post('/removeHoliday/:idClinic', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION, roleTypes.GESTIONNAIRECLINIC]), routes_places.removeHoliday);
	app.post('/removePunctual/:idClinic', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION, roleTypes.GESTIONNAIRECLINIC]), routes_places.removePunctual);
	app.post('/addPunctualOpening/:idClinic', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION, roleTypes.GESTIONNAIRECLINIC]), routes_places.addPunctualOpening);
	app.post('/removePunctualOpening/:idClinic', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION, roleTypes.GESTIONNAIRECLINIC]), routes_places.removePunctualOpening);
	app.post('/getBlocked/:clinicId', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION, roleTypes.GESTIONNAIRECLINIC]), routes_places.getBlockedSchedules);
	app.post('/resetDaySchedule/:idClinic', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION, roleTypes.GESTIONNAIRECLINIC]), routes_places.resetDaySchedule);
	app.post('/savePlannedHoursForClinic/:idClinic', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION]), routes_places.savePlannedHoursForClinic);
	app.put('/applyPlannedHoursForClinic/:idClinic', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT]), routes_places.applyPlannedHoursForClinic);
	app.put('/activatePendingClinic/:idClinic', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT]), routes_places.activatePendingClinic);
	app.patch('/updateSectorsClinicIdsOrder/:placeId', requireLogin, roles.requireRole([roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION]), routes_places.updateSectorsClinicIdsOrder);
	app.patch('/updateBasicInformations/:idClinic', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION]), routes_places.updatePlaceBasicInfos);
	app.delete('/deleteSchedule/:idClinic/:scheduleId', requireLogin, roles.requireRole([roleTypes.GESTIONNAIREETABLISSEMENT]), routes_places.deleteSchedule);
	app.delete('/deletePlannedHours/:idClinic/:plannedHoursId', requireLogin, roles.requireRole([roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION]), routes_places.deletePlannedHours);
	app.delete('/deletePendingPlace/:idClinic', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION]), routes_places.deletePendingPlace);

	// Doctor management
	app.get('/getDoctors/:hospitalIds', requireLogin, roles.requireRole([roleTypes.INFTRIAGE, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION]), routes_doctors.getDoctors);
	app.get('/getDoctorInformations/:doctorId', requireLogin, roles.requireRole([roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION]), routes_doctors.getDoctorInfos);
	app.patch('/updateDoctorBasicInformations/:doctorId', requireLogin, roles.requireRole([roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION]), routes_doctors.updateDoctorBasicInfos);
	app.post('/importDoctors', requireLogin, roles.requireRole([roleTypes.ADMIN]), routes_doctors.importDoctors);
	app.post('/addDoctor', requireLogin, roles.requireRole([roleTypes.GESTIONNAIREETABLISSEMENT]), routes_doctors.addDoctor);
	app.get('/doesDoctorExist', requireLogin, roles.requireRole([roleTypes.GESTIONNAIREETABLISSEMENT,  roleTypes.GESTIONNAIREINSTALLATION]), routes_doctors.doesDoctorExist);

	//Sector management
	app.get('/getSectorsWithClinics/:sectorId', requireLogin, roles.requireRole([roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION]), routes_sectors.getSectorsWithClinics);
	app.get('/getSector/:sectorId', requireLogin, roles.requireRole([roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION]), routes_sectors.getSector);
	app.post('/addSector/:placeId', requireLogin, roles.requireRole([roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION]), routes_sectors.addSector);
	app.patch('/updateSector/:sectorId', requireLogin, roles.requireRole([roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION]), routes_sectors.updateSector);

	// Complaint management
	app.post('/addComplaint', requireLogin, roles.requireRole([roleTypes.ADMIN]), routes_complaints.addComplaint);

	// Exclusion Blocs management
	app.get('/getAllExclusionBlocks', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION]), routes_exclusionBlocks.getAllExclusionBlocks);
	app.get('/getExclusionBlocksForClinic/:idClinic', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION]), routes_exclusionBlocks.getExclusionBlocksForClinic);
	app.post('/addExclusionBlocks/:idClinic', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION]), routes_exclusionBlocks.addExclusionBlocks);
	app.put('/removeExclusionBlocks/:idClinic', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION]), routes_exclusionBlocks.removeExclusionBlocks);
	app.patch('/setComplaintStatusInExclusionBlockForClinic/:idClinic/:blockId/:complaintId', requireLogin, roles.requireRole([roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION]), routes_exclusionBlocks.setComplaintStatusInExclusionBlock);

	// RDV management
	app.get('/getRdvById/:idPatient', requireLogin, roles.requireRole([roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.INFTRIAGE, roleTypes.AGENTCLINIC]), licenseValidation, routes_rdvs.getRdvById);
	app.post('/takeRDV', requireLogin, roles.requireRole([roleTypes.INFTRIAGE, roleTypes.GESTIONNAIREETABLISSEMENT]), licenseValidation, routes_rdvs.takeRDV);
	app.get('/revertRdvStatus/:idPatient', requireLogin, roles.requireRole([roleTypes.AGENTCLINIC]), routes_rdvs.getRevertRdvStatus);
	app.post('/revertRdvStatus', requireLogin, roles.requireRole([roleTypes.AGENTCLINIC]), routes_rdvs.revertRdvStatus);
	app.post('/changeStatusRDV', requireLogin, roles.requireRole([roleTypes.AGENTCLINIC]), routes_rdvs.changeStatusRDV);
	app.delete('/removeRDV/:idPatient', requireLogin, roles.requireRole([roleTypes.INFTRIAGE, roleTypes.GESTIONNAIREETABLISSEMENT]), routes_rdvs.removeRDV);
	app.get('/configuredScheduleForClinic/:clinicId/:scheduleId', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION, roleTypes.GESTIONNAIRECLINIC]), routes_rdvs.getConfiguredScheduleForClinic);

	// Schedule management
	app.get('/scheduleByClinics/:clinicIds', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.INFTRIAGE, roleTypes.AGENTCLINIC]), routes_schedules.getScheduleByClinics);

	// Export management
	app.get('/reports/byClinic/:clinicId/html', requireLogin, roles.requireRole([roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION, roleTypes.GESTIONNAIRECLINIC]), routes_exports.getHtmlAppointmentReport);
	app.get('/reports/byClinic/:clinicId/docx', requireLogin, roles.requireRole([roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION, roleTypes.GESTIONNAIRECLINIC]), routes_exports.getDocxAppointmentReport);
	app.get('/reports/byClinic/:clinicId/pdf', requireLogin, roles.requireRole([roleTypes.GESTIONNAIREETABLISSEMENT, roleTypes.GESTIONNAIREINSTALLATION, roleTypes.GESTIONNAIRECLINIC]), routes_exports.getPdfAppointmentReport);

	// This path is used by the external PDF conversion provider (api2pdf) to fetch the DOCX version of the report to
	// convert. The route itself is not secured with the usual Authorization header, but to access a report, the requester
	// needs to know its ID (automatically generated by mongo) and a (cryptographically secure) random token. Adding the
	// fact that the reports are only kept in the database for 5 minutes, the whole process seems secure enough.
	app.get('/reports/:reportId', routes_exports.getReportById);

	// Search management
	app.get('/searchRdvById/:idRdv', requireLogin, roles.requireRole([roleTypes.INFSEARCH, roleTypes.PROFILSTATISTICS]), routes_rdvs.searchRdvById);

	//Advanced management

	/***** Statistiques *****/

	app.get('/stats/:range', requireLogin, roles.requireRole([roleTypes.GESTIONNAIREETABLISSEMENT]), routes_statistics.getStats);
	app.get('/graphStats/:range', requireLogin, roles.requireRole([roleTypes.GESTIONNAIREETABLISSEMENT]), routes_statistics.getGraphStats);
	//advanced management api call
	app.post('/getStatsBySearch', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.PROFILSTATISTICS, roleTypes.GESTIONNAIREINSTALLATION, roleTypes.GESTIONNAIRECLINIC]), routes_statistics.getStatsBySearch);
	app.post('/getDoctorStatsBySearch', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.PROFILSTATISTICS, roleTypes.GESTIONNAIREINSTALLATION]), routes_statistics.getDoctorStatsBySearch);
	app.post('/getUserStatsBySearch', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.PROFILSTATISTICS, roleTypes.GESTIONNAIREINSTALLATION]), routes_statistics.getUserStatsBySearch);
	app.post('/getComplaintStatsBySearch', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.PROFILSTATISTICS, roleTypes.GESTIONNAIREINSTALLATION, roleTypes.GESTIONNAIRECLINIC]), licenseValidation, routes_statistics.getComplaintStatsBySearch);
	app.post('/getScheduleModificationsStatsBySearch', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.PROFILSTATISTICS, roleTypes.GESTIONNAIREINSTALLATION, roleTypes.GESTIONNAIRECLINIC]), licenseValidation, routes_statistics.getScheduleModificationsStatsBySearch);
	app.post('/getAppointmentsList', requireLogin, roles.requireRole([roleTypes.ADMIN, roleTypes.PROFILSTATISTICS, roleTypes.GESTIONNAIREINSTALLATION, roleTypes.GESTIONNAIRECLINIC]), routes_statistics.getAppointmentsList);
	/***** END statistiques *****/

	//Exposed statistics
	app.get('/exposedStatistics/amountOfRedirections', requireAPIPriviledge, routes_statistics.getAmountOfRedirections)

	//All server related stuff bellow should be seperated from route definitions, in like server.js. Used to have problems when in seperate file...
	//What is this?

	//start server
	const server = http.createServer(app).listen(app.get('port'), () => {
		logger.info('[App] Express server listening on port ' + app.get('port') + ', on mode: ' + app.get('env'));
	});

	module.exports = server;

	// error handlers
	// development error handler
	// will print stacktrace
	if (app.get('env') === 'development') {
		app.use((err, req, res, next) => {
			res.locals.locale = res.locals.locale ? res.locals.locale : req.i18n.getLocale().toLowerCase().slice(0, 2);

			// "err" can be an actual error or a string.
			let errorCode;
			if (err.hasOwnProperty('code')) {
				errorCode = err.code;
			} else {
				errorCode = err;
			}

			// Accès à une page nécessitant un login valide
			if (errorCode === errorCodes.LoginRequired) {
				logger.warn('[Authentication] loginRequired');
				// Si c'est un call ajax
				if (req.xhr) {
					res.redirect(401, '/');
				} else {
					req.flash('error', req.i18n.__('_ERR_LOGIN_REQUIRED'));
					res.redirect('/loginRegister');
				}
			} else if (errorCode === errorCodes.NoSuchUser) {
				logger.error('[Authentication] cookie corrupted for user: ' + req.session.user.email);
				req.session.reset();
				req.flash('error', req.i18n.__('_ERR_BROKEN_SESSION'));
				res.redirect('/loginRegister');
			} else if (errorCode === errorCodes.InactiveUser) {
				logger.warn('[Authentication] User not activated: ' + req.session.user.email);
				req.session.reset();

				if (req.xhr) {
					res.status(401).end();
				} else {
					req.flash('error', req.i18n.__('_ERR_INACTIVE_USER'));
					res.redirect('/loginRegister');
				}
			} else if (errorCode === errorCodes.InvalidSessionToken) {
				logger.warn('[Authentication] Invalid session token presented by "' + req.session.user.email + '".');
				req.session.reset();

				if (req.xhr) {
					res.status(401).end();
				} else {
					req.flash('error', req.i18n.__('_ERR_BROKEN_SESSION'));
					res.redirect('/loginRegister');
				}
			} else if (errorCode === errorCodes.UserLocked) {
				logger.warn('[Authentication] User locked: ' + req.session.user.email);
				req.session.reset();

				if (req.xhr) {
					res.status(401).end();
				} else {
					req.flash('error', req.i18n.__('_ERR_USER_LOCKED'));
					res.redirect('/loginRegister');
				}
			} else if (errorCode === errorCodes.InactivePlace) {
				logger.warn('[Authentication] Deactivated place for user: ' + req.session.user.email);
				req.session.reset();

				if (req.xhr) {
					res.status(401).end();
				} else {
					req.flash('error', req.i18n.__('_ERR_PLACE_INACTIVE'));
					res.redirect('/loginRegister');
				}
			} else if (errorCode === errorCodes.UserLocationSelectionRequired) {
				logger.warn('[Authentication] User place selection required for user: ' + req.session.user.email);

				if (req.xhr) {
					res.status(401).end();
				} else {
					res.redirect('/setUserLocation');
				}
			} else if (errorCode === "forbidden") {
				if (req.xhr) {
					err = new Error('Forbidden');
					err.status = 403;

					res.status(err.status).send({
						type: req.i18n.__('_ERR_AN_ERROR_OCCURRED'),
						message: req.i18n.__('_ERR_FORBIDDEN')
					});

				} else {
					err = new Error('Forbidden');
					err.status = 403;

					res.status(err.status).render('errorClean.pug', {
						title: req.i18n.__('_ERR_AN_ERROR_OCCURRED'),
						message: req.i18n.__('_ERR_FORBIDDEN'),
						error: err
					});
				}
			}
			// Invalid CSRF
			else if (errorCode === 'EBADCSRFTOKEN') {
				if (req.xhr) {
					res.status(401).end();
				} else {
					res.status(403);    //something like this doesn't bypass the custom page?
					res.render('errorClean.pug', {
						title: req.i18n.__('_ERR_AN_ERROR_OCCURRED'),
						message: req.i18n.__('_ERR_BROKEN_SESSION'),
						error: err
					});
				}
			} else {
				logger.error('[App] Unhandled error! Status: ' + err.status + ' | ' + err);
				res.status(err.status || 500);
				res.render('errorClean.pug', {
					title: req.i18n.__('_ERR_AN_ERROR_OCCURRED'),
					message: (err.localizedMessage && err.localizedMessage.length !== 0) ? err.localizedMessage : err.message,
					error: err
				});
			}
		});
	}
	// production error handler
	// no stacktraces leaked to user
	app.use((err, req, res, next) => {
		res.locals.locale = res.locals.locale ? res.locals.locale : req.i18n.getLocale().toLowerCase().slice(0, 2);

		// "err" can be an actual error or a string.
		let errorCode;
		if (err.hasOwnProperty('code')) {
			errorCode = err.code;
		} else {
			errorCode = err;
		}

		// Accès à une page nécessitant un login valide
		if (errorCode === errorCodes.LoginRequired) {
			logger.warn('[Authentication] loginRequired');
			// Si c'est un call ajax
			if (req.xhr) {
				res.redirect(401, '/');
			} else {
				req.flash('error', req.i18n.__('_ERR_LOGIN_REQUIRED'));
				res.redirect('/loginRegister');
			}
		} else if (errorCode === errorCodes.NoSuchUser) {
			logger.error('[Authentication] cookie corrupted for user: ' + req.session.user.email);
			req.session.reset();
			req.flash('error', req.i18n.__('_ERR_BROKEN_SESSION'));
			res.redirect('/loginRegister');
		} else if (errorCode === errorCodes.InactiveUser) {
			logger.warn('[Authentication] User not activated: ' + req.session.user.email);
			req.session.reset();
			if (req.xhr) {
				res.status(401).end();
			} else {
				req.flash('error', req.i18n.__('_ERR_INACTIVE_USER'));
				res.redirect('/loginRegister');
			}
		} else if (errorCode === errorCodes.UserLocked) {
			logger.warn('[Authentication] User locked: ' + req.session.user.email);
			req.session.reset();

			if (req.xhr) {
				res.status(401).end();
			} else {
				req.flash('error', req.i18n.__('_ERR_USER_LOCKED'));
				res.redirect('/loginRegister');
			}
		} else if (errorCode === errorCodes.InvalidSessionToken) {
			logger.warn('[Authentication] Invalid session token presented by "' + req.session.user.email + '".');
			req.session.reset();

			if (req.xhr) {
				res.status(401).end();
			} else {
				req.flash('error', req.i18n.__('_ERR_BROKEN_SESSION'));
				res.redirect('/loginRegister');
			}
		} else if (errorCode === errorCodes.InactivePlace) {
			logger.warn('[Authentication] Deactivated place for user: ' + req.session.user.email);
			req.session.reset();

			if (req.xhr) {
				res.status(401).end();
			} else {
				req.flash('error', req.i18n.__('_ERR_PLACE_INACTIVE'));
				res.redirect('/loginRegister');
			}
		} else if (errorCode === errorCodes.UserLocationSelectionRequired) {
			logger.warn('[Authentication] User place selection required for user: ' + req.session.user.email);

			if (req.xhr) {
				res.status(401).end();
			} else {
				res.redirect('/setUserLocation');
			}
		} else if (errorCode === "forbidden") {
			if (req.xhr) {
				err = new Error('Forbidden');
				err.status = 403;

				res.status(err.status).send({
					type: req.i18n.__('_ERR_AN_ERROR_OCCURRED'),
					message: req.i18n.__('_ERR_FORBIDDEN')
				});
			} else {
				err = new Error('Forbidden');
				err.status = 403;
				res.status(err.status).render('errorClean.pug', {
					title: req.i18n.__('_ERR_AN_ERROR_OCCURRED'),
					message: req.i18n.__('_ERR_FORBIDDEN'),
					error: err
				});
			}
		}
		// Invalid CSRF
		else if (errorCode === 'EBADCSRFTOKEN') {
			// Redirect to login
			logger.warn('[Authentication] Invalid CSRF or session expired');
			req.flash('error', req.i18n.__('_ERR_BROKEN_SESSION'));
			res.redirect('/loginRegister');
		} else {
			res.status(err.status || 500);
			res.render('errorClean.pug', {
				title: req.i18n.__('_ERR_AN_ERROR_OCCURRED'),
				message: req.i18n.__('_ERR_UNEXPECTED'),
				error: err
			});
			logger.error('[App] Unhandled error! Status: ' + err.status + ' | ' + err);
		}
	});

	// Responds with 404 Not Found.
	app.use(function (req, res, next) {
		res.status(404).render('errorClean.pug', {
			title: req.i18n.__('_ERR_AN_ERROR_OCCURRED'),
			message: req.i18n.__('_ERR_NOT_FOUND'),
			error: {status: 404}
		});
	});
}
