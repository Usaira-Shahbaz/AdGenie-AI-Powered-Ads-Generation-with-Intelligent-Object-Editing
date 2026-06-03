const axios = require('axios');

const GLM_API_URL = process.env.GLM_API_URL || 'https://8000-01kpxf59bpah63dmn82tkqxpb4.cloudspaces.litng.ai';

/**
 * Text-to-Image Prediction
 */
exports.predict = async (params) => {
    try {
        const response = await axios.post(`${GLM_API_URL.replace(/\/$/, '')}/predict`, params, {
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }
        });

        if (response.data && response.data.success) {
            return response.data;
        } else {
            throw new Error(response.data?.message || 'GLM API returned unsuccessful status');
        }
    } catch (error) {
        console.error('GLM T2I API Error:', error.message);
        throw new Error('Failed to generate image with GLM: ' + error.message);
    }
};

/**
 * Image-to-Image Prediction
 */
exports.predictI2I = async (params) => {
    try {
        const response = await axios.post(`${GLM_API_URL.replace(/\/$/, '')}/predict/i2i`, params, {
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }
        });

        if (response.data && response.data.success) {
            return response.data;
        } else {
            throw new Error(response.data?.message || 'GLM API returned unsuccessful status');
        }
    } catch (error) {
        console.error('GLM I2I API Error:', error.message);
        throw new Error('Failed to transform image with GLM: ' + error.message);
    }
};

/**
 * Ad Builder Prediction
 */
exports.predictAd = async (params) => {
    try {
        const response = await axios.post(`${GLM_API_URL.replace(/\/$/, '')}/predict/ad`, params, {
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }
        });

        if (response.data && response.data.success) {
            return response.data;
        } else {
            throw new Error(response.data?.message || 'GLM API returned unsuccessful status');
        }
    } catch (error) {
        console.error('GLM Ad Builder API Error:', error.message);
        throw new Error('Failed to build ad with GLM: ' + error.message);
    }
};
