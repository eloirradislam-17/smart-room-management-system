
const mongoose = require("mongoose");

const measurementSchema = new mongoose.Schema(
    {
        device: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Device",
            required: true
        },

        room: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Room",
            required: true
        },

        deviceId: {
            type: String,
            required: true
        },

        temperature: {
            type: Number,
            required: true
        },

        humidity: {
            type: Number,
            required: true,
            min: 0,
            max: 100
        },

        source: {
            type: String,
            enum: ["real", "simulated"],
            required: true
        },

        timestamp: {
            type: Date,
            required: true,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

// Index pour accélérer les recherches historiques
measurementSchema.index({ room: 1, timestamp: -1 });
measurementSchema.index({ deviceId: 1, timestamp: -1 });

module.exports = mongoose.model("Measurement", measurementSchema);
