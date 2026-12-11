import mongoose from 'mongoose';

const parkingRecordSchema = new mongoose.Schema(
  {
    vehicleNumber: { type: String, required: true, trim: true },
    vehicleType: { type: String, required: true, enum: ['Car', 'Bike', 'Truck'] },
    slot: { type: mongoose.Schema.Types.ObjectId, ref: 'ParkingSlot', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    entryTime: { type: Date, default: Date.now },
    exitTime: { type: Date, default: null },
    status: { type: String, enum: ['Active', 'Completed'], default: 'Active' }
  },
  { timestamps: true }
);

parkingRecordSchema.index(
  { vehicleNumber: 1 },
  { unique: true, partialFilterExpression: { status: 'Active' } }
);

export default mongoose.model('ParkingRecord', parkingRecordSchema);
