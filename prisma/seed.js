const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Upsert Users
  await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      name: 'Admin User',
      username: 'admin1',
      email: 'admin@admin.com',
      password: '$2b$10$3932hAjRWsXqJgXb1u.QfOu47LdF9Q.3oxOvJmByW0S125dmNohAy',
      role: 'admin',
    },
  });

  await prisma.user.upsert({
    where: { email: 'doctor@example.com' },
    update: {},
    create: {
      name: 'Doctor User',
      username: 'doctor1',
      email: 'doctor@example.com',
      password: '$2b$10$3932hAjRWsXqJgXb1u.QfOu47LdF9Q.3oxOvJmByW0S125dmNohAy',
      role: 'doctor',
    },
  });

  await prisma.user.upsert({
    where: { email: 'nurse@example.com' },
    update: {},
    create: {
      name: 'Nurse User',
      username: 'nurse1',
      email: 'nurse@example.com',
      password: '$2b$10$3932hAjRWsXqJgXb1u.QfOu47LdF9Q.3oxOvJmByW0S125dmNohAy',
      role: 'nurse',
    },
  });

  const doctor = await prisma.user.findUnique({ where: { email: 'doctor@example.com' } });

  // Upsert Patients and Measurements
 const patientsData = [
    {
      firstname: 'Panos',
      lastname: 'Chnarakis',
      email: 'johndoe@example.com',
      sex: 'Male',
      address_street: '123 Main St',
      address_number: '1A',
      address_city: 'Athens',
      address_postalcode: '10558',
      phone_number: '6900000001',
      birth_date: new Date('1980-05-12'),
      ethnicity: 'Caucasian',
    },
    {
      firstname: 'Maria',
      lastname: 'Papadopoulou',
      email: 'maria@example.com',
      sex: 'Female',
      address_street: '25th March Ave',
      address_number: '45',
      address_city: 'Thessaloniki',
      address_postalcode: '54622',
      phone_number: '6900000002',
      birth_date: new Date('1992-11-03'),
      ethnicity: 'Greek',
    },
    {
      firstname: 'Ahmed',
      lastname: 'Hassan',
      email: 'ahmed@example.com',
      sex: 'Male',
      address_street: 'Nile Street',
      address_number: '10',
      address_city: 'Cairo',
      address_postalcode: '11341',
      phone_number: '6900000003',
      birth_date: new Date('1985-02-28'),
      ethnicity: 'Arab',
    },
    {
      firstname: 'Anna',
      lastname: 'Schmidt',
      email: 'anna@example.com',
      sex: 'Female',
      address_street: 'Hauptstrasse',
      address_number: '8B',
      address_city: 'Berlin',
      address_postalcode: '10115',
      phone_number: '6900000004',
      birth_date: new Date('1978-09-20'),
      ethnicity: 'Caucasian',
    },
    {
      firstname: 'Lee',
      lastname: 'Chan',
      email: 'lee@example.com',
      sex: 'Male',
      address_street: 'Central Blvd',
      address_number: '22',
      address_city: 'Shanghai',
      address_postalcode: '200000',
      phone_number: '6900000005',
      birth_date: new Date('1990-07-15'),
      ethnicity: 'Asian',
    },
  ];
  
  // Array.from({ length: 5 }, (_, i) => ({
  //   firstname: `Patient${i + 1}`,
  //   lastname: 'Smith',
  //   email: `patient${i + 1}@example.com`,
  //   sex: i % 2 === 0 ? 'male' : 'female',
  //   address_street: 'Main St',
  //   address_number: '123',
  //   address_city: 'Athens',
  //   address_postalcode: '12345',
  //   phone_number:"6969012345",
  //   birth_date:new Date(1980 + Math.floor(Math.random() * 20), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),,
  //   ethnicity: 'Caucasian',
  // }));

  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString();
  });

  const measurementTypes = ['HEART_RATE', 'SYS_BLOOD_PRESSURE', 'DIA_BLOOD_PRESSURE', 'Z_ACCEL'];

  for (let i = 0; i < patientsData.length; i++) {
    const patient = await prisma.patient.upsert({
      where: { email: patientsData[i].email },
      update: {},
      create: patientsData[i],
    });

    // Measurements for each patient for each of 7 days
    for (const date of dates) {
      for (const type of measurementTypes) {
        const value =
          type === 'HEART_RATE'
            ? Math.floor(Math.random() * 40 + 60)
            : type === 'Z_ACCEL'
            ? Math.random() * 2.0
            : Math.floor(Math.random() * 40 + 80);

        await prisma.measurement.create({
          data: {
            date: new Date(date),
            type,
            value,
            patientId: patient.id,
          },
        });
      }
    }

    // Create a note for each patient by doctor
    await prisma.note.create({
      data: {
        content: `Weekly checkup note for patient ${i + 1}`,
        authorId: doctor?.id || (() => { throw new Error('Doctor not found'); })(),
        patientId: patient.id,
      },
    });
  }
}

main()
  .then(() => {
    console.log('Seeding complete.');
    return prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
