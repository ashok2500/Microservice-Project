const JsonStorage = require('../utils/jsonStorage');

const addressStorage = new JsonStorage('addresses.json');

const getAddresses = async (req, res, next) => {
  try {
    const addresses = await addressStorage.find(addr => addr.userId === req.user.id);
    res.json({
      success: true,
      message: 'Addresses retrieved successfully',
      data: addresses,
    });
  } catch (error) {
    next(error);
  }
};

const createAddress = async (req, res, next) => {
  try {
    const { fullName, phone, street, city, state, pincode, isDefault } = req.body;

    if (!fullName || !street || !city || !state || !pincode) {
      return res.status(400).json({
        success: false,
        message: 'Full name, street, city, state, and pincode are required',
      });
    }

    if (isDefault) {
      const userAddresses = await addressStorage.find(a => a.userId === req.user.id);
      for (const addr of userAddresses) {
        if (addr.isDefault) {
          await addressStorage.update(addr.id, { isDefault: false });
        }
      }
    }

    const newAddress = await addressStorage.create({
      userId: req.user.id,
      fullName: fullName.trim(),
      phone: phone ? phone.trim() : '',
      street: street.trim(),
      city: city.trim(),
      state: state.trim(),
      pincode: pincode.trim(),
      isDefault: Boolean(isDefault),
    });

    res.status(201).json({
      success: true,
      message: 'Address added successfully',
      data: newAddress,
    });
  } catch (error) {
    next(error);
  }
};

const updateAddress = async (req, res, next) => {
  try {
    const { id } = req.params;
    const address = await addressStorage.getById(id);

    if (!address || address.userId !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: 'Address not found or unauthorized',
      });
    }

    const { fullName, phone, street, city, state, pincode, isDefault } = req.body;

    if (isDefault) {
      const userAddresses = await addressStorage.find(a => a.userId === req.user.id);
      for (const addr of userAddresses) {
        if (addr.id !== id && addr.isDefault) {
          await addressStorage.update(addr.id, { isDefault: false });
        }
      }
    }

    const updated = await addressStorage.update(id, {
      ...(fullName && { fullName: fullName.trim() }),
      ...(phone !== undefined && { phone: phone.trim() }),
      ...(street && { street: street.trim() }),
      ...(city && { city: city.trim() }),
      ...(state && { state: state.trim() }),
      ...(pincode && { pincode: pincode.trim() }),
      ...(isDefault !== undefined && { isDefault: Boolean(isDefault) }),
    });

    res.json({
      success: true,
      message: 'Address updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

const deleteAddress = async (req, res, next) => {
  try {
    const { id } = req.params;
    const address = await addressStorage.getById(id);

    if (!address || address.userId !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: 'Address not found or unauthorized',
      });
    }

    await addressStorage.delete(id);
    res.json({
      success: true,
      message: 'Address deleted successfully',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
};
