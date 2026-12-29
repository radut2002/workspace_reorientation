const doctors = [
    {
        doctorId: 1,
        name: 'Doctor 01',
        address: '300 Bridge St, Montreal, Quebec H3K 2C3',
        formattedAddress: '300 Bridge St, Montreal, Quebec H3K 2C3',
        phone: '',
        active: true,
        hospitalIds: ['01']
    },
    {
        doctorId: 2,
        name: 'Doctor 02',
        address: '300 Bridge St, Montreal, Quebec H3K 2C3',
        formattedAddress: '300 Bridge St, Montreal, Quebec H3K 2C3',
        phone: '',
        active: true,
        hospitalIds: ['01']
    },
    {
        doctorId: 3,
        name: 'Doctor 03',
        address: '300 Bridge St, Montreal, Quebec H3K 2C3',
        formattedAddress: '300 Bridge St, Montreal, Quebec H3K 2C3',
        phone: '',
        active: true,
        hospitalIds: ['09']
    },
];

const insertElement = function (elem) {
    print('Adding/Updating: ' + elem.name);
    printjson(db.doctors.replaceOne({ "doctorId": elem.doctorId }, elem, { upsert: true }));
};

//Inserts
print('--Doctors--');
doctors.forEach(insertElement);
