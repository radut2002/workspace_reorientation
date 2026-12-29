const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const utils = require('../utils');
const roleTypes = require('../roles').roleTypes;
const CHANGE_LOCATION_TYPE = require('../locationChangeType');
const CHANGE_LOCATION_TYPES = Object.values(CHANGE_LOCATION_TYPE);

/** Display Mode. */
const DISPLAY_MODE_ENUM = {
	SIMPLIFIED: 'simplified',
	EXTENDED: 'extended'
}
module.exports.DISPLAY_MODE_ENUM = DISPLAY_MODE_ENUM;

/** Checkes whether the specified `email` address is valid or not. */
function validateEmail(email) {
	return utils.emailRegEx.test(email);
}
//-- schemas --//
let userLocation = new Schema({
	placeId: String,
	role: {
		type: String,
		default: roleTypes.UNSET
	},
	status: {
		type: Boolean,
		default: false
	},
	lastConnection: Date,
	requestedChangeType: {
		type: String,
		enum: CHANGE_LOCATION_TYPES
	}
});

let userSchema = new Schema({
	email: {
		type: String,
		unique: true,
		validate: [validateEmail, 'L\'adresse courriel spécifiée n\'est pas valide.']
	},
	sessionToken: String,
	nom: String,
	prenom: String,
	password: String,
	telephone: String,
	extension: String,
	cellulaire: String,
	fax: String,
	activated: Boolean,
	lieuPratique: String,
	role: String,
	dateRegistered: String,
	resetPassToken: String,
	resetPassExpire: Date,
	deleted: {
		type: Boolean,
		default: false
	},
	failedLoginAttempts: Number,
	lockedUntil: Date,
	lockHistory: [{
		date: Date,
		attempts: Number
	}],
	locale: String,
	multipleLocations: [userLocation],
	displayMode:{
		type: String,
		enum: DISPLAY_MODE_ENUM,
		default: DISPLAY_MODE_ENUM.EXTENDED
	}
});

mongoose.model('User', userSchema);