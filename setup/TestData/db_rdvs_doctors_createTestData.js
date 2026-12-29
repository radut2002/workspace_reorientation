// Mongo script to insert a bunch of test rendez-vous.
//
// Call sample : mongo reorientation-local-eu --eval "number_to_create=4500" db_rdvs_doctors_createTestData.js

// Utils
load("../utils/moment.js");
load("../utils/linq.js");

// Params
var n = parseInt(number_to_create, 10);

// NOTE: You will most likely have to adjust the following collections to match your target environment.

// Installations (hospital)
var installations = ["41"];
// Doctors
var doctors = [
	{
		"doctorId": 1,
		"name": "Dr. Jean Moulin",
		"address": "88 rue Gary-Carter, Montréal",
		"formattedAddress": "88 Rue Gary-Carter, Montréal, QC H2R 2V7, Canada",
		"phone": "(514) 433-1001"
	},
	{
		"doctorId": 2,
		"name": "Dr. Lucie Aubrac",
		"address": "89 rue Gary-Carter, Montréal",
		"formattedAddress": "89 Rue Gary-Carter, Montréal, QC H2R 2V7, Canada",
		"phone": ""
	},
	{
		"doctorId": 3,
		"name": "Dr. Lucien Pélissou",
		"address": "90 rue Gary-Carter, Montréal",
		"formattedAddress": "90 Rue Gary-Carter, Montréal, QC H2R 2V7, Canada",
		"phone": ""
	},
	{
		"doctorId": 4,
		"name": "Dr. Marie-Madeleine Fourcade",
		"address": "91 rue Gary-Carter, Montréal",
		"formattedAddress": "91 Rue Gary-Carter, Montréal, QC H2R 2V7, Canada",
		"phone": ""
	}
]

// Users (creators)
var idCreators = [
	// In the QA environment.
	'donald.vear@logibec.com',
	'd.vear@logibec.com',
	'jean.valjean@logibec.com',
	'donald.vear56@logibec.com'
];

// Based on the number of rendez-vous to create and the number of clinics, calculate a start Date
// (average of 4 rdvs per day per doctors)
var nbrRdvPerDay = 4;
var step = nbrRdvPerDay * doctors.length;
var nbrOfDays = parseInt(Math.ceil(n / step), 10);
var startDate = moment().subtract(Math.round(nbrOfDays - 2) , 'days');

// Status that will be used for created rendez-vous. Some status are repeated to give them more weight,
// meaning they will occur more often.
var status = ['taken'];

var complaints = [
	{ name: "Abrasion ou contusion de la peau", id: 101 },
	{ name: "Abcès cutané", id: 102 },
	{ name: "Brûlure ou engelure", id: 103 },
	{ name: "Écharde", id: 104 },
	{ name: "Éruption cutanée", id: 105 },
	{ name: "Lacération mineure", id: 106 },
	{ name: "Ongle incarné ou panaris", id: 107 },
	{ name: "Phlyctène", id: 108 },
	{ name: "Piqûre insecte", id: 109 },
	{ name: "Poux", id: 110 },
	{ name: "Verrue", id: 111 },
	{ name: "Constipation", id: 201 },
	{ name: "Douleur abdominale chronique", id: 202 },
	{ name: "Dysphagie chronique", id: 203 },
	{ name: "Gastro-entérite", id: 204 },
	{ name: "Hémorroïde ou fissure anale", id: 205 },
	{ name: "Vomissement", id: 206 },
	{ name: "Contraception d'urgence", id: 301 },
	{ name: "Dépistage ITSS", id: 302 },
	{ name: "Test de grossesse", id: 304 },
	{ name: "Symptôme de vaginite ou ITSS", id: 303 },
	{ name: "Syndrome d'allure grippale", id: 401 },
	{ name: "Cervicalgie", id: 501 },
	{ name: "Lombalgie", id: 503 },
	{ name: "Douleur MSK (sans trauma)", id: 502 },
	{ name: "Trauma à un membre", id: 504 },
	{ name: "Trauma crânien mineur", id: 505 },
	{ name: "HTA", id: 601 },
	{ name: "Infection urinaire", id: 602 },
	{ name: "Corps étranger oculaire", id: 701 },
	{ name: "Sécrétion ou rougeur oculaire", id: 702 },
	{ name: "Acouphène", id: 801 },
	{ name: "Allergies saisonnières", id: 802 },
	{ name: "Douleur ou bouchon oreille", id: 803 },
	{ name: "Douleur dentaire", id: 804 },
	{ name: "Épistaxis non active", id: 805 },
	{ name: "Fracture du nez", id: 806 },
	{ name: "Herpès buccal", id: 807 },
	{ name: "Mal de gorge", id: 808 },
	{ name: "Surdité", id: 809 },
	{ name: "Symptôme de rhume", id: 810 },
	{ name: "Asthme", id: 901 },
	{ name: "Toux chronique", id: 902 },
	{ name: "Symptôme dépressif", id: 1001 },
	{ name: "Anxiété", id: 1004 },
	{ name: "Insomnie", id: 1002 },
	{ name: "Problèmes psychiatriques chroniques", id: 1003 },
	{ name: "Hématurie", id: 1101 },
	{ name: "Billet d’absence ou formulaire", id: 1201 },
	{ name: "Renouvellement médicaments", id: 1204 },
	{ name: "Changement de pansement", id: 1202 },
	{ name: "Plainte depuis plus d'un mois, stable", id: 1203 },
	{ name: "P5", id: 1301 }
];

