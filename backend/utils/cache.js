const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: 60 }); // 60-second TTL
const DOCTORS_KEY = 'doctors:all';

module.exports = { cache, DOCTORS_KEY };
