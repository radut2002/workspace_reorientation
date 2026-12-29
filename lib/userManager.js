require('../lib/models/user');
const _ = require('underscore');
const mongoose = require('mongoose');
const User = mongoose.model('User');
const bcrypt = require("bcryptjs");
const moment = require('moment-timezone');
const async = require('async');
const crypto = require('crypto');
const emailUtils = require('../lib/emailUtils');
const placeManager = require('../lib/placeManager');
const roles = require('../lib/roles');
const roleTypes = roles.roleTypes;
const placeTypes = require('./placeTypes');
const errorCodes = require('./errorCodes');
const ReorientationError = require('./ReorientationError');
const supportedLocales = require('../lib/supportedLocales');
const locationChangeTypes = require('./locationChangeType');
const CHANGE_LOCATION_TYPE = require('./locationChangeType');
const utils = require('./../lib/utils');

/**
 * The maximum number of consecutive failed login attempts. When this number is reached, the
 * user account is locked for `LOCK_DURATION`.
 */
const MAX_FAILED_LOGIN_ATTEMPTS = 20;

module.exports.MAX_FAILED_LOGIN_ATTEMPTS = MAX_FAILED_LOGIN_ATTEMPTS;

/**
 * The number of failed login attempts after which the number of remaining attemps is
 * displayed to the user on the login page.
 */
const DISPLAY_REMAINING_ATTEMPTS_THRESHOLD = 5;

/**
 * The duration (in milliseconds) for which a user account is locked after (s)he has failed to
 * log in too many times.
 */
const LOCK_DURATION = 15 * 1000 * 60; // 15 minutes.
module.exports.LOCK_DURATION = LOCK_DURATION;

/**
 * Set the user language code.
 * @param user supplied email.
 * @param user supplied language code (must be a supported language of the application).
 * @param i18n Translater instance.
 * @param callback
 */
function setUserLanguage(email, languageCode, i18n, callback) {
	async.waterfall([
		function checkIfLanguageCodeIsSupported(callback) {
			let language = supportedLocales.find(locale => locale.code === languageCode);
			if (!language) {
				callback(new ReorientationError(
					errorCodes.NoSuchLanguage,
					'Language code not found.',
					i18n.__('_ERR_LANGUAGE_NOT_FOUND', languageCode),
					404
				));
			} else {
				callback(null);
			}
		},
		function updateUser(callback) {
			User.updateOne(
				{ email: email },
				{ $set: { locale: languageCode } },
				(err, result) => {
					if (err || result.n !== 1 || result.ok !== 1) {
						callback(err || new ReorientationError(
							errorCodes.NoSuchUser,
							'Can not find "' + email + '" user.',
							i18n.__('_ERR_USER_NOT_FOUND'),
							404
						));
					} else {
						callback(null, result);
					}
				}
			);
		}], callback
	);
}

exports.setUserLanguage = setUserLanguage;

/**
 * Set the user language code.
 *
 * @param {String} email, supplied email.
 * @param {Object} updates supplied updates.
 * @param {Object} i18n Translater instance.
 * @param {Function} callback Callback's function
 */
module.exports.updateUser = (email, updates, i18n, callback) => {
	User.updateOne(
		{ email: email },
		{ $set: updates },
		(err, result) => {
			if (err || result.n !== 1 || result.ok !== 1) {
				callback(err || new ReorientationError(
					errorCodes.NoSuchUser,
					`Can not find "${email}" user.`,
					i18n.__('_ERR_USER_NOT_FOUND'),
					404
				));
			} else {
				callback(null, result);
			}
		}
	)
}

/**
 * Adds a new user in the DB.
 *
 * @param {Object} newUser Usert that registered
 * @param {Object} i18n Localize messages object
 * @param {Function} callback Callback's function
 */
