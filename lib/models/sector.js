const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// Sector
let sectorSchema = new Schema({
	sectorId: {type: Number, unique: true},
	language: {
		type: Map,
		of: {
			name: String,
			description: String
		}
	},
	clinicIds: [String],
	supportPandemic: {
		type: Boolean,
		default: false
	},
});

mongoose.model('Sector', sectorSchema);
