'use strict';
var async = require('async');

var places = ["03", "04", "06", "07", "08", "10", "11"];

function getInfoForPlace(placeId) {
	switch (placeId) {
		case "03":
			return { address: "1605, boulevard Marcel Laurin, bureau 200", phone: "514-747-2555" };
		case "04":
			return { address: "475, boul.de la Côte-Vertu, Saint-Laurent", phone: "514-337-3171" };
		case "06":
			return { address: "1021, rue Jean-Talon Est", phone: "514-787-1818" };
		case "07":
			return { address: "529, rue Jarry Est, bureau 101", phone: "514-277-4111" };
		case "08":
			return { address: "6930, avenue Papineau", phone: "514-722-0000" };
		case "10":
			return { address: "3520, boulevard Gouin Est", phone: "514-903-9995" };
		case "11":
			return { address: "601, boulevard Henri-Bourassa Est", phone: "514-787-1818" };
		default:
			return { address: "", phone: "" };
	}
}


module.exports = {
	up: function (db, next) {
		var i = 0;
		async.whilst(
			function () {
				return (i < places.length);
			},
			function (callback) {
				var updateInfo = getInfoForPlace(places[i]);
				db.collection('places').update(
					{ placeId: { $eq: places[i] } },
					{ $set: { 'address': updateInfo.address, 'phone': updateInfo.phone } },
					{ upsert: false, strict: false },
					callback
				);
				i++;
			},
			function (error, n) {
				//quand le while est terminé
				next();
			}
		);
	},

	down: function (db, next) {
		db.collection('places').update({}, {
			$unset: {
				address: 1,
				phone: 1
			}
		}, {
			multi: true
		}, next);
	}
};