module.exports.addUser = (newUser, i18n, callback) => {
	async.waterfall([
		function getRootPlaceId(callback) {
			placeManager.getRootPlaceId(newUser.lieuPratique, (err, rootPlaceId) => {
				let error = null;

				if (err) {
					error = new Error('Database error: ' + err.message);
					error.code = 'dbError';

					callback(error, null);
				} else {
					callback(null, rootPlaceId);
				}
			});
		}, function getRootPlace(rootPlaceId, callback) {
			const select = { placeId: 1, sendEmail: 1, locale: 1, timezone: 1, _id: 0 };

			placeManager.getPlaceById(rootPlaceId, select, i18n, (err, rootPlace) => {
				if (err) {
					callback(err, null);
				} else {
					callback(null, rootPlace)
				}
			});
		}, function getUserPlace(rootPlace, callback) {
			const select = { placeId: 1, locale: 1, placeType: 1, _id: 0 };

			placeManager.getPlaceById(newUser.lieuPratique, select, i18n, (err, userPlace) => {
				if (err) {
					callback(err, null, null);
				} else {
					const userLocale = (userPlace.placeType === placeTypes.clinic && userPlace.locale) ? userPlace.locale : rootPlace.locale;
					callback(null, rootPlace, userLocale);
				}
			});
		}, function saveNewUser(rootPlace, userLocale, callback) {
			const now = moment.tz(rootPlace.timezone).toDate();
			const user = new User({
				email: newUser.email,
				nom: newUser.nom.charAt(0).toUpperCase() + newUser.nom.slice(1),
				prenom: newUser.prenom.charAt(0).toUpperCase() + newUser.prenom.slice(1),
				password: newUser.password,
				telephone: newUser.telephone,
				extension: newUser.poste,
				activated: false,
				lieuPratique: newUser.lieuPratique,
				locale: userLocale,
				role: roleTypes.UNSET,
				dateRegistered: now
			});

			user.save((err, createdUser) => {
				let error = null;

				if (err) {
					if (err.code === 11000) {
						//duplicate key error index (email is unique)
						error = new Error('Cannot create user with email ' + newUser.email + '. It is already used.');
						error.code = 'Conflict';
					} else {
						// db error
						error = new Error('Database error: ' + err.message);
						error.code = 'dbError';
					}

					return callback(error, null, null);
				}

				callback(null, createdUser, rootPlace);
			});
		}, function sendConfirmationEmail(createdUser, rootPlace, callback) {
			if (rootPlace.sendEmail) {
				const languageCode = createdUser.locale || i18n.getLocale();

				emailUtils.sendEmail(createdUser, languageCode + '/confirmRegistration.' + languageCode, {}, (err, status) => {
					if (err) {
						let error = new Error('Send grid error: ' + err.message);
						error.code = errorCodes.EmailError;
						callback(error);
					} else {
						callback();
					}
				});
			} else {
				callback();
			}
		}], callback
	);
}


/**
 * Validates a user's login attempt.
 *
 * @param {String} email User supplied email.
 * @param {String} pass User supplied password.
 * @param {i18n} i18n Translater instance.
 * @param {Function} callback Callback's function
 */
function checkUserLogin(email, pass, i18n, callback) {
	async.waterfall([
		(callback) => {//fetchUser
			User.findOne({ email: email }, (err, user) => {
				let error = null;
				if (err) {
					// db error
					error = new Error('Database error: ' + err.message);
					error.code = 'dbError';
					callback(error);
				} else if (!user) {
					callback(new ReorientationError(
						errorCodes.NoSuchUser,
						'User not found',
						i18n.__('_ERR_NO_SUCH_USER')
					));
				} else if (user.deleted) {
					callback(new ReorientationError(
						errorCodes.DeletedUser,
						'User was deleted',
						i18n.__('_ERR_DELETED_USER')
					));
				} else {
					callback(null, user);
				}
			});
		}, (user, callback) => {//validateUser
			let now = Date.now();
			if (!bcrypt.compareSync(pass, user.password)) {
				// Supplied password doesn't match (failed login).
				if (user.lockedUntil != null) {
					// User WAS or IS locked...
					if (user.lockedUntil > now) {
						// User IS (still) locked, increment failed login attempts and push lock
						// duration further.
						User.updateOne(
							{ _id: user._id },
							{
								$inc: { failedLoginAttempts: 1 },
								$set: { lockedUntil: now + LOCK_DURATION }
							},
							err => callback(err || new ReorientationError(
								errorCodes.UserLocked,
								'User account locked',
								i18n.__('_ERR_USER_LOCKED')
							))
						);
					} else {
						// User WAS locked (isn't anymore), clear the "locked until" property and reset
						// the failed login attempts.
						User.updateOne(
							{ _id: user._id },
							{
								$set: {
									failedLoginAttempts: 1,
									lockedUntil: null
								}
							},
							err => callback(err || new ReorientationError(
								errorCodes.BadPassword,
								'Password doesn\'t match',
								i18n.__('_ERR_NO_SUCH_USER')
							))
						);
					}
				} else {
					// User is not (and was not) locked.
					const failCount = user.failedLoginAttempts + 1;
					if (failCount >= MAX_FAILED_LOGIN_ATTEMPTS) {

						// Too many fails, lock the account.
						User.updateOne(
							{ _id: user._id },
							{
								$inc: { failedLoginAttempts: 1 },
								$set: { lockedUntil: now + LOCK_DURATION },
								$push: {
									lockHistory: {
										date: now,
										attempts: failCount
									}
								}
							},
							err => callback(err || new ReorientationError(
								errorCodes.UserLocked,
								'User account locked',
								i18n.__('_ERR_USER_LOCKED')
							))
						);
					} else {
						// Login fail but still has attempts left.
						let userMessage = i18n.__('_ERR_NO_SUCH_USER');
						if (failCount >= DISPLAY_REMAINING_ATTEMPTS_THRESHOLD) {
							userMessage += ' ' +
								i18n.__n('_ERR_REMAINING_ATTEMPTS', MAX_FAILED_LOGIN_ATTEMPTS - failCount);
						}

						User.updateOne(
							{ _id: user._id },
							{ $inc: { failedLoginAttempts: 1 } },
							err => callback(err || new ReorientationError(
								errorCodes.BadPassword, 'Password doesn\'t match', userMessage
							))
						);
					}
				}
			} else {
				// Password match (successful login).
				// Unless the account is locked.
				if (user.lockedUntil != null && user.lockedUntil > now) {
					callback(new ReorientationError(
						errorCodes.UserLocked,
						'User account locked',
						i18n.__('_ERR_USER_LOCKED')
					));
				} else {
					user.sessionToken = crypto.randomBytes(10).toString('hex');
					user.failedLoginAttempts = 0;
					user.lockedUntil = null;
					user.save((err, user) => {
						if (err) {
							callback(err);
						} else {
							callback(null, user);
						}
					});
				}
			}
		}, (user, callback) => { // Get filtered multiple locations if exists.
			if (user.multipleLocations) {
				getUserByEmailWithMultipleLocations(email, true, callback);
			} else {
				callback(null, user);
			}
		}, (user, callback) => { // validatePlace
			_checkIfPlaceIsActiveForUser(user, function (err, isActive) {
				var useHasOtherLocations = user.multipleLocations && user.multipleLocations.length > 0;
				if (err || (!isActive && !useHasOtherLocations)) {
					callback(err || new ReorientationError(
						errorCodes.InactivePlace,
						'The user\'s place is not active',
						i18n.__('_ERR_PLACE_INACTIVE')
					));
				} else {
					callback(null, user);
				}
			});
		}
	], callback);
}
module.exports.checkUserLogin = checkUserLogin;

