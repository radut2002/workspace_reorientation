// call sample : mongo test db_rdvs_removeTestData.js

print('--remove rdv demo--');
db.rdvs.remove({"isTestData": true});