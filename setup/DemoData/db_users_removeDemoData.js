// call sample : mongo test db_users_removeDemoData.js

print('--remove users demo--');
db.users.remove({"isDemoData": true});