/**
 * Validates a user session against the database.
 *
 * For the session to be considered valid:
 * - the `email` must exist.
 * - the associated user must not be deleted.
 * - its session token must match the specified one.
 * - its place must be active.
 *
 * If the session is valid, calls back with an "augmented user document". It has the following additionnal properties:
 * - `institution`: the top-level place for the current user.
 * - `workPlace`: the place referred to by the user's `lieuPratique`.
 * - `places`: an array of all the places related to the user (all places starting from `lieuPratique` to the top of
 * the hierarchy.)
 *
 * Note that all these properties will be empty if the user is an "admin".
 *
 * All "Place" objects present in the above properties contains `placeId`, `placeType`, `description`, `active` and
 * `locale` properties.
 *
 * @param {String} email User e-mail
 * @param {String} sessionToken Session token
 * @param {Function} callback Callback's function
 */
function checkSessionLogin(email, sessionToken, callback) {

	User.aggregate([
		{
			$match: { email: email }
		},
		{
			$graphLookup: {
				from: 'places',
				startWith: '$lieuPratique',
				connectFromField: 'parentPlaces',
				connectToField: 'placeId',
				maxDepth: 2,
				as: 'places'
			}
		},
		{
			$project: {
				_id: 0,
				email: 1,
				sessionToken: 1,
				nom: 1,
				prenom: 1,
				activated: 1,
				lieuPratique: 1,
				telephone: 1,
				extension: 1,
				role: 1,
				deleted: 1,
				failedLoginAttempts: 1,
				lockedUntil: 1,
				locale: 1,
				displayMode: 1,
				'places.name': 1,
				'places.description': 1,
				'places.placeType': 1,
				'places.placeId': 1,
				'places.active': 1,
				'places.locale': 1,
				'places.timezone': 1
			}
		}
	], (err, users) => {
		if (err) return callback(err);

		let user = users[0];

		if (!user) {

			callback(new ReorientationError(
				errorCodes.NoSuchUser, 'Can not find "' + email + '" user.'));

		} else if (user.deleted) {

			callback(new ReorientationError(
				errorCodes.DeletedUser, 'User "' + email + '" is deleted.'));

		} else if (sessionToken !== user.sessionToken) {

			callback(new ReorientationError(
				errorCodes.InvalidSessionToken, 'Supplied session token is invalid'));

		} else {

			user.workPlace = user.places.find(place => place.placeId === user.lieuPratique);
			user.institution = user.places.find(place => place.placeType === placeTypes.ciusss);

			if (user.role !== roleTypes.ADMIN && (!user.workPlace || !user.workPlace.active)) {
				return callback(new ReorientationError(
					errorCodes.InactivePlace,
					'The user\'s place is not active'
				));
			} else if (user.role === roleTypes.ADMIN) {
				const instanceLocation = process.env.REOR_INSTANCE || 'NA';
				user.institution = { timezone: (instanceLocation === 'EU' ? 'Europe/Paris' : 'America/New_York') };
			}

			callback(null, user);
		}
	});
}

module.exports.checkSessionLogin = checkSessionLogin;

/**
 * Clears the session token associated with a user.
 *
 * If the specified e-mail is found in the user collection, the corresponding user's session token is removed, thus
 * invalidating its session. If the update fails, the operation results in an error.
 *
 * @param email E-mail of the user for which we want to clear the session information from the database.
 * @param callback
 */
module.exports.invalidateSession = (email, callback) => {
	User.updateOne(
		{ email: email },
		{ $set: { sessionToken: null } },
		(err, result) => {
			if (err || result.nModified !== 1) {
				callback(err || new ReorientationError(
					errorCodes.NoSuchUser, `Can not find "${email}" user.`
				), null);
			} else {
				callback(null, result);
			}
		}
	);
}

/**
 * Counts all deactivated (but not deleted) users that are tied to a specified place (or one of its children).
 *
 * @param {String} rootPlaceId ID of the place which will be used as root for the search.
 ** @param {String} email Current user email.
 * @param {Function} callback Function callback.
 */
