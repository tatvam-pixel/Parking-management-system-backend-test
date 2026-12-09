import ParkingRecord from '../models/ParkingRecord.js';
import ParkingSlot from '../models/ParkingSlot.js';

const vehicleTypes = ['Car', 'Bike', 'Truck'];

const enterParking = async (req, res, next) => {
  try {
    const { slotId, vehicleNumber, vehicleType } = req.body;
    if (!slotId || !vehicleNumber || !vehicleNumber.trim() || !vehicleType) return res.status(400).json({ success: false, message: 'slotId, vehicleNumber, and vehicleType are required.' });
    if (!vehicleTypes.includes(vehicleType)) return res.status(400).json({ success: false, message: 'Invalid vehicleType.' });

    const normalizedVehicleNumber = vehicleNumber.trim().toUpperCase();
    const slot = await ParkingSlot.findOneAndUpdate(
      { _id: slotId, status: 'Available' },
      { status: 'Occupied', vehicleNumber: normalizedVehicleNumber, vehicleType },
      { new: true }
    );

    if (!slot) {
      const existingSlot = await ParkingSlot.findById(slotId);
      return res.status(existingSlot ? 409 : 404).json({ success: false, message: existingSlot ? 'Parking slot is already occupied.' : 'Parking slot not found.' });
    }

    try {
      const record = await ParkingRecord.create({ vehicleNumber: normalizedVehicleNumber, vehicleType, slot: slot._id });
      res.status(201).json({ success: true, data: { slot, record } });
    } catch (error) {
      await ParkingSlot.findByIdAndUpdate(slot._id, { status: 'Available', vehicleNumber: null, vehicleType: null });
      throw error;
    }
  } catch (error) { next(error); }
};

const exitParking = async (req, res, next) => {
  try {
    const slot = await ParkingSlot.findById(req.params.id);
    if (!slot) return res.status(404).json({ success: false, message: 'Parking slot not found.' });
    if (slot.status !== 'Occupied') return res.status(409).json({ success: false, message: 'Parking slot is not occupied.' });

    const record = await ParkingRecord.findOneAndUpdate(
      { slot: slot._id, status: 'Active' },
      { status: 'Completed', exitTime: new Date() },
      { new: true }
    );
    if (!record) return res.status(404).json({ success: false, message: 'Active parking record not found.' });

    const availableSlot = await ParkingSlot.findByIdAndUpdate(
      slot._id,
      { status: 'Available', vehicleNumber: null, vehicleType: null },
      { new: true }
    );
    res.json({ success: true, data: { slot: availableSlot, record } });
  } catch (error) { next(error); }
};

const getRecords = async (req, res, next) => {
  try {
    const records = await ParkingRecord.find().populate('slot', 'slotNumber').sort({ entryTime: -1 });
    res.json({ success: true, data: records });
  } catch (error) { next(error); }
};

export { enterParking, exitParking, getRecords };
