const axios = require('axios');

const AI_BASE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

exports.recommendRoom = async (payload) => {
  const res = await axios.post(`${AI_BASE_URL}/recommend-room`, payload);
  return res.data;
};

exports.predictNoShow = async (payload) => {
  const res = await axios.post(`${AI_BASE_URL}/predict-no-show`, payload);
  return res.data;
};

exports.suggestTime = async (payload) => {
  const res = await axios.post(`${AI_BASE_URL}/suggest-time`, payload);
  return res.data;
};

