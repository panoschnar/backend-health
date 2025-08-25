const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// GET /patients
const getAllPatients = async (req, res) => {
  try {
    const patients = await prisma.patient.findMany({
      orderBy: { lastname: "asc" },
      include: {
        measurements: {
          orderBy: { date: "desc" },
          take: 10,
        },
      },
    });

    const formattedPatients = patients.map((p) => {
      const latestMeasurements = {
        heart_rate:
          p.measurements.find((m) => m.type === "HEART_RATE")?.value || null,
        sys_blood_pressure:
          p.measurements.find((m) => m.type === "SYS_BLOOD_PRESSURE")?.value ||
          null,
        dia_blood_pressure:
          p.measurements.find((m) => m.type === "DIA_BLOOD_PRESSURE")?.value ||
          null,
        z_accel:
          p.measurements.find((m) => m.type === "Z_ACCEL")?.value || null,
      };

      return {
        ...p,
        ...latestMeasurements,
        measurements: undefined,
      };
    });

    res.json(formattedPatients);
  } catch (error) {
    console.error("Failed to fetch patients:", error);
    res.status(500).json({ error: "Failed to fetch patients" });
  }
};

// GET /patients/:id
const getPatientById = async (req, res) => {
  const { id } = req.params;

  try {
    const patient = await prisma.patient.findUnique({
      where: { id: parseInt(id) },
      include: {
        measurements: {
          orderBy: {
            date: "desc",
          },
        },
        notes: {
          orderBy: {
            createdAt: "desc"
          }
        } 
      },
    });

    if (!patient) {
      return res.status(404).json({ error: "Patient not found" });
    }

    const latestMeasurements = {
      heart_rate:
        patient.measurements.find((m) => m.type === "HEART_RATE")?.value ||
        null,
      sys_blood_pressure:
        patient.measurements.find((m) => m.type === "SYS_BLOOD_PRESSURE")
          ?.value || null,
      dia_blood_pressure:
        patient.measurements.find((m) => m.type === "DIA_BLOOD_PRESSURE")
          ?.value || null,
      z_accel:
        patient.measurements.find((m) => m.type === "Z_ACCEL")?.value || null,
    };

    const formattedPatient = {
      ...patient,
      ...latestMeasurements,
      measurements: undefined, // Remove the raw measurements if not needed
    };

    res.json(formattedPatient);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch patient" });
  }
};

// POST /patients
const createPatient = async (req, res) => {
  try {
    const {
      firstname,
      lastname,
      email,
      address_street,
      address_number,
      address_city,
      address_postalcode,
      phone_number,
      sex,
      birth_date,
      ethnicity,
    } = req.body;

    // Validate required fields (basic check)
    if (
      !firstname ||
      !lastname ||
      !email ||
      !birth_date ||
      !address_street ||
      !address_number ||
      !address_city ||
      !address_postalcode ||
      !phone_number ||
      !sex ||
      !ethnicity
    ) {
      return res.status(400).json({ error: "Missing required patient fields" });
    }

    // Validate and parse birth_date
    const parsedDate = new Date(birth_date);
    if (isNaN(parsedDate.getTime())) {
      return res.status(400).json({ error: "Invalid birth_date format" });
    }

    const patient = await prisma.patient.create({
      data: {
        firstname,
        lastname,
        email,
        address_street,
        address_number,
        address_city,
        address_postalcode,
        phone_number,
        sex,
        birth_date: parsedDate,
        ethnicity,
      },
    });

    res.status(201).json(patient);
  } catch (error) {
    console.error("Error creating patient:", error); // <--- log the real error
    res.status(400).json({
      error: "Failed to create patient",
      details: error.message,
    });
  }
};

// PUT /patients/:id
const updatePatient = async (req, res) => {
  const { id } = req.params;
  try {
    const updated = await prisma.patient.update({
      where: { id: parseInt(id) },
      data: req.body,
    });
    res.json(updated);
  } catch (error) {
    res
      .status(400)
      .json({ error: "Failed to update patient", details: error.message });
  }
};

// DELETE /patients/:id
const deletePatient = async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.patient.delete({
      where: { id: parseInt(id) },
    });
    res.status(204).send();
  } catch (error) {
    res
      .status(400)
      .json({ error: "Failed to delete patient", details: error.message });
  }
};

module.exports = {
  getAllPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient,
};
