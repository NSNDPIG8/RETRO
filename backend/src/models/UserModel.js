import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        email: { type: String, required: true, unique: true },
        password: { type: String, required: true },
        avatar: { type: String, default: 'default_avatar.jpg' }, 
        isAdmin: { type: Boolean, default: false },
        phone: { type: Number }, 
        address: { type: String }, 
    },
    {
        timestamps: true
    }
);

const User = mongoose.model('User', userSchema);

export default User; 