const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const CLINIC_CREATION_STATUSES_ENUM = require('../utils').CLINIC_CREATION_STATUSES_ENUM;
const CLINIC_CREATION_STATUSES_VALUES = Object.values(CLINIC_CREATION_STATUSES_ENUM);
const rdvTypes = require('../rdvTypes').RDV_TYPES;
const RDV_TYPES = Object.values(rdvTypes);
const replaceVowel = require('./utils').replaceVowel;

const sisterClinicTypes = {
	generic: 'GENERIC',
	cnesst: 'CNESST'
}
module.exports.sisterClinicTypes = sisterClinicTypes;

//-- schemas --//
let plannedHours = new Schema(
	{
		hours: {
			mon: {open: Number, close: Number},
			tue: {open: Number, close: Number},
			wed: {open: Number, close: Number},
			thu: {open: Number, close: Number},
			fri: {open: Number, close: Number},
			sat: {open: Number, close: Number},
			sun: {open: Number, close: Number},
			holiday: {open: Number, close: Number},
		},
		blockedHours: {
			mon: [Number],
			tue: [Number],
			wed: [Number],
			thu: [Number],
			fri: [Number],
			sat: [Number],
			sun: [Number],
			holiday: [Number]
		},
		multipleSlots: {
			mon: [],
			tue: [],
			wed: [],
			thu: [],
			fri: [],
			sat: [],
			sun: [],
			holiday: []
		},
		openSlotAgreementAmount: {
			mon: Number,
			tue: Number,
			wed: Number,
			thu: Number,
			fri: Number,
			sat: Number,
			sun: Number,
			holiday: Number
		},
		patientLimit: {
			mon: Number,
			tue: Number,
			wed: Number,
			thu: Number,
			fri: Number,
			sat: Number,
			sun: Number,
			holiday: Number
		},
		unknownPatientLimit: {
			mon: Number,
			tue: Number,
			wed: Number,
			thu: Number,
			fri: Number,
			sat: Number,
			sun: Number,
			holiday: Number
		},
		modifiedAt: Date,
		modifiedBy: String,
		modificationApplied: {
			type: Boolean,
			default: false
		},
		effectiveDate: Date,
	});

let schedule = new Schema({
	hours: {
		mon: {open: Number, close: Number},
		tue: {open: Number, close: Number},
		wed: {open: Number, close: Number},
		thu: {open: Number, close: Number},
		fri: {open: Number, close: Number},
		sat: {open: Number, close: Number},
		sun: {open: Number, close: Number},
		holiday: {open: Number, close: Number},
	},
	blockedHours: {
		mon: [Number],
		tue: [Number],
		wed: [Number],
		thu: [Number],
		fri: [Number],
		sat: [Number],
		sun: [Number],
		holiday: [Number]
	},
	multipleSlots: {
		mon: [],
		tue: [],
		wed: [],
		thu: [],
		fri: [],
		sat: [],
		sun: [],
		holiday: []
	},
	openSlotAgreementAmount: {
		mon: Number,
		tue: Number,
		wed: Number,
		thu: Number,
		fri: Number,
		sat: Number,
		sun: Number,
		holiday: Number
	},
	patientLimit: {
		mon: Number,
		tue: Number,
		wed: Number,
		thu: Number,
		fri: Number,
		sat: Number,
		sun: Number,
		holiday: Number
	},
	unknownPatientLimit: {
		mon: Number,
		tue: Number,
		wed: Number,
		thu: Number,
		fri: Number,
		sat: Number,
		sun: Number,
		holiday: Number
	},
	dateFrom: Date,
	dateTo: Date,
	approvalAt: Date,
	approvedBy: String,
	modifiedAt: Date,
	modifiedBy: String,
});

// Excluded pathologies (sub document)
var ExcludedPathologies = new Schema({
	pathologyId: Number,
	blocId: Number,
	active: {
		type: Boolean,
		default: true
	},
	effectiveDate: Date
});

// Point (for GeoJSON)
// NOTE that longitude always comes first in GeoJSON.
const pointSchema = new mongoose.Schema({
	type: {
		type: String,
		enum: ['Point'],
		required: true
	},
	coordinates: {
		type: [Number], // list the longitude first and then latitude: [ longitude, latitude ]
		required: true
	}
});

const appointmentTypeInstructions = new Schema({
	appointmentType: String,
	instructions: Map
});
// Places
let placeSchema = new Schema({
	name: {type: String, unique: true},
	description: String,
	placeType: String,
	placeId: {type: String, unique: true},
	schedules: [schedule],
	plannedHours: [plannedHours],
	holidays: [],
	punctualClosures: [],
	punctualOpenings: [],
	excludedPathologies: [ExcludedPathologies],
	registrable: Boolean,
	active: Boolean,
	logoImage: String,
	// Address displayed to the user.
	address: String,
	// Address used to speak with the Google Maps API.
	formattedAddress: String,
	// Precise place coordinates.
	location: pointSchema,
	phone: String,
	sendEmail: Boolean,
	ownPatientOnly: Boolean,
	personalizedSpecification: String,
	sisterClinicType: String,
	locale: String,
	// Array of child place IDs.
	childPlaces: [String],
	// Array of parent place IDs.
	parentPlaces: [String],
	// Array of related sector IDs in display order.
	sectorIds: [Number],
	// Array of related sister clinics IDs in display order.
	sisterClinics: [String],
	licenseType: String,
	supportPandemic: {
		type: Boolean,
		default: false
	},
	home: {
		type: Boolean,
		default: false
	},
	appointmentType: {
		type: String,
		enum: RDV_TYPES,
		default: rdvTypes.REGULAR
	},
	appointmentTypeInstructions: [appointmentTypeInstructions],
	automaticClosureDelay: {
		type: Number,
		default: 120
	},
	pending: {
		type: Boolean,
		default: false
	},
	creationStatuses: {
		stepOne: {
			type: String,
			enum: CLINIC_CREATION_STATUSES_VALUES,
			default: CLINIC_CREATION_STATUSES_ENUM.EMPTY
		}, stepTwo: {
			type: String,
			enum: CLINIC_CREATION_STATUSES_VALUES,
			default: CLINIC_CREATION_STATUSES_ENUM.EMPTY
		}, stepThree: {
			type: String,
			enum: CLINIC_CREATION_STATUSES_VALUES,
			default: CLINIC_CREATION_STATUSES_ENUM.EMPTY
		}, stepFour: {
			type: String,
			enum: CLINIC_CREATION_STATUSES_VALUES,
			default: CLINIC_CREATION_STATUSES_ENUM.EMPTY
		}, stepFive: {
			type: String,
			enum: CLINIC_CREATION_STATUSES_VALUES,
			default: CLINIC_CREATION_STATUSES_ENUM.EMPTY
		}
	},
	doctorRedirection: {
		type: Boolean,
		default: false
	},
	useExternalSystems: {
		type: Boolean,
		default: true
	},
	region: {
		countryCode: String,
		regionCode: String
	}
});

placeSchema.query.byNameOrDescription = function (search) {
	return this.where({
			$or: [
				{ name: new RegExp(replaceVowel(search), 'i') },
				{ description: new RegExp(replaceVowel(search), 'i') }
			]
		})
};

mongoose.model('Place', placeSchema);
