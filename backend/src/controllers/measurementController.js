
import Measurement from "../models/Measurement.js";
import Device from "../models/Device.js";

// Afficher les dernieres mesures
export const getMeasurements = async (req, res) => {
  try {
    const limit = Math.min(
      Math.max(parseInt(req.query.limit) || 20, 1),
      100
    );

    const measurements = await Measurement.find()
      .sort({ receivedAt: -1 })
      .limit(limit);

    res.status(200).json({
      count: measurements.length,
      measurements
    });

  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la récupération des mesures.",
      error: error.message
    });
  }
};

// Afficher l'historique d'un equipement
export const getMeasurementsByDevice = async (req, res) => {
  try {
    const { deviceId } = req.params;

    const device = await Device.findOne({ deviceId });

    if (!device) {
      return res.status(404).json({
        message: "Équipement introuvable."
      });
    }

    const limit = Math.min(
      Math.max(parseInt(req.query.limit) || 50, 1),
      500
    );

    const measurements = await Measurement.find({ deviceId })
      .sort({ receivedAt: -1 })
      .limit(limit);

    res.status(200).json({
      deviceId,
      count: measurements.length,
      measurements
    });

  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la récupération de l'historique.",
      error: error.message
    });
  }
};
