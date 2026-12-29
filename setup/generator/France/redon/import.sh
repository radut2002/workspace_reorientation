
#!/bin/bash

REORMONGOURI=$1
if [ -z "$REORMONGOURI" ] 
then 
  REORMONGOURI="mongodb://localhost/reorientation-local"
fi

echo "--- Inserting places"
echo "... Inserting institutions (etablissements)"
mongoimport ./institutions.json --jsonArray --collection places --mode upsert --upsertFields placeId --uri $REORMONGOURI
echo "... Inserting hospitals"
mongoimport ./hospitals.json --jsonArray --collection places --mode upsert --upsertFields placeId --uri $REORMONGOURI
echo "... Inserting clinics"
mongoimport ./clinics.json --jsonArray --collection places --mode upsert --upsertFields placeId --uri $REORMONGOURI

echo "..."
echo "--- Inserting sectors"
mongoimport ./sectors.json --jsonArray --collection sectors --mode upsert --upsertFields sectorId --uri $REORMONGOURI

echo "..."
echo "--- Inserting users"
mongoimport ./users.json --jsonArray --collection users --mode upsert --upsertFields email --uri $REORMONGOURI

echo "..."
echo "--- Insertion completed"
