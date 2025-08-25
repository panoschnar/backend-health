const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// GET /measurements
const getAllMeasurements = async (req, res) => {
  try {
    const measurements = await prisma.measurement.findMany({
      orderBy: { date: "desc" },
      include: {
        patient: true,
      },
    });
    res.status(200).json(measurements);
  } catch (error) {
    res
      .status(500)
      .json({ error: "Failed to fetch measurements", details: error.message });
  }
};

// GET /measurements/:id
const getMeasurementById = async (req, res) => {
  const { id } = req.params;
  try {
    const measurement = await prisma.measurement.findUnique({
      where: { id: Number(id) },
      include: { patient: true },
    });
    if (!measurement) {
      return res.status(404).json({ error: "Measurement not found" });
    }
    res.status(200).json(measurement);
  } catch (error) {
    res
      .status(500)
      .json({ error: "Failed to fetch measurement", details: error.message });
  }
};

// POST /measurements
const createMeasurement = async (req, res) => {
    const { measurements } = req.body;
    const user = req.user;
  
    if (!user || user.role !== "doctor") {
      return res.status(403).json({ error: "Only doctors can add measurements" });
    }
  
    const validTypes = [
      "HEART_RATE",
      "SYS_BLOOD_PRESSURE",
      "DIA_BLOOD_PRESSURE",
      "Z_ACCEL",
    ];
  
    if (!Array.isArray(measurements) || measurements.length === 0) {
      return res.status(400).json({ error: "No measurements provided" });
    }
  
    try {
      const createdMeasurements = [];
  
      for (const m of measurements) {
        const { type, value, date, patientId } = m;
  
        if (!validTypes.includes(type)) {
          return res
            .status(400)
            .json({ error: `Invalid measurement type: ${type}` });
        }
  
        if (!value || isNaN(Number(value))) {
          return res
            .status(400)
            .json({ error: "Measurement value must be a valid number" });
        }
  
        if (!patientId || isNaN(Number(patientId))) {
          return res
            .status(400)
            .json({ error: "Patient ID must be a valid number" });
        }
  
        const measurement = await prisma.measurement.create({
          data: {
            type,
            value: parseFloat(value),
            date: date ? new Date(date) : new Date(),
            patientId: Number(patientId),
          },
        });
  
        createdMeasurements.push(measurement);
      }
  
      return res.status(201).json({ success: true, measurements: createdMeasurements });
    } catch (error) {
      console.error("Error creating measurements:", error);
      return res.status(500).json({
        error: "Failed to create measurements",
        details: error.message,
      });
    }
  };
  

// PUT /measurements/:id
const updateMeasurement = async (req, res) => {
  const { id } = req.params;
  const { type, value, date } = req.body;
  const user = req.user;

  if (!user || user.role !== "doctor") {
    return res
      .status(403)
      .json({ error: "Only doctors can update measurements" });
  }

  try {
    const updated = await prisma.measurement.update({
      where: { id: Number(id) },
      data: {
        ...(type && { type }),
        ...(value && { value: parseFloat(value) }),
        ...(date && { date: new Date(date) }),
      },
    });
    res.status(200).json(updated);
  } catch (error) {
    res
      .status(500)
      .json({ error: "Failed to update measurement", details: error.message });
  }
};

// DELETE /measurements/:id
const deleteMeasurement = async (req, res) => {
  const { id } = req.params;
  const user = req.user;

  if (!user || user.role !== "doctor") {
    return res
      .status(403)
      .json({ error: "Only doctors can delete measurements" });
  }

  try {
    await prisma.measurement.delete({
      where: { id: Number(id) },
    });
    res.status(204).end();
  } catch (error) {
    res
      .status(500)
      .json({ error: "Failed to delete measurement", details: error.message });
  }
};

// GET /measurements/patient/:patientId
const getAllPatientMeasurements = async (req, res) => {
  const { patientId } = req.params;
  try {
    const measurements = await prisma.measurement.findMany({
      where: { patientId: Number(patientId) },
      orderBy: { date: "desc" },
    });

    res.status(200).json(measurements);
  } catch (error) {
    res.status(500).json({
      error: "Failed to fetch patient measurements",
      details: error.message,
    });
  }
};

// GET /measurements/patient/:patientId/by-date?start=YYYY-MM-DD&end=YYYY-MM-DD
const getPatientMeasurementsByDate = async (req, res) => {
  const { patientId } = req.params;
  const { start, end } = req.query;

  if (!start || !end) {
    return res.status(400).json({ error: "Start and end dates are required" });
  }

  try {
    const measurements = await prisma.measurement.findMany({
      where: {
        patientId: Number(patientId),
        date: {
          gte: new Date(start),
          lte: new Date(end),
        },
      },
      orderBy: { date: "desc" },
    });

    res.status(200).json(measurements);
  } catch (error) {
    res.status(500).json({
      error: "Failed to fetch measurements by date",
      details: error.message,
    });
  }
};

module.exports = {
  getAllMeasurements,
  getMeasurementById,
  createMeasurement,
  updateMeasurement,
  deleteMeasurement,
  getAllPatientMeasurements,
  getPatientMeasurementsByDate,
};
