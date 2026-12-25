
const mongoose = require("mongoose");

const reservationSchema = new mongoose.Schema(
    {
        room: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Room",
            required: true
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        startDate: {
            type: Date,
            required: true
        },

        endDate: {
            type: Date,
            required: true
        },

        status: {
            type: String,
            enum: ["PENDING", "CONFIRMED", "CANCELLED"],
            default: "PENDING"
        },

        purpose: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

reservationSchema.index({ room: 1, startDate: 1, endDate: 1 });
reservationSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Reservation", reservationSchema);