module.exports.countDeactivatedUsers = (rootPlaceId, email, callback) => {
	async.waterfall([
		(callback) => placeManager.getPlacesAndDependents(rootPlaceId, callback),
		(placeIds, callback) => {
			User.aggregate([
				{
					$match: {
						$or: [	// Merging both cases: with and without multiple locations.
							{	// This is the case where the user doesn't have multiple locations.
								$and: [
									{ activated: false },
									{ lieuPratique: { $in: placeIds } },
									{ email: { $ne: email } },
									{ deleted: false },
									{
										$or: [
											{ multipleLocations: { $exists: false } },
											{ multipleLocations: { $size: 0 } }
										]
									}
								]
							},
							{	// This is the case where the user does have multiple locations.
								$and: [
									{ deleted: false },
									{ 'multipleLocations.placeId': { $in: placeIds } },
									{ email: { $ne: email } },
									{ 'multipleLocations.status': false }
								]
							}
						]
					}
				},
				{
					$unwind: {
						path: '$multipleLocations',
						preserveNullAndEmptyArrays: true
					}
				}
			]).exec((err, result) => {
				if (err) callback(err, null);

				const nbDeactivatedUsers = result.filter(user => !user.multipleLocations || !user.multipleLocations.status && placeIds.includes(user.multipleLocations.placeId)).length;

				callback(null, nbDeactivatedUsers);
			});
		}
	], callback);
}

/**
 * Gets all users except currentUser and admin for users.lieuPratique and dependents.
 * @param {User} currentUser The current user infos.
 * @param {Array} excludedRoles Array of the roles to exclude from the result.
 * @param {Function} callback Callback function.
 */
function getAllUsers(currentUser, excludedRoles, callback) {

	if (!excludedRoles) {
		excludedRoles = [roleTypes.ADMIN];
	} else if (!excludedRoles.includes(roleTypes.ADMIN)) {
		excludedRoles.push(roleTypes.ADMIN);
	}

	async.waterfall([
		(callback) => placeManager.getPlacesAndDependents(currentUser.lieuPratique, callback),
		(placesToSearch, callback) => {
			async.parallel([
				(callback) => {
					// Get Users with some info from places ($project is important).
					User.aggregate([
						{
							$match: {
								$and: [
									{ email: { $ne: currentUser.email } },
									{ role: { $nin: excludedRoles } },
									{ lieuPratique: { $in: placesToSearch } },
									{
										$or: [
											{ multipleLocations: { $exists: false } },
											{ multipleLocations: { $size: 0 } }
										]
									}
								]
							}
						},
						{
							$lookup: {
								from: "places",
								localField: "lieuPratique",
								foreignField: "placeId",
								as: "place"
							}
						},
						{
							$unwind: {
								path: "$place",
								preserveNullAndEmptyArrays: true
							}
						},
						{
							$addFields: {
								isMultipleLocationUser: false,
								canBeDeleted: true,
								requestedChangeType: null,
							}
						},
						{
							$project: {
								"_id": 1,
								"email": 1,
								"password": 1,
								"telephone": 1,
								"extension": 1,
								"activated": 1,
								"lieuPratique": 1,
								"role": 1,
								"dateRegistered": 1,
								"hasEmail": 1,
								"nom": 1,
								"prenom": 1,
								"resetPassExpire": 1,
								"resetPassToken": 1,
								"deleted": 1,
								"isMultipleLocationUser": 1,
								"canBeDeleted": 1,
								"place.placeType": 1,
								"place.placeId": 1,
								"place.name": 1,
								"place.parentPlaces": 1,
								"place.registrable": 1,
								"requestedChangeType": 1
							}
						}
					]).exec(callback);
				},
				(callback) => {
					User.aggregate([
						{
							$match: {
								$and: [
									{ email: { $ne: currentUser.email } },
									{ role: { $nin: excludedRoles } },
									{ 'multipleLocations.placeId': { $in: placesToSearch } }
								]
							}
						},
						{
							$addFields: {
								canBeDeleted: false,
							}
						},
						{
							$unwind: {
								path: "$multipleLocations",
								preserveNullAndEmptyArrays: true
							}
						},
						{
							$lookup: {
								from: "places",
								localField: "multipleLocations.placeId",
								foreignField: "placeId",
								as: "place"
							}
						},
						{
							$unwind: {
								path: "$place",
								preserveNullAndEmptyArrays: true
							}
						},
						{
							$set: {
								lieuPratique: "$multipleLocations.placeId",
								role: "$multipleLocations.role",
								activated: "$multipleLocations.status",
								requestedChangeType: "$multipleLocations.requestedChangeType"
							}
						},
						{
							$addFields: {
								isMultipleLocationUser: true,
							}
						},
						{
							$project: {
								"_id": 1,
								"email": 1,
								"password": 1,
								"telephone": 1,
								"extension": 1,
								"activated": 1,
								"lieuPratique": 1,
								"role": 1,
								"dateRegistered": 1,
								"hasEmail": 1,
								"nom": 1,
								"prenom": 1,
								"resetPassExpire": 1,
								"resetPassToken": 1,
								"deleted": 1,
								"isMultipleLocationUser": 1,
								"canBeDeleted": 1,
								"place.placeType": 1,
								"place.placeId": 1,
								"place.name": 1,
								"place.parentPlaces": 1,
								"place.registrable": 1,
								"requestedChangeType": 1
							}
						}
					]).exec((err, users) => {
						if (err) return callback(err);
						// Only locations under the current user authority.
						let usersFiltered = users.map((user) => {
							if (user.requestedChangeType === CHANGE_LOCATION_TYPE.TRANSFER) {
								const currentUser = users.filter((filUser) => (user.email === filUser.email && filUser.activated));

								if (currentUser && currentUser.length === 1) {
									user.place.currentPlaceName = currentUser[0].place.name;
								}
							}

							return user;
						});

						usersFiltered = usersFiltered.filter(user => placesToSearch.includes(user.place.placeId));

						callback(null, usersFiltered);
					});
				},
			], (err, results) => {
				if (err) return callback(err);
				const users = _.union(results[0], results[1]);
				callback(null, users)
			});
		}], callback);
}
module.exports.getAllUsers = getAllUsers;


