require('dotenv').config({ path: require('path').join(__dirname, '.env') });

module.exports = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  // Decides which month and day it is for rent and contract dates
  timeZone: process.env.TIME_ZONE || 'Africa/Nairobi',
};
