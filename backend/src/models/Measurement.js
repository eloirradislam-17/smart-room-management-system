
import mongoose from "mongoose";

const measurementSchema = new mongoose.Schema(
  {
    deviceId: {
      type: String,
      required: true,
      index: true
    },

    temperature: {
      type: Number,
      required: true
    },

    humidity: {
      type: Number,
      required: true
    },

    source: {
      type: String,
      default: "unknown"
    },

    deviceTimestamp: {
      type: Number
    },

    receivedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Accelerer la recherche des mesures d'un equipement par date
measurementSchema.index({ deviceId: 1, receivedAt: -1 });

const Measurement = mongoose.model("Measurement", measurementSchema);

export default Measurement;
