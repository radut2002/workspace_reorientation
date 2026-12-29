var complaints = [
	{ "complaintId" : 102, "name" : "Abcès cutané" },
	{ "complaintId" : 101, "name" : "Abrasion de la peau" },
	{ "complaintId" : 101, "name" : "Abrasion ou contusion de la peau" },
	{ "complaintId" : 801, "name" : "Acouphène" },
	{ "complaintId" : 802, "name" : "Allergies saisonnières" },
	{ "complaintId" : 1004, "name" : "Anxiété" },
	{ "complaintId" : 901, "name" : "Asthme" },
	{ "complaintId" : 1201, "name" : "Billet absence ou formulaire" },
	{ "complaintId" : 1201, "name" : "Billet d’absence ou formulaire" },
	{ "complaintId" : 103, "name" : "Brûlure ou engelure" },
	{ "complaintId" : 501, "name" : "Cervicalgie" },
	{ "complaintId" : 1202, "name" : "Changement de pansement" },
	{ "complaintId" : 201, "name" : "Constipation" },
	{ "complaintId" : 301, "name" : "Contraception d'urgence" },
	{ "complaintId" : 301, "name" : "Contraception d’urgence" },
	{ "complaintId" : 301, "name" : "Contraception urgence" },
	{ "complaintId" : 701, "name" : "Corps étranger oculaire" },
	{ "complaintId" : 502, "name" : "Douleur MSK (sans trauma)" },
	{ "complaintId" : 202, "name" : "Douleur abdo chronique" },
	{ "complaintId" : 202, "name" : "Douleur abdominale chronique" },
	{ "complaintId" : 804, "name" : "Douleur dentaire" },
	{ "complaintId" : 502, "name" : "Douleur musculaire ou articulaire" },
	{ "complaintId" : 803, "name" : "Douleur ou bouchon oreille" },
	{ "complaintId" : 203, "name" : "Dysphagie chronique" },
	{ "complaintId" : 302, "name" : "Dépistage ITSS" },
	{ "complaintId" : 806, "name" : "Fracture du nez" },
	{ "complaintId" : 204, "name" : "Gastro-entérite" },
	{ "complaintId" : 601, "name" : "HTA" },
	{ "complaintId" : 807, "name" : "Herpès buccal" },
	{ "complaintId" : 1101, "name" : "Hématurie" },
	{ "complaintId" : 205, "name" : "Hémorroïde ou fissure anale" },
	{ "complaintId" : 602, "name" : "Infection urinaire" },
	{ "complaintId" : 1002, "name" : "Insomnie" },
	{ "complaintId" : 106, "name" : "Lacération mineure" },
	{ "complaintId" : 503, "name" : "Lombalgie" },
	{ "complaintId" : 808, "name" : "Mal de gorge" },
	{ "complaintId" : 107, "name" : "Ongle incarné ou panaris" },
	{ "complaintId" : 1301, "name" : "P5" },
	{ "complaintId" : 108, "name" : "Phlyctène" },
	{ "complaintId" : 109, "name" : "Piqûre insecte" },
	{ "complaintId" : 1203, "name" : "Plainte depuis plus d'un mois, stable" },
	{ "complaintId" : 1203, "name" : "Plainte depuis plus d’un mois, stable" },
	{ "complaintId" : 1203, "name" : "Plainte depuis un mois, stable" },
	{ "complaintId" : 110, "name" : "Poux" },
	{ "complaintId" : 1003, "name" : "Problemes psy chroniques" },
	{ "complaintId" : 1003, "name" : "Problèmes psychiatriques chroniques" },
	{ "complaintId" : 1204, "name" : "Renouvellement médicaments" },
	{ "complaintId" : 809, "name" : "Surdité" },
	{ "complaintId" : 810, "name" : "Symptôme de rhume" },
	{ "complaintId" : 303, "name" : "Symptôme de vaginite ou ITSS" },
	{ "complaintId" : 1001, "name" : "Symptôme dépressif" },
	{ "complaintId" : 303, "name" : "Symptôme gynécologique" },
	{ "complaintId" : 401, "name" : "Syndrome allure grippale" },
	{ "complaintId" : 401, "name" : "Syndrome d'allure grippale" },
	{ "complaintId" : 401, "name" : "Syndrome dallure grippale" },
	{ "complaintId" : 702, "name" : "Sécrétion ou rougeur oculaire" },
	{ "complaintId" : 304, "name" : "Test de grossesse" },
	{ "complaintId" : 902, "name" : "Toux Chronique" },
	{ "complaintId" : 902, "name" : "Toux chronique" },
	{ "complaintId" : 505, "name" : "Trauma crânien" },
	{ "complaintId" : 505, "name" : "Trauma crânien mineur" },
	{ "complaintId" : 504, "name" : "Trauma à un membre" },
	{ "complaintId" : 811, "name" : "Ulcère ou abcès buccal" },
	{ "complaintId" : 111, "name" : "Verrue" },
	{ "complaintId" : 111, "name" : "Verrues" },
	{ "complaintId" : 206, "name" : "Vomissement" },
	{ "complaintId" : 104, "name" : "Écharde" },
	{ "complaintId" : 104, "name" : "Échardes" },
	{ "complaintId" : 805, "name" : "Épistaxis non active" },
	{ "complaintId" : 105, "name" : "Éruption cutanée" }
]

print('Set complaintId in rdvs based on rdvComplaint');
complaints.forEach(function (item) {
	printjson(item);
	printjson(db.rdvs.updateMany(
		{ rdvComplaint: { $eq: item.name } },
		{ $set: { "rdvComplaintId" : item.complaintId } }
	));
});

print('Find rdvs with missing complaintId');
db.rdvs.aggregate([
	{
		$match:  { rdvComplaintId : { $exists: false } }
	},{
		$sort: { rdvComplaint: 1 }
	},
	{
		$project: {
			_id: 0,
			idPatient: 1,
			idClinic: 1,
			rdvComplaint: 1
		}
	}
]).forEach(function (item) {
	printjson(item);
});