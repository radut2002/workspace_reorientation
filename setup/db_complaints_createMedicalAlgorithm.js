/**
 * Created by veadon01 on 2018-04-25.
 */

var complaints = [
	{
		"complaintId": 101,
		"language": {
			"fr": {
				"name": "Abrasion ou contusion de la peau",
				"longName": "Abrasion ou contusion de la peau",
				"specialMessage": "",
				"CIs": [
					"Secondaire à un trauma majeur",
					"Chute sans cause évidente",
					"Suspicion de maltraitance ou d'agression sexuelle"
				]
			},
			"fr-fr": {
				"name": "Abrasion ou contusion de la peau",
				"longName": "Abrasion ou contusion de la peau",
				"specialMessage": "",
				"CIs": [
					"Secondaire à un trauma majeur",
					"Chute sans cause évidente",
					"Suspicion de maltraitance ou d'agression sexuelle"
				]
			},
			"en": {
				"name": "Skin abrasion or contusion",
				"longName": "Skin abrasion or contusion",
				"specialMessage": "",
				"CIs": [
					"Secondary to a major trauma",
					"Fall without obvious cause",
					"Suspected sexual abuse or assault"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 102,
		"exclusionBlocs": [1],
		"language": {
			"fr": {
				"name": "Abcès cutané",
				"longName": "Abcès cutané",
				"specialMessage": "",
				"CIs": [
					"Fièvre avec atteinte de l’état général",
					"Patient immunosupprimé",
					"Rougeur ou douleur qui progresse rapidement",
					"Localisation péri-rectale ou ischio-rectale, périorbitaire ou menton / cou",
					"Chez la clientèle pédiatrique: si sédation probable"
				]
			},
			"fr-fr": {
				"name": "Abcès cutané",
				"longName": "Abcès cutané",
				"specialMessage": "",
				"CIs": [
					"Fièvre avec atteinte de l’état général",
					"Patient immuno-déprimé",
					"Rougeur ou douleur qui progresse rapidement",
					"Localisation péri-rectale ou périnéale, périorbitaire ou menton / cou",
					"Chez l’enfant: si sédation probable"
				]
			},
			"en": {
				"name": "Cutaneous abscess",
				"longName": "Cutaneous abscess",
				"specialMessage": "",
				"CIs": [
					"Fever with impairment of general condition",
					"Immunosuppressed patient",
					"Rapidly increasing redness or pain",
					"Perirectal or ischiorectal area, periorbital area, or chin / neck",
					"Pediatric patients: if sedation likely to be required"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 103,
		"language": {
			"fr": {
				"name": "Brûlure ou engelure",
				"longName": "Brûlure / engelure mineure",
				"specialMessage": "",
				"CIs": [
					"Atteinte circonférentielle",
					"Plus de 5-10 % de la surface corporelle",
					"Localisation: visage, organes génitaux externes, extrémités (mains et pieds) chez les enfants",
					"Causée par un pistolet-pulvérisateur à haute pression",
					"Blessure par substance chimique",
					"Non superficielle",
					"Suspicion de maltraitance ou d'agression sexuelle"
				],
			},
			"fr-fr": {
				"name": "Brûlure ou engelure",
				"longName": "Brûlure / engelure mineure",
				"specialMessage": "",
				"CIs": [
					"Atteinte circonférentielle",
					"Plus de 5-10 % de la surface corporelle",
					"Localisation: visage, organes génitaux externes, extrémités (mains et pieds) chez les enfants",
					"Causée par un pistolet-pulvérisateur à haute pression",
					"Blessure par substance chimique",
					"Non superficielle",
					"Suspicion de maltraitance ou d'agression sexuelle"
				],
			},
			"en": {
				"name": "Burn / frostbite",
				"longName": "Minor burn / frostbite",
				"specialMessage": "",
				"CIs": [
					"Circumferential burn or frostbite",
					"Over 5-10 % of body surface area",
					"Location: face, external genitalia, extremities (hands and feet) in children",
					"Caused by high-pressure spray gun",
					"Chemical injury",
					"Non-superficial",
					"Suspected sexual abuse or assault"
				],
			}
		},
		"__v": 0
	},
	{
		"complaintId": 104,
		"exclusionBlocs": [1],
		"language": {
			"fr": {
				"name": "Écharde",
				"longName": "Écharde",
				"specialMessage": "",
				"CIs": [
					"Aucune contre-indication"
				]
			},
			"fr-fr": {
				"name": "Écharde",
				"longName": "Écharde",
				"specialMessage": "",
				"CIs": [
					"Aucune contre-indication"
				]
			},
			"en": {
				"name": "Splinter",
				"longName": "Splinter",
				"specialMessage": "",
				"CIs": [
					"No exclusion criteria"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 105,
		"language": {
			"fr": {
				"name": "Éruption cutanée",
				"longName": "Éruption cutanée",
				"specialMessage": "",
				"CIs": [
					"Fièvre avec atteinte de l’état général",
					"Symptômes respiratoires",
					"Atteinte des muqueuses",
					"&OElig;dème du visage",
					"Doute de réaction allergique, avec ATCD de réaction allergique incluant une atteinte respiratoire ",
					"Doute de cellulite (rougeur, &oelig;dème)",
					"Présence de pétéchies ou de purpuras",
					"Éruption généralisée",
					"Avec douleur significative"
				]
			},
			"fr-fr": {
				"name": "Éruption cutanée",
				"longName": "Éruption cutanée",
				"specialMessage": "",
				"CIs": [
					"Fièvre avec atteinte de l’état général",
					"Symptômes respiratoires",
					"Atteinte des muqueuses",
					"&OElig;dème du visage",
					"Doute de réaction allergique, avec ATCD de réaction allergique incluant une atteinte respiratoire",
					"Doute de cellulite (rougeur, &oelig;dème)",
					"Présence de pétéchies ou de purpuras",
					"Éruption généralisée",
					"Avec douleur significative"
				]
			},
			"en": {
				"name": "Rash",
				"longName": "Rash",
				"specialMessage": "",
				"CIs": [
					"Fever with impairment of general condition",
					"Respiratory symptoms",
					"Involvement of mucous membranes",
					"Facial edema",
					"Suspected allergic reaction, with PMH of allergic reaction including respiratory involvement",
					"Suspected cellulitis (redness, edema)",
					"Presence of petechiae or purpura",
					"Generalized rash",
					"With severe pain"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 106,
		"exclusionBlocs": [1],
		"language": {
			"fr": {
				"name": "Lacération mineure",
				"longName": "Lacération mineure",
				"specialMessage": "",
				"CIs": [
					"Atteinte d’une des parties suivantes: langue, palais mou, cou, périnée, organes génitaux externes",
					"Saignement actif nécessitant un pansement compressif",
					"Tentative de suicide",
					"Suspicion de maltraitance ou d’agression sexuelle",
					"ATCD de trouble de la coagulation",
					"Patient sous anticoagulant ou antiplaquettaire",
					"Signe d’infection",
					"Altération des signes neurovasculaires distaux à la plaie",
					"Trauma pénétrant",
					"Chute sans cause évidente",
					"Morsure",
					"Doute de fracture sous-jacente",
					"Incapacité de bouger les articulations à proximité (doute d’atteinte ligamentaire ou tendineuse)",
					"Non mineure",
					"Chez la clientèle pédiatrique: si sédation probable",
					"Si rendez-vous en clinique impossible dans les prochaines 24 heures (incluant les lacérations mineures à la main et au visage)"
				]
			},
			"fr-fr": {
				"name": "Lacération mineure",
				"longName": "Lacération mineure",
				"specialMessage": "",
				"CIs": [
					"Atteinte d’une des parties suivantes: langue, palais mou, cou, main, poignet, périnée, organes génitaux externes",
					"Saignement actif nécessitant un pansement compressif",
					"Tentative de suicide",
					"Suspicion de maltraitance ou d’agression sexuelle",
					"ATCD de trouble de la coagulation",
					"Patient sous anticoagulant ou antiplaquettaire",
					"Signe d’infection",
					"Altération des signes neurovasculaires distaux à la plaie",
					"Trauma pénétrant",
					"Chute sans cause évidente",
					"Morsure",
					"Doute de fracture sous-jacente",
					"Incapacité de bouger les articulations à proximité (doute d’atteinte ligamentaire ou tendineuse)",
					"Non mineure",
					"Chez l’enfant: si sédation probable",
					"Si rendez-vous en clinique impossible dans les prochaines 24 heures (incluant les lacérations mineures à la main et au visage)"
				]
			},
			"en": {
				"name": "Minor laceration",
				"longName": "Minor laceration",
				"specialMessage": "",
				"CIs": [
					"One of the following affected areas: tongue, soft palate, neck, perineum, external genitalia",
					"Active bleeding requiring a pressure dressing",
					"Attempted suicide",
					"Suspicion of sexual abuse or assault",
					"History of coagulation disorder",
					"Taking anticoagulants or antiplatelets",
					"Signs of infection",
					"Alteration in neurovascular status distal to the wound",
					"Penetrating trauma",
					"Fall without obvious cause",
					"Bite",
					"Suspected underlying fracture",
					"Inability to move adjacent joints (suspicion of ligament or tendon injury)",
					"Non-minor",
					"Pediatric patients: if sedation likely to be required",
					"If a clinic appointment is not possible within the next 24 hours (including minor lacerations of hand and face)"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 107,
		"exclusionBlocs": [1],
		"language": {
			"fr": {
				"name": "Ongle incarné ou panaris",
				"longName": "Ongle incarné / panaris (rougeur / douleur ou inflammation au pourtour de l’ongle)",
				"specialMessage": "",
				"CIs": [
					"Aucune contre-indication"
				]
			},
			"fr-fr": {
				"name": "Ongle incarné ou panaris",
				"longName": "Ongle incarné / panaris (rougeur / douleur ou inflammation au pourtour de l’ongle)",
				"specialMessage": "",
				"CIs": [
					"Aucune contre-indication"
				]
			},
			"en": {
				"name": "Ingrown nail or paronychia",
				"longName": "Ingrown nail / paronychia (redness / pain or inflammation in the finger pulp or nail fold)",
				"specialMessage": "",
				"CIs": [
					"No exclusion criteria"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 108,
		"language": {
			"fr": {
				"name": "Phlyctène",
				"longName": "Phlyctène",
				"specialMessage": "",
				"CIs": [
					"Fièvre avec atteinte de l’état général",
					"Symptômes respiratoires",
					"Atteinte des muqueuses",
					"Doute de réaction allergique",
					"Doute de cellulite (rougeur, &oelig;dème)",
					"Présence de pétéchies ou de purpuras",
					"Non localisée",
					"Avec douleur significative"
				]
			},
			"fr-fr": {
				"name": "Ampoule",
				"longName": "Ampoule",
				"specialMessage": "",
				"CIs": [
					"Fièvre avec atteinte de l’état général",
					"Symptômes respiratoires",
					"Atteinte des muqueuses",
					"Doute de réaction allergique",
					"Doute de cellulite (rougeur, &oelig;dème)",
					"Présence de pétéchies ou de purpuras",
					"Non localisée",
					"Avec douleur significative"
				]
			},
			"en": {
				"name": "Blister",
				"longName": "Blister",
				"specialMessage": "",
				"CIs": [
					"Fever with impairment of general condition",
					"Respiratory symptoms",
					"Involvement of mucous membranes",
					"Suspected allergic reaction",
					"Suspected cellulitis (redness, edema)",
					"Presence of petechiae or purpura",
					"Non-localized",
					"With significant pain"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 109,
		"language": {
			"fr": {
				"name": "Piqûre insecte",
				"longName": "Piqûre d’insecte",
				"specialMessage": "",
				"CIs": [
					"Doute de cellulite (rougeur, &oelig;dème)",
					"Doute de réaction allergique, avec ATCD de réaction allergique incluant une atteinte respiratoire",
					"Doute de lymphangite"
				]
			},
			"fr-fr": {
				"name": "Piqûre insecte",
				"longName": "Piqûre d’insecte",
				"specialMessage": "",
				"CIs": [
					"Doute de cellulite (rougeur, &oelig;dème)",
					"Doute de réaction allergique, avec ATCD de réaction allergique incluant une atteinte respiratoire",
					"Doute de lymphangite"
				]
			},
			"en": {
				"name": "Insect bite",
				"longName": "Insect bite",
				"specialMessage": "",
				"CIs": [
					"Suspected cellulitis (redness, edema)",
					"Suspected allergic reaction, with PMH of allergic reaction including respiratory involvement",
					"Suspected lymphangitis"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 110,
		"language": {
			"fr": {
				"name": "Poux",
				"longName": "Poux",
				"specialMessage": "",
				"CIs": [
					"Aucune contre-indication"
				]
			},
			"fr-fr": {
				"name": "Poux",
				"longName": "Poux",
				"specialMessage": "",
				"CIs": [
					"Aucune contre-indication"
				]
			},
			"en": {
				"name": "Lice",
				"longName": "Lice",
				"specialMessage": "",
				"CIs": [
					"No exclusion criteria"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 111,
		"language": {
			"fr": {
				"name": "Verrue",
				"longName": "Verrue",
				"specialMessage": "",
				"CIs": [
					"Aucune contre-indication"
				]
			},
			"fr-fr": {
				"name": "Verrue",
				"longName": "Verrue",
				"specialMessage": "",
				"CIs": [
					"Aucune contre-indication"
				]
			},
			"en": {
				"name": "Wart",
				"longName": "Wart",
				"specialMessage": "",
				"CIs": [
					"No exclusion criteria"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 201,
		"language": {
			"fr": {
				"name": "Constipation",
				"longName": "Constipation",
				"specialMessage": "",
				"CIs": [
					"Fièvre",
					"Avec douleur abdominale significative",
					"Vomissement",
					"Arrêt des gaz",
					"Méléna",
					"Rectorragie",
					"Perte de poids significative",
					"Patient avec ATCD d'occlusion"
				]
			},
			"fr-fr": {
				"name": "Constipation",
				"longName": "Constipation",
				"specialMessage": "",
				"CIs": [
					"Fièvre",
					"Avec douleur abdominale significative",
					"Vomissement",
					"Arrêt des gaz",
					"Méléna",
					"Rectorragie",
					"Perte de poids significative",
					"Patient avec ATCD d'occlusion"
				]
			},
			"en": {
				"name": "Constipation",
				"longName": "Constipation",
				"specialMessage": "",
				"CIs": [
					"Fever",
					"With severe abdominal pain",
					"Vomiting",
					"Inability to pass gas",
					"Melena",
					"Rectal bleeding",
					"Significant weight loss",
					"Patient with history of intestinal obstruction"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 202,
		"language": {
			"fr": {
				"name": "Douleur abdominale chronique",
				"longName": "Douleur abdominale chronique",
				"specialMessage": "",
				"CIs": [
					"Fièvre",
					"Perte de poids",
					"Rectorragie",
					"Méléna",
					"Obésité morbide (IMC \u003e 40 kg/m²); IMC = poids (kg) / taille&sup2; (m&sup2;)",
					"Durée de moins d'un mois",
					"Aggravation récente",
					"Saignements vaginaux",
					"Doute sur une grossesse"
				]
			},
			"fr-fr": {
				"name": "Douleur abdominale chronique",
				"longName": "Douleur abdominale chronique",
				"specialMessage": "",
				"CIs": [
					"Fièvre",
					"Perte de poids",
					"Rectorragie",
					"Méléna",
					"Obésité morbide (IMC \u003e 40 kg/m²); IMC = poids (kg) / taille&sup2; (m&sup2;)",
					"Durée de moins d'un mois",
					"Aggravation récente",
					"Saignements vaginaux",
					"Doute sur une grossesse"
				]
			},
			"en": {
				"name": "Chronic abdominal pain",
				"longName": "Chronic abdominal pain",
				"specialMessage": "",
				"CIs": [
					"Fever",
					"Weight loss",
					"Rectal bleeding",
					"Melena",
					"Morbid obesity (BMI \u003e 40 kg/m²); BMI = weight (kg) / height&sup2; (m&sup2;)",
					"Less than one month duration ",
					"Recent deterioration",
					"Vaginal bleeding",
					"Suspected pregnancy"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 203,
		"language": {
			"fr": {
				"name": "Dysphagie chronique",
				"longName": "Dysphagie chronique",
				"specialMessage": "",
				"CIs": [
					"Dyspnée",
					"Doute de réaction allergique",
					"Méléna",
					"Perte de poids significative",
					"Durée de moins d'un mois",
					"Aggravation récente"
				]
			},
			"fr-fr": {
				"name": "Dysphagie chronique",
				"longName": "Dysphagie chronique",
				"specialMessage": "",
				"CIs": [
					"Dyspnée",
					"Doute de réaction allergique",
					"Méléna",
					"Perte de poids significative",
					"Durée de moins d'un mois",
					"Aggravation récente"
				]
			},
			"en": {
				"name": "Chronic dysphagia",
				"longName": "Chronic dysphagia",
				"specialMessage": "",
				"CIs": [
					"Dyspnea",
					"Suspected allergic reaction",
					"Melena",
					"Significant weight loss",
					"Less than one month duration",
					"Recent deterioration"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 204,
		"exclusionBlocs": [8],
		"language": {
			"fr": {
				"name": "Gastro-entérite (diarrhées)",
				"longName": "Gastro-entérite (diarrhées)",
				"specialMessage": "",
				"CIs": [
					"Patient de 65 ans ou plus",
					"Atteinte de l’état général",
					"Incapacité à s’hydrater par la bouche",
					"Avec douleur abdominale significative",
					"Présence de sang ou de méléna dans les diarrhées",
					"Incontinence fécale",
					"Durée des diarrhées de plus de 7 jours",
					"A déjà consulté un médecin pour les mêmes symptômes (< 7 jours)",
					"Présence de signes de déshydratation modérée à sévère",
					"Patient connu avec malnutrition, diabète ou compromis immunitaire",
					"Patient avec ATCD de MCAS",
					"Doute sur une grossesse"
				]
			},
			"fr-fr": {
				"name": "Diarrhées",
				"longName": "Diarrhées",
				"specialMessage": "",
				"CIs": [
					"Patient de 65 ans ou plus",
					"Atteinte de l’état général",
					"Incapacité à s’hydrater par la bouche",
					"Avec douleur abdominale significative",
					"Présence de sang ou de méléna dans les diarrhées",
					"Incontinence fécale",
					"Durée des diarrhées de plus de 7 jours",
					"A déjà consulté un médecin pour les mêmes symptômes (< 7 jours)",
					"Présence de signes de déshydratation modérée à sévère",
					"Patient connu avec malnutrition, diabète ou immuno-déprimé",
					"Patient avec ATCD de maladie cardio-vasculaire",
					"Doute sur une grossesse"
				]
			},
			"en": {
				"name": "Gastroenteritis (diarrhea)",
				"longName": "Gastroenteritis (diarrhea)",
				"specialMessage": "",
				"CIs": [
					"Patient 65 years of age or older",
					"Impairment of general condition",
					"Inability to self-hydrate by mouth",
					"With severe abdominal pain",
					"Presence of blood or melena in diarrhea",
					"Fecal incontinence",
					"Diarrhea lasting more than seven days",
					"Seen by a physician for the same symptoms (< 7 days)",
					"Signs of moderate to severe dehydration",
					"Patient known to be malnourished, diabetic or immunocompromised",
					"Patient with history of ASHD",
					"Suspected pregnancy"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 205,
		"language": {
			"fr": {
				"name": "Hémorroïde ou fissure anale",
				"longName": "Douleur - démangeaison - doute d’hémorroïde ou de fissure anale",
				"specialMessage": "",
				"CIs": [
					"Fièvre avec atteinte de l’état général",
					"Rectorragie significative",
					"Perte de poids",
					"Doute d’abcès péri-rectal ou ischio-rectal"
				]
			},
			"fr-fr": {
				"name": "Hémorroïde ou fissure anale",
				"longName": "Douleur - démangeaison - doute d’hémorroïde ou de fissure anale",
				"specialMessage": "",
				"CIs": [
					"Fièvre avec atteinte de l’état général",
					"Rectorragie significative",
					"Perte de poids",
					"Doute sur un abcès péri-rectal ou périnéal"
				]
			},
			"en": {
				"name": "Hemorrhoid or anal fissure",
				"longName": "Pain - Itching - Suspected hemorrhoid or anal fissure",
				"specialMessage": "",
				"CIs": [
					"Fever with impairment of general condition",
					"Severe rectal bleeding",
					"Weight loss",
					"Suspected perirectal or ischiorectal abscess"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 206,
		"exclusionBlocs": [8],
		"language": {
			"fr": {
				"name": "Vomissement",
				"longName": "Vomissement",
				"specialMessage": "",
				"CIs": [
					"Patient de 65 ans ou plus",
					"Atteinte de l’état général",
					"Doute d’intoxication (substance ou médicament)",
					"Incapacité à s'hydrater par la bouche",
					"Avec douleur abdominale significative",
					"<b>Glycémie en haut de 15 mmol/L (à prendre pour chaque cas)</b>",
					"Présence de signes de déshydratation modérée à sévère",
					"Hématémèse",
					"Vertige significatif (prolongé et/ou répété)",
					"Doute de réaction allergique",
					"Patient connu avec malnutrition, diabète ou compromis immunitaire",
					"Patient avec ATCD de MCAS",
					"Patient avec ATCD d'occlusion",
					"Doute sur une grossesse"
				]
			},
			"fr-fr": {
				"name": "Vomissement",
				"longName": "Vomissement",
				"specialMessage": "",
				"CIs": [
					"Patient de 65 ans ou plus",
					"Atteinte de l’état général",
					"Doute d’intoxication (substance ou médicament)",
					"Incapacité à s'hydrater par la bouche",
					"Avec douleur abdominale significative",
					"<b>Glycémie supérieure à 15 mmol/L (2,7 g/L) – glycémie capillaire à faire systématiquement</b>",
					"Présence de signes de déshydratation modérée à sévère",
					"Hématémèse",
					"Vertige significatif (prolongé et/ou répété)",
					"Doute de réaction allergique",
					"Patient connu avec malnutrition, diabète ou immuno-déprimé",
					"Patient avec ATCD de maladie cardio-vasculaire",
					"Patient avec ATCD d'occlusion",
					"Doute sur une grossesse"
				]
			},
			"en": {
				"name": "Vomiting",
				"longName": "Vomiting",
				"specialMessage": "",
				"CIs": [
					"Patient 65 years of age or older",
					"Impairment of general condition",
					"Suspected substance abuse (alcohol, drugs or medication)",
					"Inability to self-hydrate by mouth",
					"With severe abdominal pain",
					"<b>Blood glucose level above 15 mmol/L (to be taken for each case)</b>",
					"Signs of moderate to severe dehydration",
					"Hematemesis",
					"Significant vertigo (prolonged and/or recurrent)",
					"Suspected allergic reaction",
					"Patient known to be malnourished, diabetic or immunocompromised",
					"Patient with history of ASHD",
					"Patient with history of intestinal obstruction",
					"Suspected pregnancy"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 301,
		"language": {
			"fr": {
				"name": "Contraception d'urgence",
				"longName": "Demande pour contraception d'urgence",
				"specialMessage": "Suggérer visite en pharmacie le plus rapidement possible, la «pilule du lendemain» est offerte sans ordonnance.",
				"CIs": [
					"Agression sexuelle",
					"Possible traitement prophylactique à donner (exposition VIH, hépatite)"
				]
			},
			"en": {
				"name": "Emergency contraception",
				"longName": "Request for emergency contraception",
				"specialMessage": "Recommend going to a pharmacy as soon as possible; the \"morning-after pill\" is available without a prescription.",
				"CIs": [
					"Sexual assault",
					"Possible prophylactic treatment to be given (exposure to HIV, hepatitis)"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 302,
		"exclusionBlocs": [2],
		"language": {
			"fr": {
				"name": "Dépistage ITSS",
				"longName": "Dépistage ITSS",
				"specialMessage": "",
				"CIs": [
					"Agression sexuelle",
					"Accident d’exposition au sang",
					"Possible traitement prophylactique à donner (exposition VIH, hépatite)"
				]
			},
			"fr-fr": {
				"name": "Dépistage IST",
				"longName": "Dépistage infection sexuellement transmissible",
				"specialMessage": "",
				"CIs": [
					"Agression sexuelle",
					"Accident d’exposition au sang",
					"Possible traitement prophylactique à donner (exposition VIH, hépatite)"
				]
			},
			"en": {
				"name": "STIs screening",
				"longName": "STIs screening",
				"specialMessage": "",
				"CIs": [
					"Sexual assault",
					"Accidental exposure to blood",
					"Possible prophylactic treatment to be given (exposure to HIV, hepatitis)"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 303,
		"exclusionBlocs": [2],
		"language": {
			"fr": {
				"name": "Symptôme de vaginite ou ITSS",
				"longName": "Symptôme de vaginite, balanite, ITSS (écoulement vaginal ou urétral, mauvaise odeur, prurit, rougeur ou sécrétion au niveau du gland ou du prépuce)",
				"specialMessage": "",
				"CIs": [
					"Agression sexuelle",
					"Douleur abdominale / pelvienne",
					"Doute sur une grossesse",
					"Chirurgie ou curetage récent",
					"Saignements vaginaux"
				]
			},
			"fr-fr": {
				"name": "Symptôme de vaginite ou IST",
				"longName": "Symptôme de vaginite, balanite, Infection sexuellement transmissible (écoulement vaginal ou urétral, mauvaise odeur, prurit, rougeur ou sécrétion au niveau du gland ou du prépuce)",
				"specialMessage": "",
				"CIs": [
					"Agression sexuelle",
					"Douleur abdominale / pelvienne",
					"Doute sur une grossesse",
					"Chirurgie ou curetage récent",
					"Saignements vaginaux"
				]
			},
			"en": {
				"name": "Symptoms of vaginitis or STIs",
				"longName": "Symptoms of vaginitis, balanitis, STIs (vaginal or urethral discharge, unpleasant odour, pruritus, redness, or discharge from the glans or foreskin)",
				"specialMessage": "",
				"CIs": [
					"Sexual assault",
					"Abdominal / pelvic pain",
					"Suspected pregnancy",
					"Surgery or recent curettage",
					"Vaginal bleeding"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 304,
		"language": {
			"fr": {
				"name": "Test de grossesse",
				"longName": "Demande de test de grossesse",
				"specialMessage": "",
				"CIs": [
					"Douleur abdominale / pelvienne / lombaire",
					"Saignements vaginaux"
				]
			},
			"fr-fr": {
				"name": "Test de grossesse",
				"longName": "Demande de test de grossesse",
				"specialMessage": "",
				"CIs": [
					"Douleur abdominale / pelvienne / lombaire",
					"Saignements vaginaux"
				]
			},
			"en": {
				"name": "Pregnancy test",
				"longName": "Pregnancy test request",
				"specialMessage": "",
				"CIs": [
					"Abdominal / pelvic / low back pain (lumbar spine)",
					"Vaginal bleeding"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 401,
		"exclusionBlocs": [8],
		"language": {
			"fr": {
				"name": "Syndrome d'allure grippale",
				"longName": "Syndrome d'allure grippale",
				"specialMessage": "",
				"CIs": [
					"Patient de 65 ans ou plus",
					"Patient connu avec malnutrition, diabète ou compromis immunitaire",
					"Grossesse de 20 semaines et plus",
					"Critère de sévérité tel que SaO2 &lt; 94% et FR &gt; 22/min",
					"Obésité morbide (IMC \u003e 40 kg/m²); IMC = poids (kg) / taille&sup2; (m&sup2;)",
					"Fièvre avec:<ul><li>voyage récent dans un pays à risque de MRSI (autres que la COVID-19) ou d'Ebola, ou</li><li>voyage récent dans un pays à risque où il y a présence de maladie tropicale</li></ul>",
					"Cyanose",
					"Aspect moche. Patient avec somnolence ou confusion",
					"Convulsions",
					"Douleur à la gorge avec irradiation unilatérale vers une oreille",
					"Voix rauque de Novo",
					"Raideur du cou",
					"Incapacité à: <ul><li>Avaler, ou</li><li>Ouvrir complètement la bouche (trismus), ou</li><li>Faire la rotation complète de la tête (torticolis)</li></ul>",
					"Diarrhées ou vomissements importants",
					"Signes de déshydratation modérée à sévère",
					"Dyspnée rapidement progressive",
					"Hémoptysie"
				]
			},
			"fr-fr": {
				"name": "Syndrome d'allure grippale",
				"longName": "Syndrome d'allure grippale",
				"specialMessage": "",
				"CIs": [
					"Patient de 65 ans ou plus",
					"Patient connu avec malnutrition, diabète ou immuno-déprimé",
					"Grossesse de 20 semaines et plus",
					"Critère de sévérité tel que SaO2 &lt; 94% et FR &gt; 22/min",
					"Obésité morbide (IMC \u003e 40 kg/m²); IMC = poids (kg) / taille&sup2; (m&sup2;)",
					"Fièvre avec:<ul><li>voyage récent dans un pays à risque de virus émergents (autres que la COVID-19) ou d'Ebola, ou</li><li>voyage récent dans un pays à risque où il y a présence de maladie tropicale</li></ul>",
					"Cyanose",
					"Aspect apathique. Patient avec somnolence ou confusion",
					"Convulsions",
					"Douleur à la gorge avec irradiation unilatérale vers une oreille",
					"Voix rauque de Novo",
					"Raideur du cou",
					"Incapacité à: <ul><li>Avaler, ou</li><li>Ouvrir complètement la bouche (trismus), ou</li><li>Faire la rotation complète de la tête (torticolis)</li></ul>",
					"Diarrhées ou vomissements importants",
					"Signes de déshydratation modérée à sévère",
					"Dyspnée rapidement progressive",
					"Hémoptysie"
				]
			},
			"en": {
				"name": "Flu-like syndrome",
				"longName": "Flu-like syndrome",
				"specialMessage": "",
				"CIs": [
					"Patient 65 years of age or older",
					"Patient known to be malnourished, diabetic or immunocompromised",
					"Pregnancy 20 weeks and over",
					"Severity criteria such as SaO2 &lt; 94% and RR &gt; 22/min",
					"Morbid obesity (BMI \u003e 40 kg/m²); BMI = weight (kg) / height&sup2; (m&sup2;)",
					"Fever with:<ul><li>recent travel to a country with risk of SARS (other than COVID-19) or Ebola, or</li><li>recent travel to a country with risk of tropical disease</li></ul>",
					"Cyanosis",
					"Ill-appearing. Patient with drowsiness or confusion",
					"Convulsions",
					"Unilateral throat pain radiating to the ear",
					"New-onset hoarseness",
					"Neck stiffness",
					"Inability to :<ul><li>Swallow, or</li><li>Fully open the mouth (trismus), or</li><li>Make full rotation of the head (torticollis)</li></ul>",
					"Severe diarrhea or vomiting ",
					"Signs of moderate to severe dehydration",
					"Rapidly progressive dyspnea",
					"Hemoptysis"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 501,
		"language": {
			"fr": {
				"name": "Cervicalgie",
				"longName": "Cervicalgie",
				"specialMessage": "",
				"CIs": [
					"Trauma ou manipulation cervicale",
					"Altération des signes neurovasculaires des membres supérieurs ou inférieurs",
					"Symptôme neurologique central (trouble moteur ou sensitif d’un membre, suspicion d’AVC)",
					"Céphalée significative",
					"Incontinence urinaire ou fécale",
					"Fièvre",
					"Perte de poids significative",
					"Dysphagie ou odynophagie",
					"Douleur thoracique antérieure ou postérieure",
					"Suspicion de maltraitance"
				]
			},
			"fr-fr": {
				"name": "Cervicalgie",
				"longName": "Cervicalgie",
				"specialMessage": "",
				"CIs": [
					"Trauma ou manipulation cervicale",
					"Altération des signes neurovasculaires des membres supérieurs ou inférieurs",
					"Trouble moteur ou sensitif d’un membre, suspicion d’AVC",
					"Céphalée significative",
					"Incontinence urinaire ou fécale",
					"Fièvre",
					"Perte de poids significative",
					"Dysphagie ou odynophagie",
					"Douleur thoracique antérieure ou postérieure",
					"Suspicion de maltraitance"
				]
			},
			"en": {
				"name": "Cervicalgia",
				"longName": "Cervicalgia",
				"specialMessage": "",
				"CIs": [
					"Cervical trauma or manipulation ",
					"Alteration in distal neurovascular status of upper or lower extremities",
					"Central neurological symptoms (sensory or motor impairment of a limb, suspected stroke)",
					"Significant headache",
					"Urinary or fecal incontinence",
					"Fever",
					"Significant weight loss",
					"Dysphagia or odynophagia",
					"Anterior or posterior chest pain",
					"Suspected abuse"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 502,
		"language": {
			"fr": {
				"name": "Douleur MSK extrémité (\u2205 trauma)",
				"longName": "Douleur musculaire ou articulaire d'une extrémité (sans trauma)",
				"specialMessage": "",
				"CIs": [
					"Trauma ou faux mouvement",
					"Douleur à un membre accompagnée de froideur ou de pâleur ou de paresthésie ou d’une absence de pouls périphérique",
					"Déformation évidente nouvelle de l’articulation ou de l’os touché",
					"Fracture ouverte",
					"Traumatisme pénétrant",
					"Doute de thrombophlébite (&oelig;dème et / ou douleur d’un membre inférieur)",
					"Doute de cellulite (rougeur, &oelig;dème)",
					"Fièvre",
					"Douleur thoracique antérieure ou postérieure",
					"Douleur abdominale / pelvienne / lombaire",
					"Douleur cervicale",
					"Douleur à l'épaule et patient de 55 ans ou plus",
					"Douleur à l’épaule avec douleur abdominale associée",
					"Suspicion de maltraitance"
				]
			},
			"fr-fr": {
				"name": "Douleur MSK extrémité (\u2205 trauma)",
				"longName": "Douleur musculaire ou articulaire d'une extrémité (sans trauma)",
				"specialMessage": "",
				"CIs": [
					"Trauma ou faux mouvement",
					"Douleur à un membre accompagnée de froideur ou de pâleur ou de paresthésie ou d’une absence de pouls périphérique",
					"Déformation évidente nouvelle de l’articulation ou de l’os touché",
					"Fracture ouverte",
					"Traumatisme pénétrant",
					"Doute de thrombophlébite (&oelig;dème et / ou douleur d’un membre inférieur)",
					"Doute de cellulite (rougeur, &oelig;dème)",
					"Fièvre",
					"Douleur thoracique antérieure ou postérieure",
					"Douleur abdominale / pelvienne / lombaire",
					"Douleur cervicale",
					"Douleur à l'épaule et patient de 55 ans ou plus",
					"Douleur à l’épaule avec douleur abdominale associée",
					"Suspicion de maltraitance"
				]
			},
			"en": {
				"name": "MSK pain (\u2205 trauma)",
				"longName": "Musculoskeletal pain (without trauma)",
				"specialMessage": "",
				"CIs": [
					"Trauma or awkward (false) movement",
					"Extremity pain with coldness, pallor, paresthesia or absent peripheral pulse",
					"New, obvious deformity of the affected joint or bone",
					"Open fracture",
					"Penetrating trauma",
					"Suspected thrombophlebitis (edema and / or lower limb pain)",
					"Suspected cellulitis (redness, edema)",
					"Fever",
					"Anterior or posterior chest pain",
					"Abdominal / pelvic / low back pain (lumbar spine)",
					"Neck pain",
					"Shoulder pain and patient 55 years of age or older",
					"Shoulder pain with associated abdominal pain",
					"Suspected abuse"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 503,
		"language": {
			"fr": {
				"name": "Lombalgie",
				"longName": "Lombalgie",
				"specialMessage": "",
				"CIs": [
					"<u>Patient de 55 ans ou plus</u>",
					"Trauma significatif",
					"Altération des signes neurovasculaires des membres inférieurs",
					"Incontinence urinaire ou fécale",
					"Fièvre",
					"Douleur abdominale associée",
					"Douleur thoracique associée (antérieure ou postérieure)",
					"Cervicalgie ou dorsalgie",
					"ATCD d'anévrisme de l'aorte abdominale",
					"Patient très grand, très mince et avec hyperlaxité ligamentaire (Marfan)",
					"ATCD de MCAS ou de diabète",
					"Perte de poids significative",
					"Utilisateur de drogue par intraveineuse",
					"Patient avec néoplasie active",
					"Grossesse",
					"Suspicion de maltraitance"
				]
			},
			"fr-fr": {
				"name": "Lombalgie",
				"longName": "Lombalgie",
				"specialMessage": "",
				"CIs": [
					"<u>Patient de 55 ans ou plus</u>",
					"Trauma significatif",
					"Altération des signes neurovasculaires des membres inférieurs",
					"Incontinence urinaire ou fécale",
					"Fièvre",
					"Douleur abdominale associée",
					"Douleur thoracique associée (antérieure ou postérieure)",
					"Cervicalgie ou dorsalgie",
					"ATCD d'anévrisme de l'aorte abdominale",
					"Patient très grand, très mince et avec hyperlaxité ligamentaire (Marfan)",
					"ATCD de maladie cardio-vasculaire ou de diabète",
					"Perte de poids significative",
					"Utilisateur de drogue par intraveineuse",
					"Patient avec néoplasie active",
					"Grossesse",
					"Suspicion de maltraitance"
				]
			},
			"en": {
				"name": "Low back pain (lumbar spine)",
				"longName": "Low back pain (lumbar spine)",
				"specialMessage": "",
				"CIs": [
					"<u>Patient 55 years of age or older</u>",
					"Major trauma",
					"Alteration in distal neurovascular status of lower extremities",
					"Urinary or fecal incontinence",
					"Fever",
					"Associated abdominal pain",
					"Associated anterior or posterior chest pain",
					"Cervicalgia or dorsalgia",
					"History of abdominal aortic aneurysm",
					"Very tall, thin patient with ligamentous laxity (Marfan)",
					"History of ASHD or diabetes",
					"Significant weight loss",
					"Intravenous drug user",
					"Patient with active neoplasia",
					"Pregnancy",
					"Suspected abuse"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 504,
		"exclusionBlocs": [6],
		"language": {
			"fr": {
				"name": "Trauma à un membre",
				"longName": "Trauma à un membre",
				"specialMessage": "",
				"CIs": [
					"Polytrauma ou trauma à haute vélocité",
					"Chute sans cause évidente",
					"Douleur à un membre accompagnée de froideur, pâleur, paresthésie ou une absence de pouls périphérique",
					"Déformation évidente nouvelle de l’articulation ou de l’os touché",
					"Fracture ouverte",
					"Traumatisme pénétrant",
					"Doute de fracture de la hanche",
					"Doute de luxation de l’épaule",
					"Autre articulation que: pied, cheville, genou, poignet, coude, main, épaule ou clavicule",
					"Suspicion de maltraitance"
				]
			},
			"fr-fr": {
				"name": "Trauma à un membre",
				"longName": "Trauma à un membre",
				"specialMessage": "",
				"CIs": [
					"Polytrauma ou trauma à haute vélocité",
					"Chute sans cause évidente",
					"Douleur à un membre accompagnée de froideur, pâleur, paresthésie ou une absence de pouls périphérique",
					"Déformation évidente nouvelle de l’articulation ou de l’os touché",
					"Fracture ouverte",
					"Traumatisme pénétrant",
					"Doute de fracture de la hanche",
					"Doute de luxation de l’épaule",
					"Autre articulation que: pied, cheville, genou, poignet, coude, main, épaule ou clavicule",
					"Suspicion de maltraitance"
				]
			},
			"en": {
				"name": "Extremity trauma",
				"longName": "Extremity trauma",
				"specialMessage": "",
				"CIs": [
					"High-velocity trauma or polytrauma",
					"Fall without obvious cause",
					"Extremity pain with coldness, pallor, paresthesia or absent peripheral pulse",
					"New, obvious deformity of the affected joint or bone",
					"Open fracture",
					"Penetrating trauma",
					"Suspected hip fracture",
					"Suspected shoulder dislocation",
					"Other joint except: foot, ankle, knee, wrist, elbow, hand, shoulder or clavicle",
					"Suspected abuse"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 505,
		"language": {
			"fr": {
				"name": "Trauma crânien mineur",
				"longName": "Trauma crânien mineur",
				"specialMessage": "",
				"CIs": [
					"Patient de 65 ans ou plus",
					"Polytrauma ou trauma à haute vélocité",
					"Chute sans cause évidente",
					"Perte de conscience",
					"Vomissement",
					"Amnésie de l’événement",
					"Douleur cervicale",
					"Glasgow \u003c 15",
					"Présence d'ecchymose autour des yeux ou derrière l'oreille",
					"Patient sous anticoagulant ou antiplaquettaire",
					"Suspicion de maltraitance"
				]
			},
			"fr-fr": {
				"name": "Trauma crânien mineur",
				"longName": "Trauma crânien mineur",
				"specialMessage": "",
				"CIs": [
					"Patient de 65 ans ou plus",
					"Polytrauma ou trauma à haute vélocité",
					"Chute sans cause évidente",
					"Perte de conscience",
					"Vomissement",
					"Amnésie de l’événement",
					"Douleur cervicale",
					"Glasgow \u003c 15",
					"Présence d'ecchymose autour des yeux ou derrière l'oreille",
					"Patient sous anticoagulant ou antiagrégant plaquettaire",
					"Suspicion de maltraitance"
				]
			},
			"en": {
				"name": "Minor head trauma",
				"longName": "Minor head trauma",
				"specialMessage": "",
				"CIs": [
					"Patient 65 years of age or older",
					"High-velocity polytrauma or trauma",
					"Fall without obvious cause",
					"Loss of consciousness",
					"Vomiting",
					"Amnesia of the events",
					"Neck pain",
					"Glasgow Coma Scale score \u003c 15",
					"Bruising around the eye or behind the ear",
					"Patient taking anticoagulants or antiplatelets",
					"Suspected abuse"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 601,
		"language": {
			"fr": {
				"name": "HTA",
				"longName": "HTA",
				"specialMessage": "",
				"CIs": [
					"Toute plainte associée à HTA (Douleur thoracique antérieure ou postérieure, céphalée ou autre symptôme neurologique, changement de comportement, dyspnée, palpitation)",
					"Doute d’intoxication (substance ou médicament)",
					"Douleur abdominale / pelvienne / lombaire",
					"TA ≥ 180/110 persistante plus de 20 minutes au repos (à reprendre par infirmière du triage)",
					"Antécédent MCAS",
					"Grossesse"
				]
			},
			"fr-fr": {
				"name": "HTA",
				"longName": "HTA",
				"specialMessage": "",
				"CIs": [
					"Toute plainte associée à HTA (Douleur thoracique antérieure ou postérieure, céphalée ou autre symptôme neurologique, changement de comportement, dyspnée, palpitation)",
					"Doute d’intoxication (substance ou médicament)",
					"Douleur abdominale / pelvienne / lombaire",
					"TA ≥ 180/110 persistante plus de 20 minutes au repos (à reprendre par infirmière du triage)",
					"Antécédent de maladie cardio-vasculaire",
					"Grossesse"
				]
			},
			"en": {
				"name": "HBP",
				"longName": "HBP",
				"specialMessage": "",
				"CIs": [
					"Complaint associated with HBP (anterior or posterior chest pain, headache or other neurological symptoms, change in behavior, dyspnea, palpitations)",
					"Suspected substance abuse (Alcohol, drugs or medication)",
					"Abdominal / pelvic / low back pain (lumbar spine)",
					"Persistent BP ≥ 180/110 for more than 20 minutes at rest (BP to be retaken by triage nurse)",
					"History of ASHD",
					"Pregnancy"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 602,
		"exclusionBlocs": [3],
		"language": {
			"fr": {
				"name": "Infection urinaire",
				"longName": "Symptôme d’infection urinaire",
				"specialMessage": "",
				"CIs": [
					"Enfant de 2 ans ou moins",
					"Aspect moche",
					"Fièvre avec atteinte de l’état général",
					"Vomissement",
					"Douleur loge rénale / lombaire",
					"Douleur abdominale / pelvienne significative",
					"Rétention urinaire",
					"Retrait de sonde récent (ou toute autre intervention urologique)",
					"Patient connu avec malnutrition ou compromis immunitaire",
					"Grossesse"
				]
			},
			"fr-fr": {
				"name": "Infection urinaire",
				"longName": "Symptôme d’infection urinaire",
				"specialMessage": "",
				"CIs": [
					"Enfant de 2 ans ou moins",
					"Aspect apathique",
					"Fièvre avec atteinte de l’état général",
					"Vomissement",
					"Douleur loge rénale / lombaire",
					"Douleur abdominale / pelvienne significative",
					"Rétention urinaire",
					"Retrait de sonde récent (ou toute autre intervention urologique)",
					"Patient connu avec malnutrition ou immuno-déprimé",
					"Grossesse"
				]
			},
			"en": {
				"name": "Urinary tract infection",
				"longName": "Urinary tract infection symptoms",
				"specialMessage": "",
				"CIs": [
					"Patient less than 2 years old",
					"Ill-appearing",
					"Fever with impairment of general condition",
					"Vomiting",
					"Kidney / low back pain (lumbar spine)",
					"Severe abdominal / pelvic pain",
					"Urinary retention",
					"Recent removal of urinary catheter (or any other urological intervention)",
					"Patient known to be malnourished or immunocompromised",
					"Pregnancy"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 701,
		"exclusionBlocs": [4],
		"language": {
			"fr": {
				"name": "Corps étranger oculaire",
				"longName": "Corps étranger oculaire",
				"specialMessage": "",
				"CIs": [
					"Saignement actif au niveau de l’&oelig;il",
					"Changement de la vision",
					"Anisocorie",
					"Pupille déformée",
					"Exposition à des substances chimiques",
					"Plaie pénétrante ou trauma",
					"Brûlure thermique ou chimique de l’&oelig;il",
					"Corps étranger métallique",
					"Chez la clientèle pédiatrique: si sédation probable"
				]
			},
			"fr-fr": {
				"name": "Corps étranger oculaire",
				"longName": "Corps étranger oculaire",
				"specialMessage": "",
				"CIs": [
					"Saignement actif au niveau de l’&oelig;il",
					"Changement de la vision",
					"Anisocorie",
					"Pupille déformée",
					"Exposition à des substances chimiques",
					"Plaie pénétrante ou trauma",
					"Brûlure thermique ou chimique de l’&oelig;il",
					"Corps étranger métallique ou grain de meule",
					"Chez l’enfant: si sédation probable"
				]
			},
			"en": {
				"name": "Foreign body in eye",
				"longName": "Foreign body in eye",
				"specialMessage": "",
				"CIs": [
					"Active bleeding in the eye",
					"Change in vision",
					"Anisocoria",
					"Deformed pupil",
					"Exposure to chemicals",
					"Penetrating wound or trauma",
					"Thermal or chemical burn to the eye",
					"Metallic foreign body",
					"Pediatric patients: if sedation likely to be required"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 702,
		"exclusionBlocs": [4],
		"language": {
			"fr": {
				"name": "Sécrétion ou rougeur oculaire",
				"longName": "Sécrétion (écoulements) ou rougeur oculaire",
				"specialMessage": "",
				"CIs": [
					"Trauma et/ou corps étranger",
					"Changement de la vision",
					"Douleur (peut être réorienté si prurit seulement)"
				]
			},
			"fr-fr": {
				"name": "Sécrétion ou rougeur oculaire",
				"longName": "Sécrétion (écoulements) ou rougeur oculaire",
				"specialMessage": "",
				"CIs": [
					"Trauma et/ou corps étranger",
					"Changement de la vision",
					"Douleur (peut être réorienté si prurit seulement)"
				]
			},
			"en": {
				"name": "Eye discharge or redness",
				"longName": "Eye discharge or redness",
				"specialMessage": "",
				"CIs": [
					"Trauma and/or foreign body",
					"Change in vision",
					"Pain (can be redirected if only pruritus)"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 801,
		"language": {
			"fr": {
				"name": "Acouphène",
				"longName": "Acouphène",
				"specialMessage": "",
				"CIs": [
					"Possibilité d'intoxication volontaire ou involontaire à l'acide acétylsalicylique (AAS)"
				]
			},
			"fr-fr": {
				"name": "Acouphène",
				"longName": "Acouphène",
				"specialMessage": "",
				"CIs": [
					"Possibilité d'intoxication volontaire ou involontaire à l'acide acétylsalicylique (aspirine)"
				]
			},
			"en": {
				"name": "Tinnitus",
				"longName": "Tinnitus",
				"specialMessage": "",
				"CIs": [
					"Possibility of unintentional or intentional acetylsalicylic acid (ASA) poisoning"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 802,
		"language": {
			"fr": {
				"name": "Allergies saisonnières",
				"longName": "Allergies saisonnières avec congestion nasale",
				"specialMessage": "",
				"CIs": [
					"Aucune contre-indication"
				]
			},
			"fr-fr": {
				"name": "Allergies saisonnières",
				"longName": "Allergies saisonnières avec congestion nasale",
				"specialMessage": "",
				"CIs": [
					"Aucune contre-indication"
				]
			},
			"en": {
				"name": "Seasonal allergies",
				"longName": "Seasonal allergies with nasal congestion",
				"specialMessage": "",
				"CIs": [
					"No exclusion criteria"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 803,
		"language": {
			"fr": {
				"name": "Douleur ou bouchon oreille",
				"longName": "Douleur ou bouchon oreille",
				"specialMessage": "",
				"CIs": [
					"Fièvre",
					"Doute de corps étranger",
					"Doute de cellulite (rougeur, &oelig;dème)",
					"Voussure rétro-auriculaire"
				]
			},
			"fr-fr": {
				"name": "Douleur ou bouchon oreille",
				"longName": "Douleur ou bouchon oreille",
				"specialMessage": "",
				"CIs": [
					"Fièvre",
					"Doute de corps étranger",
					"Doute de cellulite (rougeur, &oelig;dème)",
					"Voussure rétro-auriculaire"
				]
			},
			"en": {
				"name": "Earache or cerumen impaction",
				"longName": "Earache or cerumen impaction",
				"specialMessage": "",
				"CIs": [
					"Fever",
					"Suspected foreign body",
					"Suspected cellulitis (redness, edema)",
					"Postauricular swelling"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 804,
		"language": {
			"fr": {
				"name": "Douleur dentaire",
				"longName": "Douleur dentaire",
				"specialMessage": "Suggérer visite chez le dentiste.",
				"CIs": [
					"Dyspnée",
					"Incapacité à ouvrir complètement la bouche (trismus)",
					"Incapacité à avaler",
					"Déjà sous antibiotique",
					"Changement de la voix de novo",
					"Douleur thoracique antérieure ou postérieure"
				]
			},
			"fr-fr": {
				"name": "Douleur dentaire",
				"longName": "Douleur dentaire",
				"specialMessage": "Suggérer visite chez le dentiste.",
				"CIs": [
					"Dyspnée",
					"Incapacité à ouvrir complètement la bouche (trismus)",
					"Incapacité à avaler",
					"Déjà sous antibiotique",
					"Changement de la voix de novo",
					"Douleur thoracique antérieure ou postérieure"
				]
			},
			"en": {
				"name": "Toothache",
				"longName": "Toothache",
				"specialMessage": "Recommend a visit to the dentist",
				"CIs": [
					"Dyspnea",
					"Inability to fully open the mouth (trismus)",
					"Inability to swallow",
					"Already on antibiotics",
					"New-onset change in voice",
					"Anterior or posterior chest pain"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 805,
		"exclusionBlocs": [5],
		"language": {
			"fr": {
				"name": "Épistaxis non active",
				"longName": "Épistaxis non active",
				"specialMessage": "",
				"CIs": [
					"Dyspnée",
					"ATCD de trouble de la coagulation",
					"Patient sous anticoagulant ou antiplaquettaire",
					"Trauma localisé et significatif"
				]
			},
			"fr-fr": {
				"name": "Épistaxis non active",
				"longName": "Épistaxis non active",
				"specialMessage": "",
				"CIs": [
					"Dyspnée",
					"ATCD de trouble de la coagulation",
					"Patient sous anticoagulant ou antiagrégant plaquettaire",
					"Trauma localisé et significatif"
				]
			},
			"en": {
				"name": "Inactive epistaxis",
				"longName": "Inactive epistaxis",
				"specialMessage": "",
				"CIs": [
					"Dyspnea",
					"History of coagulation disorder",
					"Patient taking anticoagulants or antiplatelets",
					"Significant and localized trauma"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 806,
		"language": {
			"fr": {
				"name": "Fracture du nez",
				"longName": "Fracture du nez",
				"specialMessage": "",
				"CIs": [
					"Dyspnée",
					"Épistaxis active",
					"Évidence de trauma facial ou trauma crânien significatif",
					"Chute sans cause évidente",
					"Suspicion de maltraitance"
				]
			},
			"fr-fr": {
				"name": "Fracture du nez",
				"longName": "Fracture du nez",
				"specialMessage": "",
				"CIs": [
					"Dyspnée",
					"Épistaxis active",
					"Évidence de trauma facial ou trauma crânien significatif",
					"Chute sans cause évidente",
					"Suspicion de maltraitance"
				]
			},
			"en": {
				"name": "Fractured nose",
				"longName": "Fractured nose",
				"specialMessage": "",
				"CIs": [
					"Dyspnea",
					"Active epistaxis",
					"Evidence of major facial or head trauma",
					"Fall without obvious cause",
					"Suspected abuse"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 807,
		"language": {
			"fr": {
				"name": "Herpès buccal",
				"longName": "Herpès buccal localisé",
				"specialMessage": "",
				"CIs": [
					"Signe d’infection"
				]
			},
			"fr-fr": {
				"name": "Herpès buccal",
				"longName": "Herpès buccal localisé",
				"specialMessage": "",
				"CIs": [
					"Signe d’infection"
				]
			},
			"en": {
				"name": "Oral herpes",
				"longName": "Localized oral herpes",
				"specialMessage": "",
				"CIs": [
					"Signs of infection"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 808,
		"exclusionBlocs": [8],
		"language": {
			"fr": {
				"name": "Mal de gorge",
				"longName": "Mal de gorge",
				"specialMessage": "",
				"CIs": [
					"Patient de 65 ans ou plus",
					"Patient connu avec malnutrition, diabète ou compromis immunitaire",
					"Grossesse de 20 semaines et plus",
					"Critère de sévérité tel que SaO2 &lt; 94% et FR &gt; 22/min",
					"Obésité morbide (IMC \u003e 40 kg/m²); IMC = poids (kg) / taille&sup2; (m&sup2;)",
					"Fièvre avec:<ul><li>voyage récent dans un pays à risque de MRSI (autres que la COVID-19) ou d'Ebola, ou</li><li>voyage récent dans un pays à risque où il y a présence de maladie tropicale</li></ul>",
					"Cyanose",
					"Aspect moche. Patient avec somnolence ou confusion",
					"Convulsions",
					"Douleur à la gorge avec irradiation unilatérale vers une oreille",
					"Voix rauque de Novo",
					"Raideur du cou",
					"Incapacité à: <ul><li>Avaler, ou</li><li>Ouvrir complètement la bouche (trismus), ou</li><li>Faire la rotation complète de la tête (torticolis)</li></ul>",
					"Diarrhées ou vomissements importants",
					"Signes de déshydratation modérée à sévère",
					"Dyspnée rapidement progressive",
					"Hémoptysie",
					"Doute de réaction allergique"
				]
			},
			"fr-fr": {
				"name": "Mal de gorge",
				"longName": "Mal de gorge",
				"specialMessage": "",
				"CIs": [
					"Patient de 65 ans ou plus",
					"Patient connu avec malnutrition, diabète ou immuno-déprimé",
					"Grossesse de 20 semaines et plus",
					"Critère de sévérité tel que SaO2 &lt; 94% et FR &gt; 22/min",
					"Obésité morbide (IMC \u003e 40 kg/m²); IMC = poids (kg) / taille&sup2; (m&sup2;)",
					"Fièvre avec:<ul><li>voyage récent dans un pays à risque de virus émergents (autres que la COVID-19) ou d'Ebola, ou</li><li>voyage récent dans un pays à risque où il y a présence de maladie tropicale</li></ul>",
					"Cyanose",
					"Aspect apathique. Patient avec somnolence ou confusion",
					"Convulsions",
					"Douleur à la gorge avec irradiation unilatérale vers une oreille",
					"Voix rauque de Novo",
					"Raideur du cou",
					"Incapacité à: <ul><li>Avaler, ou</li><li>Ouvrir complètement la bouche (trismus), ou</li><li>Faire la rotation complète de la tête (torticolis)</li></ul>",
					"Diarrhées ou vomissements importants",
					"Signes de déshydratation modérée à sévère",
					"Dyspnée rapidement progressive",
					"Hémoptysie",
					"Doute de réaction allergique"
				]
			},
			"en": {
				"name": "Sore throat",
				"longName": "Sore throat",
				"specialMessage": "",
				"CIs": [
					"Patient 65 years of age or older",
					"Patient known to be malnourished, diabetic or immunocompromised",
					"Pregnancy 20 weeks and over",
					"Severity criteria such as SaO2 &lt; 94% and RR &gt; 22/min",
					"Morbid obesity (BMI \u003e 40 kg/m²); BMI = weight (kg) / height&sup2; (m&sup2;)",
					"Fever with:<ul><li>recent travel to a country with risk of SARS (other than COVID-19) or Ebola, or</li><li>recent travel to a country with risk of tropical disease</li></ul>",
					"Cyanosis",
					"Ill-appearing. Patient with drowsiness or confusion",
					"Convulsions",
					"Unilateral throat pain radiating to the ear",
					"New-onset hoarseness",
					"Neck stiffness",
					"Inability to :<ul><li>Swallow, or</li><li>Fully open the mouth (trismus), or</li><li>Make full rotation of the head (torticollis)</li></ul>",
					"Severe diarrhea or vomiting ",
					"Signs of moderate to severe dehydration",
					"Rapidly progressive dyspnea",
					"Hemoptysis",
					"Suspected allergic reaction"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 809,
		"language": {
			"fr": {
				"name": "Surdité",
				"longName": "Surdité",
				"specialMessage": "",
				"CIs": [
					"Apparition subite",
					"Suspicion de barotrauma",
					"Trouble de l’équilibre"
				]
			},
			"fr-fr": {
				"name": "Surdité",
				"longName": "Surdité",
				"specialMessage": "",
				"CIs": [
					"Apparition brutale",
					"Suspicion de barotrauma",
					"Trouble de l’équilibre"
				]
			},
			"en": {
				"name": "Deafness",
				"longName": "Deafness",
				"specialMessage": "",
				"CIs": [
					"Sudden onset",
					"Suspected barotrauma",
					"Postural or gait instability"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 810,
		"exclusionBlocs": [8],
		"language": {
			"fr": {
				"name": "Symptôme de rhume",
				"longName": "Symptôme de rhume (congestion nasale, IVRS, rhinite, toux)",
				"specialMessage": "",
				"CIs": [
					"Patient de 65 ans ou plus",
					"Patient connu avec malnutrition, diabète ou compromis immunitaire",
					"Grossesse de 20 semaines et plus",
					"Critère de sévérité tel que SaO2 &lt; 94% et FR &gt; 22/min",
					"Obésité morbide (IMC \u003e 40 kg/m²); IMC = poids (kg) / taille&sup2; (m&sup2;)",
					"Fièvre avec:<ul><li>voyage récent dans un pays à risque de MRSI (autres que la COVID-19) ou d'Ebola, ou</li><li>voyage récent dans un pays à risque où il y a présence de maladie tropicale</li></ul>",
					"Cyanose",
					"Aspect moche. Patient avec somnolence ou confusion",
					"Convulsions",
					"Douleur à la gorge avec irradiation unilatérale vers une oreille",
					"Voix rauque de Novo",
					"Raideur du cou",
					"Incapacité à: <ul><li>Avaler, ou</li><li>Ouvrir complètement la bouche (trismus), ou</li><li>Faire la rotation complète de la tête (torticolis)</li></ul>",
					"Diarrhées ou vomissements importants",
					"Signes de déshydratation modérée à sévère",
					"Dyspnée rapidement progressive",
					"Hémoptysie"
				]
			},
			"fr-fr": {
				"name": "Symptôme de rhume",
				"longName": "Symptôme de rhume (congestion nasale, rhinite, toux)",
				"specialMessage": "",
				"CIs": [
					"Patient de 65 ans ou plus",
					"Patient connu avec malnutrition, diabète ou immuno-déprimé",
					"Grossesse de 20 semaines et plus",
					"Critère de sévérité tel que SaO2 &lt; 94% et FR &gt; 22/min",
					"Obésité morbide (IMC \u003e 40 kg/m²); IMC = poids (kg) / taille&sup2; (m&sup2;)",
					"Fièvre avec:<ul><li>voyage récent dans un pays à risque de virus émergents (autres que la COVID-19) ou d'Ebola, ou</li><li>voyage récent dans un pays à risque où il y a présence de maladie tropicale</li></ul>",
					"Cyanose",
					"Aspect apathique. Patient avec somnolence ou confusion",
					"Convulsions",
					"Douleur à la gorge avec irradiation unilatérale vers une oreille",
					"Voix rauque de Novo",
					"Raideur du cou",
					"Incapacité à: <ul><li>Avaler, ou</li><li>Ouvrir complètement la bouche (trismus), ou</li><li>Faire la rotation complète de la tête (torticolis)</li></ul>",
					"Diarrhées ou vomissements importants",
					"Signes de déshydratation modérée à sévère",
					"Dyspnée rapidement progressive",
					"Hémoptysie"
				]
			},
			"en": {
				"name": "Cold symptoms",
				"longName": "Cold symptoms (nasal congestion, URTI, rhinitis, cough)",
				"specialMessage": "",
				"CIs": [
					"Patient 65 years of age or older",
					"Patient known to be malnourished, diabetic or immunocompromised",
					"Pregnancy 20 weeks and over",
					"Severity criteria such as SaO2 &lt; 94% and RR &gt; 22/min",
					"Morbid obesity (BMI \u003e 40 kg/m²); BMI = weight (kg) / height&sup2; (m&sup2;)",
					"Fever with:<ul><li>recent travel to a country with risk of SARS (other than COVID-19) or Ebola, or</li><li>recent travel to a country with risk of tropical disease</li></ul>",
					"Cyanosis",
					"Ill-appearing. Patient with drowsiness or confusion",
					"Convulsions",
					"Unilateral throat pain radiating to the ear",
					"New-onset hoarseness",
					"Neck stiffness",
					"Inability to :<ul><li>Swallow, or</li><li>Fully open the mouth (trismus), or</li><li>Make full rotation of the head (torticollis)</li></ul>",
					"Severe diarrhea or vomiting ",
					"Signs of moderate to severe dehydration",
					"Rapidly progressive dyspnea",
					"Hemoptysis"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 811,
		"language": {
			"fr": {
				"name": "Ulcère ou abcès buccal",
				"longName": "Ulcère ou abcès buccal",
				"specialMessage": "",
				"CIs": [
					"Rapport sexuel à risque "
				]
			},
			"fr-fr": {
				"name": "Ulcère ou abcès buccal",
				"longName": "Ulcère ou abcès buccal",
				"specialMessage": "",
				"CIs": [
					"Rapport sexuel à risque "
				]
			},
			"en": {
				"name": "Abscess or mouth ulcer",
				"longName": "Abscess or mouth ulcer",
				"specialMessage": "",
				"CIs": [
					"At-risk sexual relations"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 901,
		"language": {
			"fr": {
				"name": "Asthme connu",
				"longName": "Asthme connu",
				"specialMessage": "",
				"CIs": [
					"Fièvre",
					"Apparition ou aggravation rapide des symptômes (crise d’asthme)",
					"Dyspnée chez un patient de 50 ans ou plus",
					"Diagnostic d'asthme non confirmé",
					"Douleur thoracique antérieure ou postérieure"
				]
			},
			"fr-fr": {
				"name": "Asthme connu",
				"longName": "Asthme connu",
				"specialMessage": "",
				"CIs": [
					"Fièvre",
					"Apparition ou aggravation rapide des symptômes (crise d’asthme)",
					"Dyspnée chez un patient de 50 ans ou plus",
					"Diagnostic d'asthme non confirmé",
					"Douleur thoracique antérieure ou postérieure"
				]
			},
			"en": {
				"name": "Known asthma",
				"longName": "Known asthma",
				"specialMessage": "",
				"CIs": [
					"Fever",
					"Rapid onset or worsening of symptoms (asthma attack)",
					"Dyspnea in a patient 50 years of age or older",
					"Unconfirmed diagnosis of asthma",
					"Anterior or posterior chest pain"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 902,
		"language": {
			"fr": {
				"name": "Toux chronique",
				"longName": "Toux chronique",
				"specialMessage": "",
				"CIs": [
					"Durée de moins d'un mois",
					"Aggravation récente",
					"Toute autre plainte sauf reflux gastro-intestinal isolé"
				]
			},
			"fr-fr": {
				"name": "Toux chronique",
				"longName": "Toux chronique",
				"specialMessage": "",
				"CIs": [
					"Durée de moins d'un mois",
					"Aggravation récente",
					"Toute autre plainte sauf reflux gastro-intestinal isolé"
				]
			},
			"en": {
				"name": "Chronic cough",
				"longName": "Chronic cough",
				"specialMessage": "",
				"CIs": [
					"Less than one month duration",
					"Recent deterioration",
					"Any other complaint except isolated gastrointestinal reflux"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 1001,
		"language": {
			"fr": {
				"name": "Symptôme dépressif",
				"longName": "Symptôme dépressif",
				"specialMessage": "Très important de favoriser le lieu où le médecin de famille pratique.",
				"CIs": [
					"Idée suicidaire ou ATCD suicidaire",
					"Présente un danger pour lui-même ou pour autrui",
					"Non accompagné",
					"Agité (modéré à sévère)",
					"Hallucination",
					"Doute d’intoxication (substance ou médicament)",
					"Suspicion de maltraitance ou d’agression sexuelle"
				]
			},
			"fr-fr": {
				"name": "Symptôme dépressif",
				"longName": "Symptôme dépressif",
				"specialMessage": "Très important de favoriser le lieu où le médecin de famille pratique.",
				"CIs": [
					"Idée suicidaire ou ATCD suicidaire",
					"Présente un danger pour lui-même ou pour autrui",
					"Non accompagné",
					"Agité (modéré à sévère)",
					"Hallucination",
					"Doute d’intoxication (substance ou médicament)",
					"Suspicion de maltraitance ou d’agression sexuelle"
				]
			},
			"en": {
				"name": "Depressive symptoms",
				"longName": "Depressive symptoms",
				"specialMessage": "Very important to attempt redirection to family physician’s clinic",
				"CIs": [
					"Suicidal ideation or history of suicide attempts",
					"Presents a danger to self or others",
					"Unaccompanied",
					"Moderate to severe agitation",
					"Hallucinations",
					"Suspected substance abuse (alcohol, drugs or medication)",
					"Suspected abuse or sexual assault"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 1002,
		"language": {
			"fr": {
				"name": "Insomnie",
				"longName": "Insomnie",
				"specialMessage": "Très important de favoriser le lieu où le médecin de famille pratique.",
				"CIs": [
					"Idée suicidaire ou ATCD suicidaire",
					"Présente un danger pour lui-même ou pour autrui",
					"Agité (modéré à sévère)",
					"Hallucination",
					"Doute d’intoxication (substance ou médicament)",
					"Suspicion de maltraitance ou d’agression sexuelle"
				]
			},
			"fr-fr": {
				"name": "Insomnie",
				"longName": "Insomnie",
				"specialMessage": "Très important de favoriser le lieu où le médecin de famille pratique.",
				"CIs": [
					"Idée suicidaire ou ATCD suicidaire",
					"Présente un danger pour lui-même ou pour autrui",
					"Agité (modéré à sévère)",
					"Hallucination",
					"Doute d’intoxication (substance ou médicament)",
					"Suspicion de maltraitance ou d’agression sexuelle"
				]
			},
			"en": {
				"name": "Insomnia",
				"longName": "Insomnia",
				"specialMessage": "Very important to attempt redirection to family physician’s clinic",
				"CIs": [
					"Suicidal ideation or history of suicide attempts",
					"Presents a danger to self or others",
					"Moderate to severe agitation",
					"Hallucinations",
					"Suspected substance abuse (alcohol, drugs or medication)",
					"Suspected abuse or sexual assault"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 1003,
		"language": {
			"fr": {
				"name": "Problèmes psychiatriques chroniques",
				"longName": "Problèmes psychiatriques chroniques",
				"shortName": "Problèmes psy. chroniques",
				"specialMessage": "Très important de favoriser le lieu où le médecin de famille pratique.",
				"CIs": [
					"Idée suicidaire ou ATCD suicidaire",
					"Présente un danger pour lui-même ou pour autrui",
					"Non accompagné",
					"Agité (modéré à sévère)",
					"Hallucination",
					"Aggravation récente",
					"Doute d’intoxication (substance ou médicament)",
					"Suspicion de maltraitance ou d’agression sexuelle"
				]
			},
			"fr-fr": {
				"name": "Problèmes psychiatriques chroniques",
				"longName": "Problèmes psychiatriques chroniques",
				"shortName": "Problèmes psy. chroniques",
				"specialMessage": "Très important de favoriser le lieu où le médecin de famille pratique.",
				"CIs": [
					"Idée suicidaire ou ATCD suicidaire",
					"Présente un danger pour lui-même ou pour autrui",
					"Non accompagné",
					"Agité (modéré à sévère)",
					"Hallucination",
					"Aggravation récente",
					"Doute d’intoxication (substance ou médicament)",
					"Suspicion de maltraitance ou d’agression sexuelle"
				]
			},
			"en": {
				"name": "Chronic psychiatric problems",
				"longName": "Chronic psychiatric problems",
				"specialMessage": "Very important to attempt redirection to family physician’s clinic",
				"CIs": [
					"Suicidal ideation or history of suicide attempts",
					"Presents a danger to self or others",
					"Unaccompanied",
					"Moderate to severe agitation",
					"Hallucinations",
					"Recent deterioration",
					"Suspected substance abuse (alcohol, drugs or medication)",
					"Suspected abuse or sexual assault"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 1004,
		"language": {
			"fr": {
				"name": "Anxiété",
				"longName": "Anxiété",
				"specialMessage": "Très important de favoriser le lieu où le médecin de famille pratique.",
				"CIs": [
					"Idée suicidaire ou ATCD suicidaire",
					"Présente un danger pour lui-même ou pour autrui",
					"Agité (modéré à sévère)",
					"Crise d’hyperventilation active",
					"Douleur thoracique antérieure ou postérieure",
					"Doute d’intoxication (substance ou médicament)",
					"Suspicion de maltraitance ou d’agression sexuelle"
				]
			},
			"fr-fr": {
				"name": "Anxiété",
				"longName": "Anxiété",
				"specialMessage": "Très important de favoriser le lieu où le médecin de famille pratique.",
				"CIs": [
					"Idée suicidaire ou ATCD suicidaire",
					"Présente un danger pour lui-même ou pour autrui",
					"Agité (modéré à sévère)",
					"Crise d’hyperventilation active",
					"Douleur thoracique antérieure ou postérieure",
					"Doute d’intoxication (substance ou médicament)",
					"Suspicion de maltraitance ou d’agression sexuelle"
				]
			},
			"en": {
				"name": "Anxiety",
				"longName": "Anxiety",
				"specialMessage": "Very important to attempt redirection to family physician’s clinic",
				"CIs": [
					"Suicidal ideation or history of suicide attempts",
					"Presents a danger to self or others",
					"Moderate to severe agitation",
					"Active hyperventilation attack",
					"Anterior or posterior chest pain",
					"Suspected substance abuse (alcohol, drugs or medication)",
					"Suspected abuse or sexual assault"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 1101,
		"exclusionBlocs": [3],
		"language": {
			"fr": {
				"name": "Hématurie",
				"longName": "Hématurie",
				"specialMessage": "",
				"CIs": [
					"Fièvre",
					"Hématurie à chaque miction",
					"Rétention",
					"Patient sous anticoagulant",
					"Procédure intrahospitalière récente liée à la plainte",
					"Douleur abdominale / pelvienne / lombaire ",
					"Trauma ou suspicion d’agression sexuelle",
					"Grossesse",
					"Saignements vaginaux"
				]
			},
			"fr-fr": {
				"name": "Hématurie",
				"longName": "Hématurie",
				"specialMessage": "",
				"CIs": [
					"Fièvre",
					"Hématurie à chaque miction",
					"Rétention",
					"Patient sous anticoagulant",
					"Procédure intrahospitalière récente liée à la plainte",
					"Douleur abdominale / pelvienne / lombaire ",
					"Trauma ou suspicion d’agression sexuelle",
					"Grossesse",
					"Saignements vaginaux"
				]
			},
			"en": {
				"name": "Hematuria",
				"longName": "Hematuria",
				"specialMessage": "",
				"CIs": [
					"Fever",
					"Hematuria with each urination",
					"Retention",
					"Patient taking anticoagulants",
					"Recent intra-hospital procedure related to complaint",
					"Abdominal / pelvic / low back pain (lumbar spine)",
					"Trauma or suspected sexual assault",
					"Pregnancy",
					"Vaginal bleeding"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 1201,
		"language": {
			"fr": {
				"name": "Billet d’absence ou formulaire",
				"longName": "Billet d’absence ou formulaire",
				"specialMessage": "Informer le patient que le billet d’absence ou le formulaire sera rempli selon le jugement du médecin et des délais d’attente plus longs peuvent survenir.",
				"CIs": [
					"Suivi actif à l'hôpital pour la pathologie (physique ou psychiatrique) impliquée"
				]
			},
			"fr-fr": {
				"name": "Arrêt travail ou demande certificat",
				"longName": "Arrêt de travail ou demande de certificat",
				"specialMessage": "Si associé à un passage aux urgences, orienter vers le secrétariat pendant les heures ouvrables.",
				"CIs": [
					"Plainte spécifique aigue (se référer aux contre-indications de celle-ci)"
				]
			},
			"en": {
				"name": "Doctor's note for absence or form",
				"longName": "Doctor's note for absence or form",
				"specialMessage": "Inform the patient that the note for absence or form will be completed based on the physician's judgment and the wait time may be long.",
				"CIs": [
					"Active follow-up at hospital for physical or psychiatric disorder involved"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 1202,
		"language": {
			"fr": {
				"name": "Changement de pansement",
				"longName": "Changement de pansement",
				"specialMessage": "",
				"CIs": [
					"Suivi à l'hôpital demandé",
					"Précarité sociale"
				]
			},
			"fr-fr": {
				"name": "Changement de pansement",
				"longName": "Changement de pansement",
				"specialMessage": "",
				"CIs": [
					"Suivi à l'hôpital demandé",
					"Précarité sociale"
				]
			},
			"en": {
				"name": "Dressing change",
				"longName": "Dressing change",
				"specialMessage": "",
				"CIs": [
					"Hospital follow-up requested",
					"Social insecurity"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 1203,
		"language": {
			"fr": {
				"name": "Plainte depuis plus d'un mois, stable",
				"longName": "Plainte qui dure depuis plus d'un mois, stable",
				"shortName": "Plainte depuis + 1 mois, stable",
				"specialMessage": "",
				"CIs": [
					"Toute douleur thoracique antérieure ou postérieure",
					"Exacerbation de douleur abdominale / pelvienne / lombaire",
					"Aggravation récente du symptôme",
					"Dyspnée aiguë ou progressive",
					"Dyspnée chez un patient de 50 ans ou plus",
					"Maintien à domicile dangereux, de novo",
					"Perte de poids significative",
					"Risque de chute aiguë"
				]
			},
			"fr-fr": {
				"name": "Plainte depuis plus d'un mois, stable",
				"longName": "Plainte qui dure depuis plus d'un mois, stable",
				"shortName": "Plainte depuis + 1 mois, stable",
				"specialMessage": "",
				"CIs": [
					"Toute douleur thoracique antérieure ou postérieure",
					"Exacerbation de douleur abdominale / pelvienne / lombaire",
					"Aggravation récente du symptôme",
					"Dyspnée aiguë ou progressive",
					"Dyspnée chez un patient de 50 ans ou plus",
					"Maintien à domicile dangereux, de novo",
					"Perte de poids significative",
					"Risque de chute aiguë"
				]
			},
			"en": {
				"name": "Complaint lasting over a month, stable",
				"longName": "Complaint lasting over a month, stable",
				"shortName": "Complaint lasting + 1 month, stable",
				"specialMessage": "",
				"CIs": [
					"Anterior or posterior chest pain",
					"Exacerbation of abdominal / pelvic / low back pain (lumbar spine)",
					"Recent worsening of symptom",
					"Acute or progressive dyspnea",
					"Dyspnea in a patient 50 years of age or older",
					"New unsafe return home situation",
					"Significant weight loss",
					"Patient at risk of acute fall"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 1204,
		"language": {
			"fr": {
				"name": "Renouvellement médicaments",
				"longName": "Renouvellement de médicaments",
				"specialMessage": "Informer le patient que la prescription sera remplie selon le jugement du médecin.",
				"CIs": [
					"Prescription récente du dit médicament (moins de 3 mois) si celui-ci a été prescrit à votre hôpital",
					"Modification des signes et symptômes ayant mené à la prescription du dit médicament si celui-ci a été prescrit à votre hôpital",
					"Doute d’intoxication au dit médicament"
				]
			},
			"fr-fr": {
				"name": "Renouvellement d’ordonnance",
				"longName": "Renouvellement d’ordonnance",
				"specialMessage": "",
				"CIs": [
					"Apparition de nouveaux symptômes",
					"Modification des signes et symptômes ayant mené à la prescription du dit médicament",
					"Doute d’intoxication au dit médicament"
				]
			},
			"en": {
				"name": "Prescription renewal",
				"longName": "Prescription renewal",
				"specialMessage": "Inform the patient that the prescription will be filled based on the physician's judgment.",
				"CIs": [
					"Recent drug prescription (less than 3 months) if prescribed at your hospital",
					"Change in signs and symptoms that led to drug prescription if prescribed at your hospital",
					"Suspected poisoning to prescribed drug"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 1301,
		"language": {
			"fr": {
				"name": "P5",
				"longName": "Tous les P5",
				"specialMessage": "IMPORTANT: Ne pas utiliser la case 'P5' si la raison de consultation se retrouve sur la page précédente",
				"CIs": [
					"Dyspnée chez un patient de 50 ans ou plus",
					"Morsure",
					"Perte d’autonomie",
					"Maintien à domicile dangereux, de novo",
					"Perte de poids significative",
					"Risque de chute aiguë",
					"Plaie avec risque de consultation avec un spécialiste",
					"Retour à la demande du médecin de l’urgence",
					"Suspicion de maltraitance ou d’agression sexuelle",
					"Douleur thoracique antérieure ou postérieure",
					"Exacerbation de douleur abdominale / pelvienne / lombaire",
					"Douleur ou masse testiculaire",
				]
			},
			"fr-fr": {
				"name": "P5 / Tri5",
				"longName": "Tous les P5 / Tri5",
				"specialMessage": "IMPORTANT: Ne pas utiliser la case 'P5 / Tri5' si la raison de consultation se retrouve sur la page précédente",
				"CIs": [
					"Dyspnée chez un patient de 50 ans ou plus",
					"Morsure",
					"Perte d’autonomie",
					"Maintien à domicile dangereux, de novo",
					"Perte de poids significative",
					"Risque de chute aiguë",
					"Plaie avec risque de consultation avec un spécialiste",
					"Retour à la demande du médecin de l’urgence",
					"Suspicion de maltraitance ou d’agression sexuelle",
					"Douleur thoracique antérieure ou postérieure",
					"Exacerbation de douleur abdominale / pelvienne / lombaire",
					"Douleur ou masse testiculaire",
				]
			},
			"en": {
				"name": "P5",
				"longName": "All P5 patients",
				"specialMessage": "IMPORTANT: do not use box 'P5' if the reason for consultation is found on the previous page",
				"CIs": [
					"Dyspnea in a patient 50 years of age or older",
					"Bite",
					"Loss of autonomy",
					"New unsafe return home situation",
					"Significant weight loss",
					"Patient at risk of acute fall",
					"Wound likely to require consultation with specialist",
					"Return to ED at request of emergency physician",
					"Suspected abuse or sexual assault",
					"Anterior or posterior chest pain",
					"Exacerbation of abdominal / pelvic / low back pain (lumbar spine)",
					"Testicular pain or mass",
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 1302,
		"limitedLicenseType": "trial",
		"language": {
			"fr": {
				"name": "Autre",
				"longName": "Autre processus",
				"specialMessage": "",
				"CIs": [
					"Toute douleur thoracique",
					"Douleur abdominale / pelvienne",
					"Dyspnée chez un patient de 50 ans ou plus",
					"Morsure",
					"Perte d’autonomie",
					"Plaie avec risque de consultation avec un spécialiste",
					"Retour à la demande du médecin de l’urgence",
					"Doute d’abus physique ou sexuel",
					"Douleur ou masse testiculaire"
				]
			},
			"en": {
				"name": "Other",
				"longName": "Other processes",
				"specialMessage": "",
				"CIs": [
					"Anterior or posterior chest pain",
					"Severe abdominal / pelvic pain",
					"Dyspnea in a patient 50 years of age or older",
					"Bite",
					"Loss of autonomy",
					"Wound likely to require consultation with specialist",
					"Return to ED at request of emergency physician",
					"Suspected abuse or sexual assault",
					"Testicular pain or mass"
				]
			}
		},
		"__v": 0
	},
	{
		"complaintId": 402,
		"limitedLicenseType": "pandemic",
		"language": {
			"fr": {
				"name": "Complémentaire à SAG",
				"longName": "Complémentaire à SAG",
				"specialMessage": "",
				"CIs": [
					"Patient de 65 ans ou plus",
					"Patient connu avec malnutrition, diabète ou compromis immunitaire",
					"Grossesse de 20 semaines et plus",
					"Critère de sévérité tel que SaO2 &lt; 94% et FR &gt; 22/min",
					"Obésité morbide (IMC \u003e 40 kg/m²); IMC = poids (kg) / taille&sup2; (m&sup2;)",
					"Fièvre avec:<ul><li>voyage récent dans un pays à risque de MRSI (autres que la COVID-19) ou d'Ebola, ou</li><li>voyage récent dans un pays à risque où il y a présence de maladie tropicale</li></ul>",
					"Cyanose",
					"Aspect moche. Patient avec somnolence ou confusion",
					"Convulsions",
					"Douleur à la gorge avec irradiation unilatérale vers une oreille",
					"Voix rauque de Novo",
					"Raideur du cou",
					"Incapacité à: <ul><li>Avaler, ou</li><li>Ouvrir complètement la bouche (trismus), ou</li><li>Faire la rotation complète de la tête (torticolis)</li></ul>",
					"Diarrhées ou vomissements importants",
					"Signes de déshydratation modérée à sévère",
					"Dyspnée rapidement progressive",
					"Hémoptysie",
					"Doute de réaction allergique"
				]
			},
			"fr-fr": {
				"name": "Complémentaire à SAG",
				"longName": "Complémentaire à SAG",
				"specialMessage": "",
				"CIs": [
					"Patient de 65 ans ou plus",
					"Patient connu avec malnutrition, diabète ou immuno-déprimé",
					"Grossesse de 20 semaines et plus",
					"Critère de sévérité tel que SaO2 &lt; 94% et FR &gt; 22/min",
					"Obésité morbide (IMC \u003e 40 kg/m²); IMC = poids (kg) / taille&sup2; (m&sup2;)",
					"Fièvre avec:<ul><li>voyage récent dans un pays à risque de virus émergents (autres que la COVID-19) ou d'Ebola, ou</li><li>voyage récent dans un pays à risque où il y a présence de maladie tropicale</li></ul>",
					"Cyanose",
					"Aspect apathique. Patient avec somnolence ou confusion",
					"Convulsions",
					"Douleur à la gorge avec irradiation unilatérale vers une oreille",
					"Voix rauque de Novo",
					"Raideur du cou",
					"Incapacité à: <ul><li>Avaler, ou</li><li>Ouvrir complètement la bouche (trismus), ou</li><li>Faire la rotation complète de la tête (torticolis)</li></ul>",
					"Diarrhées ou vomissements importants",
					"Signes de déshydratation modérée à sévère",
					"Dyspnée rapidement progressive",
					"Hémoptysie",
					"Doute de réaction allergique"
				]
			},
			"en": {
				"name": "SAG Complementary",
				"longName": "SAG Complementary",
				"specialMessage": "",
				"CIs": [
					"Patient 65 years of age or older",
					"Patient known to be malnourished, diabetic or immunocompromised",
					"Pregnancy 20 weeks and over",
					"Severity criteria such as SaO2 &lt; 94% and RR &gt; 22/min",
					"Morbid obesity (BMI \u003e 40 kg/m²); BMI = weight (kg) / height&sup2; (m&sup2;)",
					"Fever with:<ul><li>recent travel to a country with risk of SARS (other than COVID-19) or Ebola, or</li><li>recent travel to a country with risk of tropical disease</li></ul>",
					"Cyanosis",
					"Ill-appearing. Patient with drowsiness or confusion",
					"Convulsions",
					"Unilateral throat pain radiating to the ear",
					"New-onset hoarseness",
					"Neck stiffness",
					"Inability to :<ul><li>Swallow, or</li><li>Fully open the mouth (trismus), or</li><li>Make full rotation of the head (torticollis)</li></ul>",
					"Severe diarrhea or vomiting ",
					"Signs of moderate to severe dehydration",
					"Rapidly progressive dyspnea",
					"Hemoptysis",
					"Suspected allergic reaction"
				]
			}
		},
		"__v": 0
	}
];

//Small function to Upsert with some output (add if non existing or modify if existing (unique value is "name", used as a filter)
var insertElement = function(elem) {

	print('Adding/Updating: ' + elem.language.fr.name);
	printjson(db.complaints.replaceOne({"complaintId":  elem.complaintId}, elem, { upsert: true }));

};
//Inserts
print('--Complaints--');
complaints.forEach(insertElement);

