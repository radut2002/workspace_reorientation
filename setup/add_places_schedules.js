
load("./utils/moment.js");

var doc = db.places.findOne({ "name": "Clinique Saint-Laurent"});

doc.schedules.push({
	"hours" : {
		"mon": { 
			"open": 720,
			"close": 900
		},
		"tue": { 
			"open": 720,
			"close": 900
		},
		"wed": { 
			"open": 720,
			"close": 900
		},
		"thu": { 
			"open": 720,
			"close": 900
		},
		"fri": { 
			"open": 720,
			"close": 900
		},
		"sat": { 
			"open": 720,
			"close": 900
		},
		"sun": { 
			"open": 720,
			"close": 900
		},
		"holiday": {
			"open": 360,
			"close": 360
		}
	},
	"blockedHours": {
		"mon": [ ],
		"tue": [ ],
		"wed": [ ],
		"thu": [ ],
		"fri": [ ],
		"sat": [ ],
		"sun": [ ],
		"holiday": [ ] 
	},
	"openSlotAgreementAmount": {
		"mon": 1,
		"tue": 1,
		"wed": 1,
		"thu": 1,
		"fri": 1,
		"sat": 1,
		"sun": 1,
		"holiday": 1
	},
	"dateFrom" : moment().set({ years:2019, months:12, days:4, hours:0, minutes:0, seconds:0, milliseconds:0}).toDate(), //new Date('2019-12-03T04:00:00.000+00.00'),
	"dateTo" : new Date(8640000000000000),
	"approvalDate": null,
	"approvedFrom": ''
});

doc.schedules[0].dateTo = moment().set({ years:2019, months:12, days:3, hours:23, minutes:59, seconds:59, milliseconds:999}).toDate(); //new Date('2019-12-03T03:59:59.999+00.00');

db.places.updateOne({ "name" : "Clinique Saint-Laurent" }, { $set : { schedules : doc.schedules }});