/**
 * Deletes a user.
 *
 * @param {String} email User's email to delete
 * @param {String[]} places List of place's id.(user lieuPratique should be part of that list)
 * @param {Response} res Express Response object
 * @param {Function} next Express Middleware
 * @param {Function} callback Callback's function
 */
module.exports.deleteUser = (email, places, i18n, callback) => {
	async.waterfall([
		function getUser(callback) {
			User.findOne({ email: email }, (err, user) => {
				if (err) {
					callback(new Error(`Database error: ${err.message}`));
				} else if (!user) {
					callback(new ReorientationError(
						errorCodes.NoSuchUser,
						`User with email "${email}" could not be found.`,
						i18n.__('_ERR_USER_NOT_FOUND'),
						404
					));
				}
				//User exist but is already deleted
				else if (user.deleted === true) {
					callback(new ReorientationError(
						errorCodes.Gone,
						`User with email "${email}" is already deleted.`,
						i18n.__('_ERR_USER_ALREADY_DELETED'),
						410
					));
				}
				// Check if user we want to delete is under the authority of current user manageble places.
				else if (!places.some((place) => place === user.lieuPratique)) {
					callback(new ReorientationError(
						errorCodes.Forbidden,
						`Current user, with email "${user.email}", does not have authority on requested user with email "${email}".`,
						i18n.__('_ERR_FORBIDDEN'),
						403
					));
				} else if (user.multipleLocations && user.multipleLocations.filter(location => location.status).length > 1) {
					callback(new ReorientationError(
						errorCodes.TooManyActivePlaces,
						`Current user, with email "${user.email}", is active in more than one place.`,
						i18n.__('_ERR_USER_TOO_MANY_ACTIVE_PLACES'),
						403
					));
				} else {
					callback(null, user);
				}
			});
		},
		function updateUser(user, callback) {
			const setStage = {
				activated: false,
				deleted: true
			};

			if (user.multipleLocations && user.multipleLocations.length) {
				setStage['multipleLocations.$[].status'] = false;
			}

			User.findOneAndUpdate(
				{ email: email },
				{ $set: setStage },
				{ new: true },
				(err, updatedUser) => {
					if (err) {
						callback(new Error(`Database error: ${err.message}`));
					} else {
						callback(null, user, updatedUser);
					}
				});
		}
	], (err, user, updatedUser) => {
		if (err) return callback(err, null, null);

		callback(null, user, updatedUser);
	});
}


/**
 * Activates a user.
 *
 * @param {String} email User's email to activate that we want to activate
 * @param {Boolean} sendConfirmationEmail Wether a confirmation email's sent or not
 * @param {String} role User's role that we want to activate
 * @param {String} lieuPratique User's lieu pratique that we want to activate
 * @param {Object} requestedChange User's request change infos
 * @param {String[]} places User's manageable places
 * @param {i18n} i18n Localize message
 * @param {Function} callback Callback's function
 */
