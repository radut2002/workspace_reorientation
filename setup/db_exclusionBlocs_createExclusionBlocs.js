var exclusionBlocs = [
	{
		"blocId": 1,
		"language": {
			"fr": {
				"name": "Dermatologie",
				"description": "",
				"neededRessources": [
					"Techniques mineures"
				]
			},
			"fr-fr": {
				"name": "Dermatologie",
				"description": "",
				"neededRessources": [
					"Techniques mineures"
				]
			},
			"en": {
				"name": "Skin",
				"description": "",
				"neededRessources": [
					"Minor procedures"
				]
			}
		},
		"__v": 0
	},
	{
		"blocId": 2,
		"language": {
			"fr": {
				"name": "Gynécologie - Obstétrique",
				"description": "",
				"neededRessources": [
					"Tests de dépistage ITSS"
				]
			},
			"fr-fr": {
				"name": "Gynécologie - Obstétrique",
				"description": "",
				"neededRessources": [
					"Tests de dépistage IST"
				]
			},
			"en": {
				"name": "Obstetrics / Gynecology",
				"description": "",
				"neededRessources": [
					"STIs Screening Tests"
				]
			}
		},
		"__v": 0
	},
	{
		"blocId": 3,
		"language": {
			"fr": {
				"name": "Néphrologie - Urologie",
				"description": "",
				"neededRessources": [
					"Bandelette urinaire"
				]
			},
			"fr-fr": {
				"name": "Néphrologie - Urologie",
				"description": "",
				"neededRessources": [
					"Bandelette urinaire"
				]
			},
			"en": {
				"name": "Nephrology - Urology",
				"description": "",
				"neededRessources": [
					"Dipstick"
				]
			}
    },
		"__v": 0
	},
	{
		"blocId": 4,
		"language": {
			"fr": {
				"name": "Ophtalmologie",
				"description": "",
				"neededRessources": [
					"Lampe à fente ou lampe de Wood"
				]
			},
			"fr-fr": {
				"name": "Ophtalmologie",
				"description": "",
				"neededRessources": [
					"Lampe à fente ou lampe de Wood"
				]
			},
			"en": {
				"name": "Ophthalmology",
				"description": "",
				"neededRessources": [
					"Slit lamp or Wood lamp"
				]
			}
		},
		"__v": 0
	},
	{
		"blocId": 5,
		"language": {
			"fr": {
				"name": "Oto-rhino-laryngologie (ORL)",
				"description": "",
				"neededRessources": [
					"Kit épistaxis"
				]
			},
			"fr-fr": {
				"name": "Oto-rhino-laryngologie (ORL)",
				"description": "",
				"neededRessources": [
					"Kit épistaxis"
				]
			},
			"en": {
				"name": "Ear, Nose and Throat",
				"description": "",
				"neededRessources": [
					"Epistaxis kit"
				]
			}
    },
		"__v": 0
	},
	{
		"blocId": 6,
		"language": {
			"fr": {
				"name": "Musculo-squelettique",
				"description": "",
				"neededRessources": [
					"Radiologie (sur place ou avec entente)"
				]
			},
			"fr-fr": {
				"name": "Musculo-squelettique",
				"description": "",
				"neededRessources": [
					"Radiologie (sur place ou avec entente)"
				]
			},
			"en": {
				"name": "Musculoskeletal",
				"description": "",
				"neededRessources": [
					"Radiology (on site or with agreement)"
				]
			}
		},
		"__v": 0
	},
	{
		"blocId": 7,
		"language": {
			"fr": {
				"name": "Psychiatrique",
				"description": "",
				"neededRessources": []
			},
			"fr-fr": {
				"name": "Psychiatrique",
				"description": "",
				"neededRessources": []
			},
			"en": {
				"name": "Psychiatry",
				"description": "",
				"neededRessources": []
			}
		},
		"__v": 0
	},
	{
		"blocId": 8,
		"language": {
			"fr": {
				"name": "Symptômes grippaux",
				"description": "",
				"neededRessources": [
					"Équipement de protection individuel (contexte de symptômes de COVID-19)"
				]
			},
			"fr-fr": {
				"name": "Symptômes grippaux",
				"description": "",
				"neededRessources": [
					"Équipement de protection individuel (contexte de symptômes de COVID-19)"
				]
			},
			"en": {
				"name": "Flu Symptoms",
				"description": "",
				"neededRessources": [
					"Personal protective equipment (context of COVID-19 symptoms)"
				]
			}
		},
		"__v": 0
	}
];

// Small function to Upsert with some output (add if non existing or modify if
// existing (unique value is "name", used as a filter).
var insertElement = function(elem) {
	print('Adding/Updating: ' + elem.language.fr.name);
	printjson(db.exclusion_blocs.replaceOne({ blocId:  elem.blocId }, elem, { upsert: true }));
};

// Inserts
print('--ExclusionBlocs--');
exclusionBlocs.forEach(insertElement);
