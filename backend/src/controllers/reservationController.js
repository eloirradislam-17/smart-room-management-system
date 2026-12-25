const Reservation = require("../models/reservation");

// Créer une réservation
const createReservation = async (req, res) => {
    try {
        const { room, user, startDate, endDate, purpose } = req.body;
        console.log("DONNEES RESERVATION :", req.body);
        console.log("UTILISATEUR CONNECTE :", req.user);

        const reservationUser = req.user.role === "ADMIN" ? user : req.user.id;
        if (!room || !reservationUser || !startDate || !endDate) {
            return res.status(400).json({
                message: "La salle, l'utilisateur et les dates sont obligatoires"
            });
        }

        const start = new Date(startDate);
        const end = new Date(endDate);

        if (isNaN(start.getTime()) || isNaN(end.getTime()) || start >= end) {
            return res.status(400).json({
                message: "Les dates de réservation sont invalides"
            });
        }

        // Vérifier les conflits avec les réservations confirmées ou en attente
        const conflict = await Reservation.findOne({
            room,
            status: { $in: ["PENDING", "CONFIRMED"] },
            startDate: { $lt: end },
            endDate: { $gt: start }
        });

        if (conflict) {
            return res.status(409).json({
                message: "Cette salle est déjà réservée pendant cette période"
            });
        }

        const reservation = await Reservation.create({
            room,
            user: reservationUser,
            startDate: start,
            endDate: end,
            purpose
        });

        res.status(201).json({
            message: "Réservation créée avec succès",
            reservation
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la création de la réservation",
            error: error.message
        });
    }
};

// Afficher toutes les réservations
const getAllReservations = async (req, res) => {
    try {
        const filter = req.user.role === "ADMIN" ? {} : { user: req.user.id };
        const reservations = await Reservation.find(filter)
            .populate("room")
            .populate("user", "-password")
            .sort({ startDate: 1 });

        res.status(200).json({
            message: "Liste des réservations",
            reservations
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération des réservations",
            error: error.message
        });
    }
};

// Afficher une réservation par son ID
const getReservationById = async (req, res) => {
    try {
        const filter = req.user.role === "ADMIN" ? { _id: req.params.id } : { _id: req.params.id, user: req.user.id };
        const reservation = await Reservation.findOne(filter)
            .populate("room")
            .populate("user", "-password");

        if (!reservation) {
            return res.status(404).json({
                message: "Réservation introuvable"
            });
        }

        res.status(200).json({ reservation });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération de la réservation",
            error: error.message
        });
    }
};

// Afficher les réservations d'une salle
const getReservationsByRoom = async (req, res) => {
    try {
        const reservations = await Reservation.find({
            room: req.params.roomId
        })
            .populate("room")
            .populate("user", "-password")
            .sort({ startDate: 1 });

        res.status(200).json({
            message: "Réservations de la salle",
            reservations
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la récupération des réservations",
            error: error.message
        });
    }
};

// Mettre à jour le statut d'une réservation
const updateReservationStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "PENDING",
            "CONFIRMED",
            "CANCELLED"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Statut de réservation invalide"
            });
        }

        const reservation = await Reservation.findByIdAndUpdate(
            req.params.id,
            { status },
            {
                new: true,
                runValidators: true
            }
        )
            .populate("room")
            .populate("user", "-password");

        if (!reservation) {
            return res.status(404).json({
                message: "Réservation introuvable"
            });
        }

        res.status(200).json({
            message: "Statut de réservation mis à jour",
            reservation
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la mise à jour de la réservation",
            error: error.message
        });
    }
};

// Supprimer une réservation
const deleteReservation = async (req, res) => {
    try {
        const filter = req.user.role === "ADMIN"
            ? { _id: req.params.id }
            : {
                _id: req.params.id,
                user: req.user.id,
                status: "PENDING"
            };

        const reservation = await Reservation.findOneAndDelete(filter);

        if (!reservation) {
            return res.status(404).json({
                message: "R�servation introuvable ou non annulable"
            });
        }

        res.status(200).json({
            message: "R�servation supprim�e avec succ�s"
        });

    } catch (error) {
        res.status(500).json({
            message: "Erreur lors de la suppression de la r�servation",
            error: error.message
        });
    }
};

module.exports = {
    createReservation,
    getAllReservations,
    getReservationById,
    getReservationsByRoom,
    updateReservationStatus,
    deleteReservation
};





