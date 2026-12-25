
const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            default: ""
        },

        temperatureThreshold: {
            min: {
                type: Number,
                required: true,
                default: 18
            },
            max: {
                type: Number,
                required: true,
                default: 28
            }
        },

        humidityThreshold: {
            min: {
                type: Number,
                required: true,
                default: 30
            },
            max: {
                type: Number,
                required: true,
                default: 70
            }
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

module.exports =
    mongoose.models.Room || mongoose.model("Room", roomSchema);
