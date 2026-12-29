'use strict';

const async = require('async');
const moment = require('moment');
require('../lib/models/user');
const mongoose = require('mongoose');
const User = mongoose.model('User');
const bcrypt = require('bcryptjs');
const placeHelper = require('./placeHelper');
const placeTypes = require('../lib/placeTypes');
const roleTypes = require('../lib/roles').roleTypes;

/** Array of created temporary users. */
var createdUsers = [];

/** Hash of created temporary users (keyed by role). */
var createdUserMap = {};

/**
 * Puts a `supertest-session` in a logged-in state using a temporary user
 * having the specified `role`.
 * A temporary user will be created (if not already).
 * DO NOT FORGET to eventually call `cleanup` so that temporary users are deleted
 * from the database.
 * @param {*} session supertest-session object.
 * @param {String} role Role to login with.
 * @param {Function} callback Function called when the login is completed.
 */
exports.login = function login(session, role, callback) {
    // Get a user with the required role.
    getOrCreateUser(role, function(err, user) {

        if (err) {
            callback(err);
        } else {

            // Ask for the login page (to get a CSRF token).
            session
                .get('/loginRegister')
                .expect(200)
                .end(function(err, res) {

                    // Extract CSRF from login page.
                    var csrf = null;
                    var match = res.text.match(/<input type="hidden" name="_csrf" value="(.*)">/);
                    if (match && match[1]) {
                        csrf = match[1];
                    }

                    // Post a login request
                    session
                        .post('/login')
                        .send({
                            _csrf: csrf,
                            login: user.email,
                            pass: user.password
                        })
                        .expect(302, callback);
                });
        }
    });
};
/**
 * Get a CSRF token
 * @param {Function} callback
 */
exports.getCSRF = function (session, callback) {
	session
		.get('/loginRegister')
		.expect(200)
		.end(function(err, res) {
			if (err) return callback(err);
			
			// Extract CSRF from login page.
			var match = res.text.match(/<input type="hidden" name="_csrf" value="(.*)">/);
			if (match && match[1]) {
				callback(null, match[1]);
			} else {
				callback(new Error('Could not find CSRF in response from server'));
			}
		});
};

/**
 * Deletes all the created temporary users from the database. Also invokes `placeHelper.cleanup`.
 * @param {Function} callback 
 */
exports.cleanup = function cleanup(callback) {

    if (createdUsers.length === 0) {

        placeHelper.cleanup(callback);

    } else {

        User.deleteMany({
            email: { $in: createdUsers.map(u => { return u.email; }) }
        }, function(err, affected) {

            if (err) return callback(err);

            console.log('Cleaned up ' + affected.n + ' user(s)');
            createdUsers = [];
            createdUserMap = {};

            placeHelper.cleanup(callback);

        });

    }
}

/**
 * Gets or creates a temporary user having the specified role.
 * @param {String} role Required user role.
 * @param {Function} callback 
 */
function getOrCreateUser(role, callback) {
    try {
        if (role in createdUserMap) {
            callback(null, createdUserMap[role]);
        } else {
            createUser(role, callback);
        }
    } catch (err) {
        callback(err);
    }
}
exports.getOrCreateUser = getOrCreateUser;

/**
 * Modify a temporary user having the specified role with the specified attributes.
 * @param {String} role Required user role.
 * @param {Object} properties to add or overwrite.
 * @param {Function} callback
 */
function updateOrCreateUser(role, properties, callback) {
	if (!(role in createdUserMap)) {
		createUser(role, function(err, result) {
			if (err) return callback(err);

			var currentUser = createdUserMap[role];
			var newUser = Object.assign({}, currentUser, properties);
			updateUser(currentUser, properties, function(err, result) {
				if (err) {
					callback(err);
				} else {
					createdUserMap[role] = newUser;
					callback(null, newUser);
				}
			});

		});
	}
	else {
		var currentUser = createdUserMap[role];
		var newUser = Object.assign({}, currentUser, properties);
		updateUser(currentUser, properties, function(err, result) {
			if (err) {
				callback(err);
			} else {
				createdUserMap[role] = newUser;
				callback(null, newUser);
			}
		});
	}
}
exports.updateOrCreateUser = updateOrCreateUser;