module.exports.activateUser = (body, places, i18n, callback) => {
	const { email, role, lieuPratique, oldRole, oldLieuPratique, requestedChangeType } = body;
	const sendConfirmationEmail = utils.stringToBoolean(body.sendConfirmationEmail);

	async.waterfall([
		(callback) => {
			User.findOne({ email: email }, (err, user) => {
				if (err) {
					callback(new Error(`Database error: ${err.message}`));
				} else {
					if (!user) {
						return callback(new ReorientationError(
							errorCodes.NoSuchUser,
							'User account not found',
							i18n.__('_ERR_USER_NOT_FOUND'),
							404
						));
					}

					if (role == null || role === '') {
						return callback(new ReorientationError(
							errorCodes.NoRoleSet,
							'User role not set',
							i18n.__('_ERR_USER_ROLE_NOT_SET'),
							409
						));
					}

					if (user.deleted) {
						return callback(new ReorientationError(
							errorCodes.Gone,
							'User is already deleted',
							i18n.__('_ERR_USER_CANT_ACTIVATE_DELETED_USER'),
							410
						));
					}

					const userOldRole = (user.multipleLocations && user.multipleLocations.length) ? user.multipleLocations.find(l => l.placeId === oldLieuPratique && l.role === oldRole).role : user.role;
					if (!_isRoleUpdateValid(userOldRole, role)) {
						return callback(new ReorientationError(
							errorCodes.NoRoleChange,
							'User role not change',
							i18n.__('_ERR_USER_ROLE_NOT_CHANGE'),
							400
						));
					}

					// Check if the user we want to activate is under the authority of current user manageable places.
					const userLieuxPratiques = (user.multipleLocations && user.multipleLocations.length) ? user.multipleLocations.map(l => l.placeId) : [user.lieuPratique];
					if (_.intersection(userLieuxPratiques, places).length === 0) {
						return callback(new ReorientationError(
							errorCodes.Forbidden,
							`Current user, with email "${user.email}", does not have authority on requested user with email "${email}".`,
							i18n.__('_ERR_FORBIDDEN'),
							403
						));
					}

					callback(null, user); // If the user exists and a role has been supplied, we proceed with the activation.
				}
			});
		}, (user, callback) => {
			let update = {};
			let doneFunction;

			if (user.multipleLocations && user.multipleLocations.length > 1) {
				/*
					In the case of a transfer, the new location is activated and all the others are deactivated.
					In the case of an add or a normal activation, the new location is activated but nothing is done to the others.
				*/
				const oldUser = user;
				const requestedLocationChange = user.multipleLocations.find(location => location.placeId === oldLieuPratique && location.role === oldRole);
				const isNewTransferRequest = requestedChangeType === locationChangeTypes.TRANSFER && requestedLocationChange.role === roleTypes.UNSET;

				if (isNewTransferRequest) {
					user.multipleLocations.forEach(location => {
						if (location.placeId === oldLieuPratique) {
							location.status = true;
							location.role = role;
						} else {
							location.status = false;
						}
					}, user.multipleLocations);
				} else {
					user.multipleLocations.forEach(location => {
						if (location.placeId === oldLieuPratique) {
							location.status = true;
							location.role = role;

							if (oldLieuPratique !== lieuPratique) {	// Needed for downgrading a gestEtablissement.
								location.placeId = lieuPratique;
							}
						}
					}, user.multipleLocations);
				}

				update = {
					lieuPratique: lieuPratique,
					role: role,
					activated: true,
					multipleLocations: user.multipleLocations
				};
				doneFunction = (err, updatedUser) => {
					if (err) return callback(err);

					callback(null, oldUser, updatedUser)
				};
			} else {
				update = {
					activated: true,
					role: role,
					lieuPratique: lieuPratique
				}
				doneFunction = (err, updatedUser) => {
					if (err) return callback(err);
					callback(null, user, updatedUser)
				};
			}

			User.findOneAndUpdate(
				{ email: email },
				{ $set: update },
				{ new: true },
				doneFunction
			);
		}, (user, updatedUser, callback) => {
			if (sendConfirmationEmail) {	// Update occured with success.
				// Prepare locals used in email Template.
				const locals = { loginUri: process.env.MAIL_URI };
				const languageCode = user.locale || i18n.getLocale();

				emailUtils.sendEmail(updatedUser, `${languageCode}/confirmActivation.${languageCode}`, locals, (err, status) => {
					if (err) {
						callback(err);
					} else {
						callback(null, user, updatedUser);
					}
				});
			} else {
				callback(null, user, updatedUser);
			}
		}
	], callback);
}

/**
 * Deactivates a user.
 *
 * @param {String} email User's email.
 * @param {String} placeId placeId to inactivate (case of multipleLocations user).
 * @param {Array<String>} places User's manageable places.
 * @param {Object} i18n Localize message.
 * @param {Function} callback Callback's function.
 */
function deactivateUser(email, placeId, places, i18n, callback) {
	async.waterfall([
		(callback) => User.findOne({ email: email }, (err, user) => callback(err, user)),
		(user, callback) => {
			if (!user) {
				return callback(new ReorientationError(
					errorCodes.NoSuchUser,
					'User account not found',
					i18n.__('_ERR_USER_NOT_FOUND'),
					404
				));
			}

			// Check if the user we want to activate is under the authority of current user manageable places.
			const userLieuxPratiques = user.multipleLocations && user.multipleLocations.length ? user.multipleLocations.map(l => l.placeId) : [user.lieuPratique];
			if (_.intersection(userLieuxPratiques, places).length === 0) {
				return callback(new ReorientationError(
					errorCodes.Forbidden,
					`Current user, with email "${user.email}", does not have authority on requested user with email "${email}".`,
					i18n.__('_ERR_FORBIDDEN'),
					403
				));
			}
			// If the user exists and a role has been supplied, we proceed with the deactivation.
			callback(null, user);
		}, (user, callback) => {
			let match;
			let updates;
			if (user.multipleLocations && user.multipleLocations.length > 1) {
				match = {
					email: email,
					'multipleLocations.placeId': placeId
				};
				updates = {
					"multipleLocations.$.status": false
				};

				if (placeId === user.lieuPratique) { // We are inactivating the last location used by user.
					// Set current location to first active one.
					const location = user.multipleLocations.find(item => item.status && item.placeId !== user.lieuPratique);

					if (location) {
						updates = {
							lieuPratique: location.placeId,
							role: location.role,
							"multipleLocations.$.status": false
						};
					} else {
						updates = {
							activated: false,
							"multipleLocations.$.status": false
						};
					}
				}
			} else {
				match = {
					email: email
				};
				updates = {
					activated: false
				}
			}

			User.findOneAndUpdate(
				match,
				{ $set: updates },
				{ new: true },
				(err, updatedUser) => {
					if (err) return callback(err);
					callback(null, user, updatedUser)
				}
			)
		}
	], callback);
}
module.exports.deactivateUser = deactivateUser;

