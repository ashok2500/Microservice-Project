const JsonStorage = require('../utils/jsonStorage');
const bcrypt = require('bcryptjs');

const userStorage = new JsonStorage('users.json');

const getProfile = async (req, res, next) => {
  try {
    const user = await userStorage.getById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found',
      });
    }

    const { passwordHash, ...safeUser } = user;
    res.json({
      success: true,
      message: 'Profile retrieved successfully',
      data: safeUser,
    });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, password } = req.body;
    const updates = {};

    if (name) updates.name = name.trim();
    if (phone !== undefined) updates.phone = phone.trim();
    if (password) {
      const salt = await bcrypt.genSalt(10);
      updates.passwordHash = await bcrypt.hash(password, salt);
    }

    const updatedUser = await userStorage.update(req.user.id, updates);
    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const { passwordHash, ...safeUser } = updatedUser;
    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: safeUser,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
};