/**
 * Private function to modify a user that we know is already existant with a new one.
 * @param {String} currentUser User existing in the map
 * @param {Object} properties new properties to replace in the user
 * @param {Function} callback
 */
function updateUser(currentUser, properties, callback) {
	User.updateOne({email: currentUser.email},{$set: properties}, callback);
}

/**
 * Delete a specific user from the usermap cache.
 * @param {String} role Required user role.
 * @param {Function} callback
 */
function deleteUser(role, callback) {
	try {
		if (role in createdUserMap) {
			var currentUser = createdUserMap[role];

			User.deleteOne({email: currentUser.email},
				function (err, result) {
					if (err) {
						callback(err);
					} else {
						delete createdUserMap[role];
						callback(null, result);
					}
				});
		}
	} catch (err) {
		callback(err);
	}
}
exports.deleteUser = deleteUser;

/**
 * @private
 * Creates a temporary user having the specified `role`, inserts it in the database
 * and keeps references in `createdUsers` and `createdUserMap`
 * @param {String} role 
 * @param {Function} callback 
 */
function createUser(role, callback) {

    async.waterfall([
        function getPlace(callback) {

            var placeType = getPlaceTypeForRole(role);
            placeHelper.getOrCreatePlace(placeType, callback);

        },
        function createUser(place, callback) {

            var now = moment();
            var ts = moment().valueOf().toString();
            var hashedPass = bcrypt.hashSync(ts, bcrypt.genSaltSync(10));
    
            new User({
                email: ts + '@' + role.toLowerCase() + '.test',
                nom: 'Test',
                prenom: role,
                password: hashedPass,
                telephone: '514-000-1234',
                activated: true,
                lieuPratique: place.placeId,
                role: role,
                dateRegistered: now,
                deleted: false
            }).save(function (err, user) {
                if (err) {
                    callback(err);
                } else {
                    var credentials = {
                        email: user.email,
                        password: ts,
                        placeId: user.lieuPratique
                    };
                    createdUsers.push(credentials);
                    createdUserMap[role] = credentials;
                    callback(null, credentials);
                }
            });

        }
    ], callback);

}

/**
 * Gets the default place type for a role type.
 * @param {String} role Role type for which we need a default place type.
 */
function getPlaceTypeForRole(role) {
    switch(role) {

        case roleTypes.ADMIN:
        case roleTypes.GESTIONNAIREETABLISSEMENT:
            return placeTypes.CIUSSS;

        case roleTypes.GESTIONNAIREINSTALLATION:
        case roleTypes.INFSEARCH:
        case roleTypes.INFTRIAGE:
        case roleTypes.UNSET:
            return placeTypes.hospital;

        case roleTypes.GESTIONNAIRECLINIC:
        case roleTypes.AGENTCLINIC:
            return placeTypes.clinic;

    }
}

/**
 * Assert that a specified error message is present in the loginRegister page following an error that occured
 * @param {Object} session The session to use for the request (must be the same).
 * @param {String} errorMessage Error message (sentence/inner content) to look for.
 * @param {Function} callback
 */
exports.assertLoginErrorMessage = function (session, expectedErrorMessage, callback) {
	session
		.get('/loginRegister')
		.expect(200)
		.end(function(err, res) {
			if (err) return callback(err);
			// Extract error message from login page. ( span.* in case of attr in span marker)
			var match = res.text.match(new RegExp('<span.*>' + expectedErrorMessage + '</span>'));
			if (match && match[0]) {
				callback(null, true);
			}
			else{
				callback(new Error('Could not find "' + expectedErrorMessage + '" in /loginRegister response'));
            }
		});
};
