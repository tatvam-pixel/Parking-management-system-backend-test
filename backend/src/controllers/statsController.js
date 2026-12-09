import ParkingSlot from '../models/ParkingSlot.js';

const getStats = async (req, res, next) => {
  try {
    const [total, available, occupied] = await Promise.all([
      ParkingSlot.countDocuments(),
      ParkingSlot.countDocuments({ status: 'Available' }),
      ParkingSlot.countDocuments({ status: 'Occupied' })
    ]);
    res.json({ success: true, data: { total, available, occupied } });
  } catch (error) { next(error); }
};

export { getStats };
