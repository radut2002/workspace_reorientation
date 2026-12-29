// Script to update all production rdvs.
// - adds idPlaceCreator based on rdvs.idPatient

//to check if rdvs was taken by admin
var pattern = new RegExp("00$");

print('Updating appoinments');
db.rdvs.find({}, {'idPatient': 1}).forEach(function (item) {
	//convert 00 rdvs to 12
	var idPlaceCreator = (pattern.test(item.idPatient)) ? "12" : item.idPatient.substr(-2);
	printjson(db.rdvs.updateOne({_id: item._id}, {$set: {'idPlaceCreator': idPlaceCreator }}));
});