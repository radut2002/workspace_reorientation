const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const AuditEventEnums = require('./auditEventEnum');
const directionEnums = require('./directionEnum');
const rdvTypes = require('./rdvTypes').RDV_TYPES;
const RDV_TYPES = Object.values(rdvTypes);

const statuses = {
	0: 'DISCONNECTED',
	1: 'CONNECTED',
	2: 'CONNECTING',
	3: 'DISCONNECTING'
}
module.exports.statuses = statuses;

// Complaints
mongoose.model('Complaint', new Schema({
	complaintId: {type: Number, unique: true},
	limitedLicenseType: String,
	exclusionBlocs: [Number],
	language: {
		type: Map,
		of: {
			name: String,
			longName: String,
			shortName: String,
			specialMessage: String,
			CIs: [String]
		}
	}
}));

// RDV
let rdvSchema = new Schema({
	idPatient: {
		type: String,
		unique: true
	},
	idClinic: String,
	idCreator: String,
	idPlaceCreator: String,
	idUsersEvents: {arrived: String, seen: String, cancelled: String, returned: String, removed: String, left: String},
	timeTaken: Date,
	timeEvents: {arrived: Date, seen: Date, cancelled: Date, returned: Date, removed: Date, left: Date},
	rdvTime: {type: Date, index: true}, // L'heure et la date du rendez-vous pour le patient
	rdvStatus: String, // Statut du rdv: Taken, arrived, seen, cancelled, removed, returned, left
	rdvComplaint: String, // Raison (plainte) du rdv
	rdvComplaintId: Number,
	active: Boolean, // Si le rdv est actif ou pas...
	ipTaken: String, // Éventuellement...
	deleted: {
		type: Boolean,
		default: false
	},
	suspectedCovid: {
		type: Boolean,
		default: false
	},
	appointmentType: {
		type: String,
		enum: RDV_TYPES,
		default: rdvTypes.REGULAR
	},
	doctor: {
		doctorId: Number,
		name: String,
		address: String,
		formattedAddress: String,
		phone: String
	},
	hasExternalAppointmentDateTime: {
		type: Boolean,
		default: false
	}
});

// Compound index to search by ...
rdvSchema.index({
	deleted: 1,
	timeTaken: 1
});
rdvSchema.index({
	deleted: 1,
	idClinic: 1,
	rdvTime: 1
});
rdvSchema.index({
	idClinic: 1,
	rdvTime: 1,
	rdvStatus: 1,
	deleted: 1
});
rdvSchema.index({
	idClinic: 1,
	idPatient: 1,
	rdvTime: 1,
	rdvStatus: 1,
	deleted: 1
});
mongoose.model('Rdv', rdvSchema);

// Exclusion_blocs
mongoose.model('Exclusion_bloc', new Schema({
	blocId: {type: Number, unique: true},
	language: {
		type: Map,
		of: {
			name: String,
			description: String,
			neededRessources: [String]
		}
	}
}));

// Reports
mongoose.model('Report', new Schema({
	generated: Date,
	token: String,
	name: String,
	docx: Buffer
}));

const MODEL_TYPES = Object.values(directionEnums.MODEL_TYPES);
// The Direction schema/document is used to store direction information which includes lenght and duration of travel
// as well as the encoded path.
let directionSchema = new Schema({
	// The time at which the information was received.
	timestamp: {
		type: Date,
		expires: 24 * 60 * 60
	},
	// The ID of the starting place, see `Place.placeId`.
	sourceId: String,
	// The formatted starting address, see `Place.formattedAddress`.
	sourceAddress: String,
	// The ID of the destination place, see `Place.placeId` or `Doctor.doctorId`.
	destinationId: String,
	// The formatted destination address, see `Place.formattedAddress` or `Doctor.formattedAddress`.
	destinationAddress: String,
	// The destination model type either `place` or `doctor`.
	destinationType: {
		type: String,
		enum: MODEL_TYPES,
		required: true
	},
	// The language used for the request.
	language: String,
	// The copyright information accompaniying the result (must be displayed).
	copyrights: String,
	// The distance, in meter, between the origin and the destination.
	distance: Number,
	// The duration, in seconds, of the travel.
	duration: Number,
	// Encoded representation of the itinerary. Can be used to display on a map.
	path: String
});

// Compound index to search by (sourceId, destinationId, destinationType, language)
directionSchema.index({
	sourceId: 1,
	destinationId: 1,
	destinationType: 1,
	language: 1
});

mongoose.model('Direction', directionSchema);

let staticMapSchema = new Schema({
	// The time at which the information was received.
	timestamp: {
		type: Date,
		expires: 24 * 60 * 60
	},
	// The ID of the starting place, see `Place.placeId`.
	sourceId: String,
	// The ID of the destination place, see `Place.placeId`  or `Doctor.doctorId`.
	destinationId: String,
	// The destination model type either `place` or `doctor`.
	destinationType: {
		type: String,
		enum: MODEL_TYPES,
		required: true
	},
	// The language used for the request.
	language: String,
	// Map image.
	map: Buffer
});
// Compound index to search by (sourceId, destinationId, destinationType, language)
staticMapSchema.index({
	sourceId: 1,
	destinationId: 1,
	destinationType: 1,
	language: 1
});

mongoose.model('Static_map', staticMapSchema);


// audit event action enum
const ACTION_TYPES = Object.values(AuditEventEnums.ACTION_TYPES);
const OBJECT_TYPES = Object.values(AuditEventEnums.OBJECT_TYPES);
const PROPERTY_TYPES = Object.values(AuditEventEnums.PROPERTY_TYPES);

// Audit event
let propertyObject = new Schema({
	type: {
		type: String,
		enum: PROPERTY_TYPES,
		required: true
	},
	value: Object,
});

let auditObject = new Schema({
	type: {
		type: String,
		enum: OBJECT_TYPES,
		required: true
	},
	reference: mongoose.Mixed,
	properties: [propertyObject]
});

let auditEventSchema = new Schema({
	userId: String,
	networkAddress: String,
	timestamp: Date,
	action: {
		type: String,
		enum: ACTION_TYPES,
		required: true
	},
	auditObjects: [auditObject]
});

mongoose.model('Audit_event', auditEventSchema);

