import mongoose from "mongoose";

const deviceSchema = new mongoose.Schema(
  {
    deviceId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    type: {
      type: String,
      enum: ["ESP32", "LED", "DHT22", "OTHER"],
      required: true
    },

    room: {
      type: String,
      required: true,
      trim: true
    },

    status: {
      type: String,
      enum: ["online", "offline"],
      default: "offline"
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

const Device = mongoose.model("Device", deviceSchema);

export default Device;