/**
 *
 * @param {String} email User's email
 * @param {i18n} i18n Localize message
 * @param {Function} callback Callback's function
 */
function submitPassReset(email, i18n, callback) {
	async.waterfall([
		(done) => {
			crypto.randomBytes(20, function (err, buf) {
				const token = buf.toString('hex');
				done(err, token);
			});
		},
		(token, done) => {
			User.findOne({ email: email }, (err, user) => {
				if (err) {
					callback(new Error('Database error: ' + err.message));
				} else if (!user) {
					callback(new ReorientationError(
						errorCodes.NoSuchUser,
						'User account not found',
						i18n.__('_ERR_USER_NOT_FOUND'),
						404
					));
				} else if (user.deleted) {
					callback(new ReorientationError(
						errorCodes.Gone,
						'User was deleted',
						i18n.__('_ERR_DELETED_USER'),
						410
					));
				} else {
					done(err, token, user);
				}
			});
		},
		(token, user, done) => {
			user.resetPassToken = token;
			user.resetPassExpire = moment().add(24, 'hours').toDate();

			user.save((err) => {
				if (err) {
					done(err, null, null);
				} else {
					done(null, token, user);
				}
			});
		},

		(token, user, done) => {
			//prepare locals used in email Template
			const languageCode = user.locale || i18n.getLocale();
			const locals = { resetPasswordUri: process.env.MAIL_URI + '/forgotPassword/' + token + '?locale=' + languageCode };
			//'resetPassword' must match name of folder in emails
			emailUtils.sendEmail(user, languageCode + '/resetPassword.' + languageCode, locals, done);
		}
	], callback
	);
}

module.exports.submitPassReset = submitPassReset;

/**
 *
 * @param {String} resetToken Reset Token
 * @param {String} newPass New user's password
 * @param {i18n} i18n Localize message
 * @param {Function} callback Callback's function
 */
function submitNewPass(resetToken, newPass, i18n, callback) {
	User.findOne({
		resetPassToken: resetToken,
		resetPassExpire: { $gt: moment().toDate() },
		deleted: false
	}, (err, user) => {
		if (err || !user) {
			callback(err || new ReorientationError(
				errorCodes.Gone,
				'Password reset token is invalid or has expired.',
				i18n.__('_ERR_TOKEN_EXPIRED'),
				410
			));
		} else {
			user.password = newPass;
			user.resetPassToken = undefined;
			user.resetPassExpire = undefined;
			user.failedLoginAttempts = 0;
			user.lockedUntil = null;
			user.save((err, user) => {
				if (err) {
					callback(new ReorientationError(errorCodes.DatabaseError, 'Database error: ' + err.message));
				} else {
					callback(null, user);
				}
			});
		}
	});
}

module.exports.submitNewPass = submitNewPass;

/**
 * Gets a user by it's email and returns it with all the associated infos about it's multiple locations.
 *
 * @param {String} email user email
 * @param {Boolean} active Wether we only want the active status of the multiple locations or all of them.
 * @param {callBackFunction} callback Callback's function
 */
function getUserByEmailWithMultipleLocations(email, active, callback) {
	let filterCondition = {};

	if (active) {
		filterCondition = {
			$and: [
				{ $eq: ["$$item.isPlaceActive", true] },
				{ $eq: ["$$item.status", true] }
			]
		}
	} else {
		filterCondition = {
			$eq: ["$$item.isPlaceActive", true]
		}
	}

	User.aggregate([
		{
			$match: {
				email: { $eq: email },
			}
		},
		{
			$unwind: {
				path: "$multipleLocations",
				preserveNullAndEmptyArrays: true
			}
		},
		{
			$lookup: {
				from: "places",
				localField: "multipleLocations.placeId",
				foreignField: "placeId",
				as: "places"
			}
		},
		{
			$unwind: {
				path: "$places",
				preserveNullAndEmptyArrays: true
			}
		},
		{
			$addFields: {
				"multipleLocations.name": "$places.name",
				"multipleLocations.description": "$places.description",
				"multipleLocations.isPlaceActive": "$places.active"
			}
		},
		{
			$group: {
				_id: "$_id",
				email: { "$first": "$email" },
				role: { "$first": "$role" },
				lieuPratique: { "$first": "$lieuPratique" },
				sessionToken: { "$first": "$sessionToken" },
				multipleLocations: { "$push": "$multipleLocations" }
			}
		},
		{
			$project: {
				_id: 1,
				email: 1,
				role: 1,
				lieuPratique: 1,
				sessionToken: 1,
				multipleLocations: {
					$filter: {
						input: "$multipleLocations",
						as: "item",
						cond: filterCondition
					}
				}
			}
		}
	]).exec((err, users) => {
		if (err) {
			callback(err);
		} else {
			callback(null, users.length ? users[0] : null);
		}
	});
}
module.exports.getUserByEmailWithMultipleLocations = getUserByEmailWithMultipleLocations;


