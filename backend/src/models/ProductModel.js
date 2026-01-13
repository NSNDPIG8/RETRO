
import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, unique: true },
        image: { type: String, required: true },
        // Mảng chứa nhiều ảnh phụ
        images: { type: [String], default: [] },
        category: { type: String, required: true },
        type: { type: String }, 
        price: { type: Number, required: true },
        countInStock: { type: Number, required: true },
        rating: { type: Number, default: 0 },
        description: { type: String },
        careInstructions: { type: String }, // Hướng dẫn bảo quản
        discount: { type: Number, default: 0 },
        // Trường đánh dấu sản phẩm mới
        isNew: { type: Boolean, default: false },
        selled: { type: Number, default: 0 },
        sizes: { type: [String], default: [] } // Thêm trường lưu trữ các size khả dụng
    },
    {
        timestamps: true,
    }
);

const Product = mongoose.model('Product', productSchema);

export default Product;
