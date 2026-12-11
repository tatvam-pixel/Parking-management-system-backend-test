import mongoose from 'mongoose';

const parkingSlotSchema = new mongoose.Schema(
  {
    slotNumber: { type: String, required: true, unique: true, trim: true },
    status: { type: String, enum: ['Available', 'Occupied'], default: 'Available' },
    vehicleNumber: { type: String, default: null },
    vehicleType: { type: String, enum: ['Car', 'Bike', 'Truck'], default: null },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
  },
  { timestamps: true }
);

export default mongoose.model('ParkingSlot', parkingSlotSchema);
