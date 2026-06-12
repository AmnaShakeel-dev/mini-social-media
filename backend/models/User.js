const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    username: {
        type: String, required: true,
        unique: true, trim: true,
        minlength: 3, maxlength: 30
    },
    email: {
        type: String, required: true,
        unique: true, lowercase: true, trim: true
    },
    password: {
        type: String, required: true, minlength: 6, select: false
    },
    bio: { type: String, maxlength: 200, default: '' },
    avatar: { type: String, default: 'default-avatar.png' },
    followersCount: { type: Number, default: 0 },
    followingCount: { type: Number, default: 0 }
}, { timestamps: true });

// Password save se pehle hash karo
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

// Login ke waqt password check karo
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);