var timesweekdays = [
	"0800",
	"0900",
	"1000",
	"1100",
	"1130",
	"1200",
	"1230",
	"1300",
	"1400",
	"1430",
	"1500",
	"1600",
	"1700",
	"1800",
	"1830",
	"1900"
];

var timesweekend = [
	"0800",
	"0830",
	"0900",
	"0930",
	"1000",
	"1030",
	"1100",
	"1130",
	"1200",
	"1230",
	"1300",
	"1330",
	"1400",
	"1430",
	"1500",
	"1530"
];

var items = [];

function findObjectByKey(array, key, value) {
	for (var i = 0; i < array.length; i++) {
		if (array[i][key] === value) {
			return array[i];
		}
		else if ((array[i][key]).getTime() === value.getTime()) {
			return array[i];
		}
	}
	return null;
};

function getTimeTaken(startDate) {
	var rdvDate = startDate.clone();
	//time for week days or weekend
	var dayNumber = rdvDate.weekday();
	var times = (dayNumber !== 0 && dayNumber !== 6 ) ? timesweekdays : timesweekend;
	//randomly get a time
	var randomTime = times[Math.floor(Math.random() * times.length)]
	//adjust datetime
	rdvDate.hours(parseInt(randomTime.substring(0, 2), 10)).minutes(parseInt(randomTime.substring(2, 4), 10)).seconds(0).milliseconds(0);
	return rdvDate;
};

var suspectedCovidValues = [ true, false ];

for (var i = 0; i < nbrOfDays; i++) {
	var appointmentPerday  = doctors.length * nbrRdvPerDay;
	var rdvsOfTheDay = Enumerable.from([]);
	for (var j = 0; j < appointmentPerday; j++) {
		//Find a rendez-vous time that is not already in rdvsOfTheDay collection (rendez-vous du jour)
		var count = 0; // maximun of try - case of too much asked rdv for timeslot available
		var rdvTime;
		var isTaken;
		var doctor = doctors[Math.floor(Math.random() * doctors.length)];
		do {
			count++;
			rdvTime = getTimeTaken(startDate).toDate();
			isTaken = rdvsOfTheDay.any(function (item) {
				return item.rdvTime === rdvTime && item.doctorId === doctorId;
			});
		}
		while ( isTaken ); //|| ( !isTaken && rdvTime < startDate.toDate() && count < 20)

		// We might have a timeSlot, check if count not 20
		if (count < 20) {
			var randomSuspectedCovid = [Math.floor(i % 3)];
			var randomDoctor = doctors[Math.floor(Math.random() * doctors.length)]
			var randomCreatorId = idCreators[Math.floor(Math.random() * idCreators.length)];
			var randomComplaint = complaints[Math.floor(Math.random() * complaints.length)];
			var item = {
				idPatient: Math.floor((Math.random() * 999998) + 1).toString() + randomDoctor.doctorId,
				idClinic: null,
				idCreator: randomCreatorId,
				idPlaceCreator: installations[0],
				idUsersEvents: { arrived: '', seen: '', cancelled: '', removed: '' },
				timeTaken: startDate.toDate(),
				timeEvents: { arrived: '', seen: '', cancelled: '', removed: '' },
				rdvTime: rdvTime, // L'heure et la date du rendez-vous pour le patient
				hasExternalAppointmentDateTime: true,
				rdvStatus: status[Math.floor(Math.random() * status.length)],
				rdvComplaintId: randomComplaint.id,
				rdvComplaint: randomComplaint.name,
				appointmentType:"others",
				active: true,
				ipTaken: 'Not available',
				deleted: false,
				suspectedCovid: (Math.random()<0.5)?false:true,
				isTestData: true,
				doctor: randomDoctor,
				__v: 0
			}
			items.push(item);
			rdvsOfTheDay.concat(Enumerable.from([item]));
		}
	}
	// Increase date
	startDate.add( 1, 'days' );
}

var insertElement = function (elem) {
	db.rdvs.insert(elem);
	count++;
	print("Insert :" + count + "/"+ total);
}

// Inserts
print('--Rendez-vous--');
var count = 0;
var total = nbrOfDays * step;
print('You have ' + doctors.length + ' doctors with an average of ' + nbrRdvPerDay +' appointments per day so the number of rendez-vous to create is ' + total);
items.forEach(insertElement);
print("You have inserted: " + total + ' appointments');