//PRIVATE FUNCTION SECTION
/**
 *
 * @param {RoleType} oldRole Old role
 * @param {String} newRole New role (should be part of the RoleTypes enum)
 */
function _isRoleUpdateValid(oldRole, newRole) {
	switch (newRole) {
		case roleTypes.GESTIONNAIREETABLISSEMENT:
		case roleTypes.PROFILSTATISTICS:
			return (
				oldRole === roleTypes.GESTIONNAIREETABLISSEMENT ||
				oldRole === roleTypes.PROFILSTATISTICS ||
				oldRole === roleTypes.GESTIONNAIREINSTALLATION ||
				oldRole === roleTypes.INFSEARCH ||
				oldRole === roleTypes.INFTRIAGE ||
				oldRole === roleTypes.TRIAGEREADONLY ||
				oldRole === roleTypes.UNSET);
		case roleTypes.GESTIONNAIREINSTALLATION:
		case roleTypes.INFSEARCH:
		case roleTypes.INFTRIAGE:
		case roleTypes.TRIAGEREADONLY:
			return (
				oldRole === roleTypes.GESTIONNAIREETABLISSEMENT ||
				oldRole === roleTypes.PROFILSTATISTICS ||
				oldRole === roleTypes.GESTIONNAIREINSTALLATION ||
				oldRole === roleTypes.INFSEARCH ||
				oldRole === roleTypes.INFTRIAGE ||
				oldRole === roleTypes.TRIAGEREADONLY ||
				oldRole === roleTypes.UNSET);
		case roleTypes.GESTIONNAIRECLINIC:
		case roleTypes.AGENTCLINIC:
			return (oldRole === roleTypes.GESTIONNAIRECLINIC ||
				oldRole === roleTypes.AGENTCLINIC ||
				oldRole === roleTypes.UNSET);
		default:
			return false;
	}
}

/**
 *
 * @param {User} user
 * @param {Function} callback Callback's function
 */
function _checkIfPlaceIsActiveForUser(user, callback) {
	if (user && user.lieuPratique) {
		placeManager.isPlaceActive(user.lieuPratique, function (err, isActive) {
			if (err !== null) {
				callback(err, null);
			} else {
				callback(null, isActive);
			}
		});
	} else {
		callback('noUserDetailsToCheckPlace', null);
	}
}

/**
 * Sets the user's `lastConnection` field.
 * Also resets the session token and sets the user's role/lieuPratique.
 *
 * @param {String} email user email
 * @param {String} placeId user placeId
 * @param {Object} i18n Translation object.
 * @param {Function} callback Callback's function
 */
module.exports.setUserLastConnection = (email, placeId, i18n, callback) => {
	User.findOneAndUpdate(
		{
			email: email,
			'multipleLocations.placeId': placeId
		},
		{
			$set: {
				"multipleLocations.$.lastConnection": moment().toDate()
			}
		},
		{
			new: true
		},
		(err, user) => {
			if (err) return callback(err, null);

			if (!user) {
				return callback(new ReorientationError(
					errorCodes.NoSuchUser,
					`Can not find "${email}" user.`,
					i18n.__('_ERR_USER_NOT_FOUND'),
					404
				), null);
			}

			const location = user.multipleLocations.find(item => item.placeId === placeId);

			if (!location) {
				return callback(new ReorientationError(
					errorCodes.NoSuchPlace,
					`Can not find location having place ID of '${placeId}'.`,
					i18n.__('_ERR_PLACE_NOT_FOUND').replace('%s', placeId),
					404
				), null);
			}

			user.sessionToken = crypto.randomBytes(10).toString('hex');
			user.lieuPratique = location.placeId;
			user.role = location.role;

			user.save((err, result) => {
				if (err) {
					callback(err, null);
				} else {
					callback(null, result);
				}
			});
		}
	);
}

/**
 * Save new location for user.
 *
 * @param {String} email
 * @param {Object} location
 * @param {Function} callback
 */
module.exports.addUserMultipleLocation = (email, location, i18n, callback) => {
	User.findOneAndUpdate(
		{ email: email },
		{
			$addToSet: {
				"multipleLocations": location
			}
		},
		{ new: true },
		(err, user) => {
			if (err) return callback(err, null);

			if (!user) {
				return callback(new ReorientationError(
					errorCodes.NoSuchUser,
					`Can not find '${email}' user.`,
					i18n.__('_ERR_USER_NOT_FOUND'),
					404
				), null);
			}

			callback(null, user);
		});
}

/**
 * Get user from the token pass.
 *
 * @param {String} token
 * @param {Function} callback
 */
module.exports.getUserByResetPassToken = (token, callback) => {
	User.findOne({
		resetPassToken: token,
		resetPassExpire: { $gte: moment().toDate() },
		deleted: false
	}, callback);
}
