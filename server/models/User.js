const mongoose = require('mongoose');

const userSchema = mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true },
  email: { 
    type: String, 
    required: [true, 'Email is required'], 
    unique: true, 
    trim: true, 
    lowercase: true 
  },
  password: { type: String, required: [true, 'Password is required'] },
  role: { 
    type: String, 
    enum: ['Admin', 'Sales'],
    default: 'Sales' 
  },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Don't return password in JSON responses
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  return user;
};

module.exports = mongoose.model('User', userSchema);
