import ParkingSlot from '../models/ParkingSlot.js';

const validVehicleTypes = ['Car', 'Bike', 'Truck'];

const hideVehicleDetails = (slot, auth) => {
  const responseSlot = slot.toObject();
  const isOwner = auth?.role === 'user' && responseSlot.ownerId?.toString() === auth.id;
  if (auth?.role !== 'admin' && !isOwner) {
    responseSlot.vehicleNumber = null;
    responseSlot.vehicleType = null;
  }
  delete responseSlot.ownerId;
  return responseSlot;
};

const getSlots = async (req, res, next) => {
  try {
    const slots = await ParkingSlot.find().sort({ slotNumber: 1 });
    res.json({ success: true, data: slots.map((slot) => hideVehicleDetails(slot, req.auth)) });
  } catch (error) { next(error); }
};

const createSlot = async (req, res, next) => {
  try {
    const { slotNumber } = req.body;
    if (!slotNumber || !slotNumber.trim()) {
      return res.status(400).json({ success: false, message: 'slotNumber is required.' });
    }
    const slot = await ParkingSlot.create({ slotNumber: slotNumber.trim().toUpperCase() });
    res.status(201).json({ success: true, data: hideVehicleDetails(slot, req.auth) });
  } catch (error) { next(error); }
};

const getSlot = async (req, res, next) => {
  try {
    const slot = await ParkingSlot.findById(req.params.id);
    if (!slot) return res.status(404).json({ success: false, message: 'Parking slot not found.' });
    res.json({ success: true, data: hideVehicleDetails(slot, req.auth) });
  } catch (error) { next(error); }
};

const updateSlot = async (req, res, next) => {
  try {
    const updates = {};
    if (req.body.slotNumber !== undefined) {
      if (!req.body.slotNumber || !req.body.slotNumber.trim()) return res.status(400).json({ success: false, message: 'slotNumber cannot be empty.' });
      updates.slotNumber = req.body.slotNumber.trim().toUpperCase();
    }
    if (req.body.vehicleType !== undefined && !validVehicleTypes.includes(req.body.vehicleType)) return res.status(400).json({ success: false, message: 'Invalid vehicleType.' });
    if (req.body.status !== undefined && !['Available', 'Occupied'].includes(req.body.status)) return res.status(400).json({ success: false, message: 'Invalid status.' });
    const slot = await ParkingSlot.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!slot) return res.status(404).json({ success: false, message: 'Parking slot not found.' });
    res.json({ success: true, data: hideVehicleDetails(slot, req.auth) });
  } catch (error) { next(error); }
};

const deleteSlot = async (req, res, next) => {
  try {
    const slot = await ParkingSlot.findById(req.params.id);
    if (!slot) return res.status(404).json({ success: false, message: 'Parking slot not found.' });
    if (slot.status === 'Occupied') return res.status(409).json({ success: false, message: 'Occupied slots cannot be deleted.' });
    await slot.deleteOne();
    res.json({ success: true, data: { message: 'Parking slot deleted.' } });
  } catch (error) { next(error); }
};

export { getSlots, createSlot, getSlot, updateSlot, deleteSlot };
