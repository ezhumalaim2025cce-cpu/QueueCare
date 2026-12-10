
import express from "express";
import Appointment from "../models/Appointment.js";

const router = express.Router();

// GET: Fetch all appointments from MongoDB
router.get("/", async (req, res) => {
  try {
    const appointments = await Appointment.find().sort({
      createdAt: -1,
    });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch appointments",
    });
  }
});

// POST: Save a new appointment in MongoDB
router.post("/", async (req, res) => {
  try {
    const {
      patient,
      age,
      doctor,
      department,
      time,
    } = req.body;

    if (
      !patient?.trim() ||
      !age ||
      !doctor?.trim() ||
      !department?.trim() ||
      !time?.trim()
    ) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const token =
      "Q" + Date.now().toString().slice(-8);

    const appointment = await Appointment.create({
      token,
      patient,
      age,
      doctor,
      department,
      time,
    });

    res.status(201).json(appointment);
  } catch (error) {
    res.status(500).json({
      message: "Failed to create appointment",
    });
  }
});

// PATCH: Update appointment status
router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Waiting",
      "In Consultation",
      "Completed",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid appointment status",
      });
    }

    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found",
      });
    }

    res.json(appointment);
  } catch (error) {
    res.status(500).json({
      message: "Failed to update appointment",
    });
  }
});

// GET: Doctors already registered through appointments
router.get("/doctors", async (req, res) => {
  try {
    const doctors = await Appointment.distinct("doctor");

    res.json(doctors);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch doctors",
    });
  }
});

export default router;
