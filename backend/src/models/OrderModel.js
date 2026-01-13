
import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
    orderItems: [{
        name: { type: String, required: true },
        amount: { type: Number, required: true },
        image: { type: String, required: true },
        price: { type: Number, required: true },
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        selectedSize: { type: String }
    }],
    shippingAddress: {
        fullName: { type: String, required: true },
        address: { type: String, required: true },
        city: { type: String, required: true },
        phone: { type: String, required: true },
        email: { type: String, required: true }, 
    },
    paymentMethod: { type: String, required: true }, // 'cod', 'bank', 'vnpay'
    itemsPrice: { type: Number, required: true },
    totalPrice: { type: Number, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isPaid: { type: Boolean, default: false },
    paidAt: { type: Date },
    isDelivered: { type: Boolean, default: false },
    deliveredAt: { type: Date },
    transactionId: { type: String }, // Mã giao dịch từ cổng thanh toán
    status: { 
        type: String, 
        enum: ['pending', 'shipping', 'completed', 'cancelled', 'failed'], 
        default: 'pending' 
    },
    cancellationReason: { type: String },
}, { timestamps: true });

const Order = mongoose.model('Order', orderSchema);
export default Order;
