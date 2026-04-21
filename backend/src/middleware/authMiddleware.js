const { verifyToken, generateToken } = require('../services/jwtService');
const { sendResponse } = require('../utils/response');
const constants = require('../config/constants');

const authMiddleware = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];

        if (!token) {
            return sendResponse(res, 401, false, constants.ERRORS.UNAUTHORIZED);
        }

        const decoded = verifyToken(token);
        req.userId = decoded.userId;

        // Check user is still active
        const User = require('../models/userModel');
        const user = await User.findById(decoded.userId).select('isActive role');
        if (!user) return sendResponse(res, 401, false, constants.ERRORS.UNAUTHORIZED);
        if (user.isActive === false) {
            return sendResponse(res, 403, false, 'Your account has been deactivated. Please contact support.');
        }

        // Sliding session: Generate new token and send it in header
        const newToken = generateToken(decoded.userId);
        res.setHeader('x-new-token', newToken);
        res.setHeader('Access-Control-Expose-Headers', 'x-new-token');

        next();
    } catch (err) {
        sendResponse(res, 401, false, constants.ERRORS.INVALID_TOKEN);
    }
};

const adminMiddleware = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) return sendResponse(res, 401, false, constants.ERRORS.UNAUTHORIZED);

        const decoded = verifyToken(token);
        req.userId = decoded.userId;

        const User = require('../models/userModel');
        const user = await User.findById(decoded.userId).select('role isActive');
        if (!user || user.role !== 'admin') {
            return sendResponse(res, 403, false, 'Admin access required');
        }
        // Only block if explicitly set to false (not missing)
        if (user.isActive === false) {
            return sendResponse(res, 403, false, 'Account is deactivated');
        }

        const newToken = generateToken(decoded.userId);
        res.setHeader('x-new-token', newToken);
        res.setHeader('Access-Control-Expose-Headers', 'x-new-token');

        next();
    } catch (err) {
        sendResponse(res, 401, false, constants.ERRORS.INVALID_TOKEN);
    }
};

const optionalAuth = (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (token && token !== 'null' && token !== 'undefined') {
            const decoded = verifyToken(token);
            req.userId = decoded.userId;
        }
        next();
    } catch (err) {
        // If token is invalid, just proceed without userId
        next();
    }
};

module.exports = { authMiddleware, adminMiddleware, optionalAuth };