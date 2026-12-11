const normalizeVehicleNumber = (vehicleNumber) => {
  if (typeof vehicleNumber !== 'string') return '';

  return vehicleNumber.trim().toUpperCase().replace(/[\s-]+/g, '');
};

export default normalizeVehicleNumber;
