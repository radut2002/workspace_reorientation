// call sample : mongo test --eval "var start_date='2018-06-22T14:00:00', number_to_create=8" db_rdvs_createDemoData.js
//utils
load("../utils/moment.js");

//params
var startDate = moment(start_date);
var n = parseInt(number_to_create, 10);

var clinics = ["03", "04"]; //only clinics under HSCM

var items =[];
var idCreator = "inftriage@logibec.com";
var placeCreator = "01";
var status =[
    "taken"
]; //for the moment only taken, we might add other status in the future

var complaints =[
    "Brûlure ou engelure",
    "Hématurie",
    "Fracture du nez",
    "Symptôme de rhume",
    "Corps étranger oculaire",
    "Trauma crânien mineur",
    "Gastro-entérite",
    "Douleur abdo chronique",
    "Lombalgie"
];
var timesweekdays = [
    "0800",
    "0900",
    "1000",
    "1100",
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
    "1500"
];

function findObjectByKey(array, key, value) {
    for (var i = 0; i < array.length; i++) {
        if (array[i][key] === value) {
            return array[i];
        } else if ((array[i][key]).getTime() === value.getTime()){
            return array[i];
        }
    }
    return null;
};

function getTimeTaken(startDate){
    var rdvDate = startDate.clone();
    //randomly add a day
    rdvDate.add( Math.round(Math.random()), 'days');

    //time for week days or weekend
    var dayNumber = rdvDate.weekday();
    var times = (dayNumber !== 0 && dayNumber !== 6 ) ? timesweekdays : timesweekend ;
    //randomly get a time
    var randomTime =  times[Math.floor(Math.random() * times.length)]
    //adjust datetime
    rdvDate.hours(parseInt(randomTime.substring(0,2), 10) ).minutes(parseInt(randomTime.substring(2,4), 10));
    return rdvDate ;
};

for(var j = 0; j < clinics.length; j++){
    for(var i = 0; i < n; i++){
        //Find a rendez-vous time that is not already in items collection
        var count = 0; // maximun of try - case of too much asked rdv for timeslot available in 2 days
        var rdvTime;
        var isTaken;
        do {
            count++;
            rdvTime = getTimeTaken(startDate).toDate();
            isTaken = (findObjectByKey(items, "rdvTime", rdvTime) !== null);
        }
        while (( isTaken || ( !isTaken && rdvTime < startDate.toDate())) && count < 20 );

        //We might have a timeSlot, check if count not 20
        if( count < 20) {
            var item = {
                "idPatient": Math.floor((Math.random() * 999998) + 1) + placeCreator ,
                "idClinic": clinics[j],
                "idCreator": idCreator,
                "idUsersEvents": {"arrived": "", "seen": "", "cancelled": "", "removed": ""},
                "timeTaken": startDate.toDate(),
                "timeEvents": {"arrived": "", "seen": "", "cancelled": "", "removed": ""},
                "rdvTime": rdvTime, //L'heure et la date du rendez-vous pour le patient
                "rdvStatus": status[Math.floor(Math.random() * status.length)],
                "rdvComplaint": complaints[Math.floor(Math.random() * complaints.length)],
                "active": true,
				"deleted": false,
                "ipTaken": "Not available",
                "isDemoData": true,
                "__v": 0
            }
            items.push(item);
        }
    }
}

var insertElement = function(elem) {
    printjson(db.rdvs.insert(elem));
}
//Inserts
print('--Rendez-vous--');
items.forEach(insertElement);






