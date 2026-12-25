
const mongoose = require("mongoose");

const equipmentSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        type: {
            type: String,
            enum: ["LED", "VENTILATION", "HEATING"],
            required: true
        },

        room: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Room",
            required: true
        },

        device: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Device",
            default: null
        },

        status: {
            type: Boolean,
            default: false
        },

        mode: {
            type: String,
            enum: ["AUTO", "MANUAL"],
            default: "MANUAL"
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Equipment", equipmentSchema);
