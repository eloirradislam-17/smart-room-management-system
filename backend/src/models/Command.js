
const mongoose = require("mongoose");

const commandSchema = new mongoose.Schema(
    {
        equipment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Equipment",
            required: true
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        action: {
            type: String,
            enum: ["ON", "OFF"],
            required: true
        },

        status: {
            type: String,
            enum: ["PENDING", "SENT", "SUCCESS", "FAILED"],
            default: "PENDING"
        },

        executedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

commandSchema.index({ equipment: 1, createdAt: -1 });
commandSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Command", commandSchema);
