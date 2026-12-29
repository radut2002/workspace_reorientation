const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const replaceVowel = require('./utils').replaceVowel;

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

// partner doctor
let doctorSchema = new Schema({
	doctorId: { type: Number, unique: true },
	name: String,
	address: String,
	formattedAddress: String,
	location: pointSchema,
	phone: String,
	active: {
		type: Boolean,
		default: false
	},
	hospitalIds: [String]
});

doctorSchema.query.byName = function (search) {
	return this.where({ name: new RegExp(replaceVowel(search), 'i') })
};

//index to search by ...
doctorSchema.index({
	name: 1
});

mongoose.model('Doctor', doctorSchema);
