// call sample : mongo test --eval "var start_date='2018-11-19T12:00:00'" db_places_createTestpunctualClosuresAndHolidays.js
//utils
load("../utils/moment.js");
load("../utils/linq.js");
//params
var startDate = moment(start_date);

//The clinic
var clinicId = "03";

//base on the number of rdvs to create and number of clinic, calculate a start Date (average of 8 rdvs per day per clinic)
var nbrClosuresPerDay = 4;
var nbrHolidaysPermonth = 4;
var endOfToday = moment().endOf('day');

var item = db.places.findOne({"placeId":  clinicId})
if (item){
	item.punctualClosures = [];
	item.holidays = [];

	do {
		//increase date
		startDate.add( 1, 'days' ).startOf('day');
		//punctual closures
		for (var i = 0; i < nbrClosuresPerDay; i++) {
			//start at noon
			item.punctualClosures.push(moment(startDate).add( 720 + (30 * i), 'minutes').toDate());
		}
		//Holidays
		if (moment(startDate).date() == 1) {
			for (var i = 0; i < nbrHolidaysPermonth; i++) {
				item.holidays.push(moment(startDate).add(Math.floor(Math.random() * 27 + 1), 'days').toDate())
			}
		}
	}
	while (startDate.isSameOrBefore(endOfToday))
			
	//Insert
	print('--Place punctual closures and holidays--');
	printjson(db.places.replaceOne({"placeId":  item.placeId}, item));	
} else {
	//Problem
	print('--Unable to create punctual closures and holidays for specified clinic--');
}









