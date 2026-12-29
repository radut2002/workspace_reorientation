// call sample : mongo test db_rdvs_removeDemoData.js

print('--remove rdv demo--');
db.rdvs.remove({"isDemoData": true});