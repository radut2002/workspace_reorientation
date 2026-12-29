require('dotenv').config(); //This is used to load env vars like db infos and api keys
const async = require("async");
const https = require("https");

module.exports = {
	async up(db, next) {
		const url = 'https://maps.googleapis.com/maps/api/place/findplacefromtext/json?' +
			'fields=geometry&' +
			'inputtype=textquery&' +
			`key=${encodeURIComponent(process.env.GMAPS_API_KEY)}&` +
			'input=';
		async.waterfall(
			[
				(callback) => {
					const cursor = db
						.collection("places")
						.find({ $or: [{ placeType: "clinic" }, { placeType: "hospital" }] });

					cursor.toArray().then(places => callback(null, places));
				},
				(places, callback) => {
					let i = 0;

					async.whilst(
						() => i < places.length,
						(callback) => {
							https.get(
								url + encodeURIComponent(places[i].formattedAddress),
								(response) => {
									let data = [];
									response.on("data", (chunk) => {
										data.push(chunk);
									});
									response.on("end", () => {
										const res = JSON.parse(Buffer.concat(data).toString());
										if (res.status === "OK") {
											const coordinates = [
												res.candidates[0].geometry.location.lng,
												res.candidates[0].geometry.location.lat
											];
											const location = {
												type: "Point",
												coordinates: coordinates,
											};
											db.collection("places").updateOne(
												{ placeId: places[i].placeId },
												{ $set: { location: location } }
											);
										}
										i++;
										callback();
									});
								}
							);
						},
						callback
					);
				},
			],
			(err, results) => next(err)
		);
	},

	async down(db, next) {
		db.collection('places').updateMany({ $or: [{ placeType: "clinic" }, { placeType: "hospital" }] }, { $unset: { location: 0 } }, next);
	}
};
