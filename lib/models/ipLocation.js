const mongoose = require('mongoose');
const Schema = mongoose.Schema;

let ipLocationSchema = new Schema({
	// The time at which the information was received. (TTL of 10 days)
	timestamp: {
		type: Date,
		expires: 10 * 24 * 60 * 60
	},
	ipAddress:{
		type: String,
		unique: true
	},
	continent_code: String,
	country_code: String,
	region_code: String
});

mongoose.model('IpLocation', ipLocationSchema);
