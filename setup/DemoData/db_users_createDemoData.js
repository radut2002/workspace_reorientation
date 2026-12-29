// call sample : mongo test db_users_createDemoData.js
var users = [
    {
        "email": "gestetab@logibec.com",
        "nom": "Giroux",
        "prenom": "Élise",
        "password": "$2a$10$zhaHKB5gV5zvXzPhi2kSVOttGnG.rXFWE4R3uMWdhx/lfmLSsCqHe",
        "telephone": "(000) 000-0000 #",
        "activated": true,
        "lieuPratique": "12",
        "role": "gestEtablissement",
        "dateRegistered": "Fri Mar 23 2018 10:13:07 GMT-0400",
        "isDemoData": true,
        "__v": 0
    },
    {
        "email": "gesthopital@logibec.com",
        "nom": "Benoît",
        "prenom": "Jeanne",
        "password": "$2a$10$zhaHKB5gV5zvXzPhi2kSVOttGnG.rXFWE4R3uMWdhx/lfmLSsCqHe",
        "telephone": "(000) 000-0000 #",
        "activated": true,
        "lieuPratique": "01",
        "role": "gestInstallation",
        "dateRegistered": "Fri Mar 23 2018 10:13:07 GMT-0400",
        "isDemoData": true,
        "__v": 0
    },
    {
        "email": "inftriage@logibec.com",
        "nom": "Demers",
        "prenom": "Marc",
        "password": "$2a$10$zhaHKB5gV5zvXzPhi2kSVOttGnG.rXFWE4R3uMWdhx/lfmLSsCqHe",
        "telephone": "(000) 000-0000 #",
        "activated": true,
        "lieuPratique": "01",
        "role": "infTriage",
        "dateRegistered": "Fri Mar 23 2018 10:13:07 GMT-0400",
        "isDemoData": true,
        "__v": 0
    },
    {
        "email": "infrecherche@logibec.com",
        "nom": "Roy",
        "prenom": "Charles",
        "password": "$2a$10$zhaHKB5gV5zvXzPhi2kSVOttGnG.rXFWE4R3uMWdhx/lfmLSsCqHe",
        "telephone": "(000) 000-0000 #",
        "activated": true,
        "lieuPratique": "01",
        "role": "infSearch",
        "dateRegistered": "Fri Mar 23 2018 10:13:07 GMT-0400",
        "isDemoData": true,
        "__v": 0
    },
    {
        "email": "gestclinique@logibec.com",
        "nom": "Desjardins",
        "prenom": "Marcel",
        "password": "$2a$10$zhaHKB5gV5zvXzPhi2kSVOttGnG.rXFWE4R3uMWdhx/lfmLSsCqHe",
        "telephone": "(000) 000-0000 #",
        "activated": true,
        "lieuPratique": "03",
        "role": "gestClinic",
        "dateRegistered": "Fri Mar 23 2018 10:13:07 GMT-0400",
        "isDemoData": true,
        "__v": 0
    },
    {
        "email": "agentclinique@logibec.com",
        "nom": "Lemieux",
        "prenom": "Louise",
        "password": "$2a$10$zhaHKB5gV5zvXzPhi2kSVOttGnG.rXFWE4R3uMWdhx/lfmLSsCqHe",
        "telephone": "(000) 000-0000 #",
        "activated": true,
        "lieuPratique": "03",
        "role": "agtClinic",
        "dateRegistered": "Fri Mar 23 2018 10:13:07 GMT-0400",
        "isDemoData": true,
        "__v": 0
    }
];

var insertElement = function(elem) {
    print('Adding/Updating: ' + elem.email);
    printjson(db.users.replaceOne({"email":  elem.email}, elem, { upsert: true }));

};
//Inserts
print('--users for demo--');
users.forEach(insertElement);

