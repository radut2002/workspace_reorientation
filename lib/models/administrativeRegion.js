const mongoose = require('mongoose');
const Schema = mongoose.Schema;


// Administrative Region
let administrativeRegionSchema = new Schema({
	countryCode: String,
	countryName: String,
	regionCode: String,
	regionName: String
});

mongoose.model('Administrative_region', administrativeRegionSchema);