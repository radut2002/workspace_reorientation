//
// Utility script to inject many random places (clinics and hospitals).
//
// Call with `--eval "placeCount=x"` where x is the number of places you want to create.
// Can not be run more than once because place IDs would clash.
// Created places all have a `testData: true` property.

// Data

var starts = [
  [ "Centre", "Centre" ],
  [ "Centre régional", "Centre rég." ],
  [ "Clinique", "Clinique" ],
  [ "Polyclinique", "Polyclinique" ],
  [ "Clinique régionale", "Clinique rég." ],
  [ "Institut", "Inst." ],
  [ "GMF", "GMF" ],
  [ "UMF", "UMF" ],
  [ "GMF-U", "GMF-U" ],
  [ "Station", "Station" ],
  [ "Havre", "Havre" ],
  [ "Groupe", "Grp." ],
  [ "Services cliniques", "Serv. cliniques" ],
  [ "Médi-Centre", "Médi-Centre" ]
];

var middles = [
  "de pédiatrie",
  "du sommeil",
  "de gérontologie",
  "de la famille",
  "de médecine familiale",
  "du progrès",
  "orthopédique",
  "des aïeux",
  "évangéliste",
  "Médicalforce",
  "Lacroix",
  "ProActiv Santé",
  "médicale",
  "centre-ville",
  "Wabakin",
  "Médi-Centre",
  "Méga-Force",
  "Matte et Petit",
  "Procrea",
  "Magna",
  "Lacasse",
  "familiale",
  "familiale privée",
  "Médicina",
  "55",
  "dix-trente",
  "42",
  "Express",
  "libre-service",
  "Médico-Santé",
  "Horizon Santé",
  "Brien",
  "de l'Étoile",
  "Vinn",
  "Via Lab",
  "sans rendez-vous",
  "Medistat",
  "des deux tours",
  "antidouleur",
  "antivieillissement",
  "MEDVUE",
  "Santé Action",
  "de prévention",
  "industrielle",
  "alternative",
  "naturelle",
  "homéophathétique",
  "orl",
  "Zone Santé",
  "Ensemble",
  "Vision",
  "Partage",
  "Soins+",
  "vie au présent",
  "zen",
  "Vein",
  "Penny",
  "Amethyst",
  "bohémienne",
  "artisanale",
  "douteuse",
  "2000"
];

var ends = [
  [ "de la rive nord", "(rive-nord)" ],
  [ "de la rive sud", "(rive-sud)" ],
  [ "de la côte ouest", "(côte ouest)" ],
  [ "de la côte est", "(côte est)" ],
  [ "de l'est", "(est)" ],
  [ "de l'ouest", "(ouest)" ],
  [ "de Montréal", "(Mtl)" ],
  [ "de Québec", "(Qc)" ],
  [ "de Trois-Rivière", "(3-R.)" ],
  [ "de Bellechasse", "(Bellechasse)" ],
  [ "de Mascouche", "(Mascouche)" ],
  [ "des Miles-Îles", "(Miles-Îles)" ],
  [ "d'Ébène", "(Ébène)" ],
  [ "des Chesnes", "(Chesnes)" ],
  [ "des Pins", "(Pins)" ],
  [ "du Mirador", "(Mirador)" ],
  [ "de Saint-Antoine", "(St-Antoine)" ],
  [ "de Portneuf", "(Portneuf)"],
  [ "Saint-Roch", "(St-Roch)" ],
  [ "Saint-Laurent", "(St-Laurent)" ],
  [ "du Quartier", "(Quartier)" ],
  [ "du Cuivre", "(Cuivre)" ],
  [ "du Phare", "(Phare)" ],
  [ "Saint-Ludger", "(St-Ludger)" ],
  [ "de Rimouski", "(Rimouski)" ],
  [ "Frontenac", "(Frontenac)" ],
  [ "de Mont-Joli", "(Mt-Joli)" ],
  [ "de la Neigette", "(Neigette)" ],
  [ "du Carrefour", "(Carrefour)" ],
  [ "des ponts", "(ponts)" ],
  [ "de l'Ancienne-Lorette", "(Anc.-Lorette)" ],
  [ "du Chatel", "(Chatel)" ],
  [ "Notre-Dame", "(N.-D.)"],
  [ "Bécancour", "(Bécancour)" ],
  [ "des Bois-Francs", "(Bois-Francs)" ],
  [ "Saint-Nicéphore", "(St-Nicéphore)" ],
  [ "Nicolet", "(Nicolet)" ],
  [ "Saint-Raphaël", "(St-Raphaël)" ],
  [ "Saint-Bernard", "(St-Bernard)" ],
  [ "de l'Anse", "(Anse)" ],
  [ "Mascouche", "(Mascouche)" ],
  [ "Sainte-Catherine", "(Ste-Catherine)" ],
  [ "du Cap", "(Cap)" ]
];

// Code

function generateNameAndDescription() {

  var si = Math.floor(Math.random() * starts.length);
  var mi = Math.floor(Math.random() * middles.length);
  var ei = Math.floor(Math.random() * ends.length);

  var description, name;

  let choice = Math.random();
  if (choice < .333) {

    description = [ starts[si][0], middles[mi], ends[ei][0] ].join(' ').trim();
    name = [ starts[si][1], middles[mi], ends[ei][1] ].join(' ').trim();

  } else if (choice < .666) {

    description = [ starts[si][0], middles[mi] ].join(' ').trim();
    name = [ starts[si][1], middles[mi] ].join(' ').trim();

  } else {

    description = [ starts[si][0], ends[ei][0] ].join(' ').trim();
    name = [ starts[si][1], ends[ei][1] ].join(' ').trim();

  }

  return {
    description: description,
    name: name
  };
}

// Generate names

print(' ****** Generating ' + placeCount + ' names ******');

var names = [];
for (var i = 0; i < placeCount; i++) {
  var generated;
  do {
    generated = generateNameAndDescription();
  } while(names.find(n => n.description === generated.name));

  names.push(generated);
};

// Display generated names

names.forEach(function (n, i) {
  print((i + 1).toString() + ': ' + n.description);
});

// Insert them in the database

names.forEach(function(n, i) {
  printjson(
    db.places.insert({
      placeId: (999999999 - i).toString(),
      name: n.name,
      description: n.description,
      registrable: true,
      active: true,
      placeType: Math.random() < .333 ? 'hospital' : 'clinic',
      testData: true
    })
  );

});
