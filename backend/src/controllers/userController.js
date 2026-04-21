const User = require('../models/userModel');
const { sendResponse } = require('../utils/response');
const constants = require('../config/constants');
const path = require('path');
const fs = require('fs');

// Update text-based profile info
const updateProfile = async (req, res, next) => {
    try {
        const { name, bio, location, phone, company, website } = req.body;
        const userId = req.userId;

        const user = await User.findByIdAndUpdate(
            userId,
            { name, bio, location, phone, company, website },
            { new: true, runValidators: true }
        ).select('-password');

        if (!user) {
            return sendResponse(res, 404, false, constants.ERRORS.USER_NOT_FOUND);
        }

        return sendResponse(res, 200, true, 'Profile updated successfully', user);
    } catch (err) {
        next(err);
    }
};

// Handle profile image upload
const uploadProfileImage = async (req, res, next) => {
    try {
        if (!req.file) {
            return sendResponse(res, 400, false, 'No file uploaded');
        }

        const userId = req.userId;
        const profileImagePath = `/uploads/${req.file.filename}`;

        // Get user to old image path for deletion (optional but good practice)
        const user = await User.findById(userId);
        if (!user) {
            return sendResponse(res, 404, false, constants.ERRORS.USER_NOT_FOUND);
        }

        // Delete old image if it exists
        if (user.profileImage) {
            const oldPath = path.join(__dirname, '../../', user.profileImage);
            if (fs.existsSync(oldPath)) {
                fs.unlinkSync(oldPath);
            }
        }

        user.profileImage = profileImagePath;
        await user.save();

        const userData = user.toObject();
        delete userData.password;

        return sendResponse(res, 200, true, 'Profile image uploaded successfully', userData);
    } catch (err) {
        next(err);
    }
};

const getProfile = async (req, res, next) => {
    try {
        const userId = req.userId;
        const user = await User.findById(userId).select('-password');
        
        if (!user) {
            return sendResponse(res, 404, false, constants.ERRORS.USER_NOT_FOUND);
        }

        return sendResponse(res, 200, true, 'Profile fetched successfully', user);
    } catch (err) {
        next(err);
    }
};

module.exports = {
    updateProfile,
    uploadProfileImage,
    getProfile
};
