// Mongo script to extract stats for place.
//
// Call sample : mongo test --eval "var placeId='02', start_date='2015-06-15T00:00:00', end_date='2016-06-15T00:00:00'" db_closure_statistics.js


//utils
load("../utils/moment.js");
load("../utils/linq.js");

//params
var startDate = moment(start_date);
var endDate = moment(end_date);

var extractStats = function(elem) {
	//compute openslots per day
	elem.openSlots = { 'sun': 0, 'mon': 0, 'tue': 0, 'wed': 0, 'thu': 0, 'fri': 0, 'sat': 0 };
	const ShortDayNames = [ 'sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat' ];
	ShortDayNames.forEach(function(dayName) {
		const clinicOpenHours = elem.schedules[0].hours[dayName].open;
		const clinicCloseHours = elem.schedules[0].hours[dayName].close;

		let blockedHoursCounter = elem.schedules[0].blockedHours[dayName]
			.filter(item => item >= clinicOpenHours && item < (clinicCloseHours - 30) )
			.length;

		// Minus 30 because the clinic closes the last slot of the day (30 minutes).
		elem.openSlots[dayName] = Math.max(0, ((clinicCloseHours - 30) - clinicOpenHours) / 30 - blockedHoursCounter);

	});
	printjson('Statistics for clinic: ' + elem.description);
	printjson('From: ' + startDate.format('YYYY-MM-DD') + ' to: ' + endDate.format('YYYY-MM-DD'));
	printjson('Amount of holidays: ' + elem.holidays.length);
	printjson('Amount of punctual closures: ' +elem.punctualClosures.length);
	printjson('Amount of open slots per day: ' + JSON.stringify(elem.openSlots));
}

var filterCondition = {};
if (startDate && endDate && startDate.isValid() && endDate.isValid()){
	filterCondition = {
		$and: [
			{ $gte: [ '$$item',  startDate.toDate() ] },
			{ $lte: [ '$$item',  endDate.toDate() ] }
		]};
}

db.places.aggregate([
	{
		$match: {
			placeId: { $eq: placeId }
		}
	},
	{
		$project: {
			'_id': 0,
			'placeId': 1,
			'name': 1,
			'description': 1,
			'schedules': 1,
			'punctualClosures': {
				$filter: {
					input: "$punctualClosures",
					as: "item",
					cond: filterCondition
				}
			},
			'holidays': {
				$filter: {
					input: "$holidays",
					as: "item",
					cond: filterCondition
				}
			},
			'punctualOpenings': {
				$filter: {
					input: "$punctualOpenings",
					as: "item",
					cond: filterCondition
				}
			}
		}
	}
]).forEach(function (item) {
	extractStats(item);
});