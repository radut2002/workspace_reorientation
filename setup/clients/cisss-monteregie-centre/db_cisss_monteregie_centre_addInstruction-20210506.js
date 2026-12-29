
let instructionFr = "<b>Vous devez vous présenter à la clinique 5 minutes avant l’heure prévue du rendez-vous (voir l’encadré ci-dessous)</b>. Selon l’achalandage à la clinique, <u><b>il est possible qu’il y ait certains retards.</b></u>  Si vous ne pouvez pas vous présenter au rendez-vous, communiquez le plus tôt possible avec la clinique pour l'annuler afin qu’il puisse être attribué à une autre personne.";
let instructionEn = "<b>You must arrive at the clinic 5 minutes before your scheduled appointment time (see below)</b>. Depending on the number of patients at the clinics, <u><b>certain delays can occur</b></u>. If you cannot be present at your appointment, please inform the clinic as soon as possible so that your appointment can be given to someone else.";

//clinics
const clinics = [
	{
		"placeIds": ["78", "79", "80", "88", "150", "151"],
		"updates": {
			"appointmentType":"regularPersonalizedInstructions",
			"appointmentTypeInstructions": [
				{
					"appointmentType": "regularPersonalizedInstructions",
					"instructions":{
						"fr": instructionFr,
						"en": instructionEn
					}
				}
			]
		}
	},
];

print('--Clinics--');
// Operations, update clinics
clinics.forEach(function (clinic) {
	print('Updating Clinics "' + clinic.placeIds + '"');
	printjson(
		db.places.updateMany(
			{ placeId: { $in: clinic.placeIds } },
			{ $set: clinic.updates }
		)
	);
});
