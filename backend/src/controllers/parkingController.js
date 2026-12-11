import ParkingRecord from '../models/ParkingRecord.js';
import ParkingSlot from '../models/ParkingSlot.js';
import normalizeVehicleNumber from '../utils/normalizeVehicleNumber.js';

const vehicleTypes = ['Car', 'Bike', 'Truck'];

const enterParking = async (req, res, next) => {
  try {
    const { slotId, vehicleNumber, vehicleType } = req.body;
    if (!slotId || !vehicleType) return res.status(400).json({ success: false, message: 'slotId, vehicleNumber, and vehicleType are required.' });
    if (!vehicleTypes.includes(vehicleType)) return res.status(400).json({ success: false, message: 'Invalid vehicleType.' });

    const normalizedVehicleNumber = normalizeVehicleNumber(vehicleNumber);
    if (!/^[A-Z0-9]{4,12}$/.test(normalizedVehicleNumber)) {
      return res.status(400).json({ success: false, message: 'vehicleNumber must contain 4 to 12 letters or digits.' });
    }

    const activeRecord = await ParkingRecord.findOne({ vehicleNumber: normalizedVehicleNumber, status: 'Active' }).populate('slot', 'slotNumber');
    if (activeRecord) {
      return res.status(409).json({ success: false, message: `Vehicle ${normalizedVehicleNumber} is already parked in slot ${activeRecord.slot?.slotNumber || 'unknown'}.` });
    }

    const slot = await ParkingSlot.findOneAndUpdate(
      { _id: slotId, status: 'Available' },
      { status: 'Occupied', vehicleNumber: normalizedVehicleNumber, vehicleType, ownerId: req.auth.role === 'user' ? req.auth.id : null },
      { new: true }
    );

    if (!slot) {
      const existingSlot = await ParkingSlot.findById(slotId);
      return res.status(existingSlot ? 409 : 404).json({ success: false, message: existingSlot ? 'Parking slot is already occupied.' : 'Parking slot not found.' });
    }

    try {
      const record = await ParkingRecord.create({ vehicleNumber: normalizedVehicleNumber, vehicleType, slot: slot._id, user: req.auth.role === 'user' ? req.auth.id : null });
      const responseSlot = slot.toObject();
      delete responseSlot.ownerId;
      res.status(201).json({ success: true, data: { slot: responseSlot, record } });
    } catch (error) {
      await ParkingSlot.findByIdAndUpdate(slot._id, { status: 'Available', vehicleNumber: null, vehicleType: null, ownerId: null });
      if (error.code === 11000) {
        const existingRecord = await ParkingRecord.findOne({ vehicleNumber: normalizedVehicleNumber, status: 'Active' }).populate('slot', 'slotNumber');
        return res.status(409).json({ success: false, message: `Vehicle ${normalizedVehicleNumber} is already parked in slot ${existingRecord?.slot?.slotNumber || 'unknown'}.` });
      }
      throw error;
    }
  } catch (error) { next(error); }
};

const exitParking = async (req, res, next) => {
  try {
    const slot = await ParkingSlot.findById(req.params.id);
    if (!slot) return res.status(404).json({ success: false, message: 'Parking slot not found.' });
    if (slot.status !== 'Occupied') return res.status(409).json({ success: false, message: 'Parking slot is not occupied.' });

    if (req.auth.role === 'user' && slot.ownerId?.toString() !== req.auth.id) {
      return res.status(403).json({ success: false, message: 'You can only exit your own vehicle.' });
    }

    const record = await ParkingRecord.findOneAndUpdate(
      { slot: slot._id, status: 'Active' },
      { status: 'Completed', exitTime: new Date() },
      { new: true }
    );
    if (!record) return res.status(404).json({ success: false, message: 'Active parking record not found.' });

    const availableSlot = await ParkingSlot.findByIdAndUpdate(
      slot._id,
      { status: 'Available', vehicleNumber: null, vehicleType: null, ownerId: null },
      { new: true }
    );
    const responseSlot = availableSlot.toObject();
    delete responseSlot.ownerId;
    res.json({ success: true, data: { slot: responseSlot, record } });
  } catch (error) { next(error); }
};

const getRecords = async (req, res, next) => {
  try {
    const query = req.auth.role === 'user' ? { user: req.auth.id } : {};
    const records = await ParkingRecord.find(query).populate('slot', 'slotNumber').populate('user', 'name email').sort({ entryTime: -1 });
    res.json({ success: true, data: records });
  } catch (error) { next(error); }
};

export { enterParking, exitParking, getRecords };
