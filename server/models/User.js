const mongoose = require('mongoose');

const userSchema = mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // We will hash this later
  role: { 
    type: String, 
    enum: ['Admin', 'Sales'], // Admin can see all leads, Sales only sees theirs
    default: 'Sales' 
  },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);

