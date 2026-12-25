import Device from "../models/Device.js";

// Ajouter un équipement
export const createDevice = async (req, res) => {
  try {
    const { deviceId, name, type, room } = req.body;

    if (!deviceId || !name || !type || !room) {
      return res.status(400).json({
        message: "Tous les champs sont obligatoires."
      });
    }

    const existingDevice = await Device.findOne({ deviceId });

    if (existingDevice) {
      return res.status(409).json({
        message: "Cet équipement existe déjà."
      });
    }

    const device = await Device.create({
      deviceId,
      name,
      type,
      room
    });

    res.status(201).json({
      message: "Équipement ajouté avec succès !",
      device
    });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de l'ajout.",
      error: error.message
    });
  }
};

// Afficher tous les équipements
export const getDevices = async (req, res) => {
  try {
    const devices = await Device.find();

    res.status(200).json({
      count: devices.length,
      devices
    });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la récupération.",
      error: error.message
    });
  }
};

// Afficher un équipement par son ID MongoDB
export const getDeviceById = async (req, res) => {
  try {
    const device = await Device.findById(req.params.id);

    if (!device) {
      return res.status(404).json({
        message: "Équipement introuvable."
      });
    }

    res.status(200).json({ device });
  } catch (error) {
    res.status(400).json({
      message: "Identifiant invalide ou erreur de lecture.",
      error: error.message
    });
  }
};

// Modifier un équipement
export const updateDevice = async (req, res) => {
  try {
    const device = await Device.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!device) {
      return res.status(404).json({
        message: "Équipement introuvable."
      });
    }

    res.status(200).json({
      message: "Équipement modifié avec succès !",
      device
    });
  } catch (error) {
    res.status(400).json({
      message: "Erreur lors de la modification.",
      error: error.message
    });
  }
};

// Supprimer un équipement
export const deleteDevice = async (req, res) => {
  try {
    const device = await Device.findByIdAndDelete(req.params.id);

    if (!device) {
      return res.status(404).json({
        message: "Équipement introuvable."
      });
    }

    res.status(200).json({
      message: "Équipement supprimé avec succès !"
    });
  } catch (error) {
    res.status(400).json({
      message: "Erreur lors de la suppression.",
      error: error.message
    });
  }
};