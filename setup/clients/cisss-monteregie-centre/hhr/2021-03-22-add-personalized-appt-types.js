/**
 * Script to update all the clinics of the HHR territory to have an appointment type of 'phonePersonalizedInstructions'.
 */

const updates = {
    placeIds: ['75', '77', '81', '82', '89', '100', '101', '102', '103', '104'],
    update: {
        appointmentType: "phonePersonalizedInstructions",
        appointmentTypeInstructions: [{
            appointmentType: "phonePersonalizedInstructions",
            instructions: {
                "fr": "<b>Vous devez vous diriger à votre domicile. La clinique entrera en contact téléphonique</b> avec vous <b>dans les prochaines heures</b>, au numéro de téléphone que vous avez fourni à l’inscription de l’urgence. L’heure prévue du rendez-vous (encadré ci-dessous) est à titre indicatif seulement. Celle-ci pourrait être modifiée selon l'horaire de la clinique. Advenant que la clinique ne vous ait pas contacté, 30 minutes après l'heure prévue de votre rendez-vous, il est primordial de communiquer avec la clinique afin de vérifier votre inscription à l'horaire du médecin.",
		        "en": "<b>You can now return home. The clinic will call you in the next few hours</b> at the number you provided at the Emergency Department. The appointment time (in the box below) is for guidance only. It is subject to change depending on the clinic’s schedule. If the clinic has not called and it is 30 minutes past the scheduled appointment time, it is important that you contact the clinic to confirm that your appointment is on the doctor’s schedule."
            }
        }]
    }
}

print('Updating places...');
printjson(db.places.updateMany(
    {placeId: { $in: updates.placeIds }},
    { $set: updates.update }
));