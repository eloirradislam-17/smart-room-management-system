
const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema(
    {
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

        type: {
            type: String,
            enum: [
                "HIGH_TEMPERATURE",
                "LOW_TEMPERATURE",
                "HIGH_HUMIDITY",
                "LOW_HUMIDITY",
                "DEVICE_OFFLINE"
            ],
            required: true
        },

        message: {
            type: String,
            required: true
        },

        severity: {
            type: String,
            enum: ["LOW", "MEDIUM", "HIGH"],
            default: "MEDIUM"
        },

        isRead: {
            type: Boolean,
            default: false
        },

        resolvedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

alertSchema.index({ room: 1, createdAt: -1 });
alertSchema.index({ isRead: 1, createdAt: -1 });

module.exports = mongoose.model("Alert", alertSchema);
