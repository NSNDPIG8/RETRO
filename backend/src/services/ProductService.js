
import Product from "../models/ProductModel.js";

const createProduct = async (data) => {
    try {
        const { name, image, type, category, price, countInStock, rating, description, careInstructions, discount, images, isNew, sizes } = data;
        
        if (!name || !image || price === undefined || price === null || countInStock === undefined || countInStock === null) {
            return {
                status: 'ERR',
                message: 'Vui lòng nhập đầy đủ thông tin (Tên, Ảnh chính, Giá, Tồn kho)'
            }
        }

        const newProduct = await Product.create({
            name, 
            image, 
            images: (Array.isArray(images)) ? images : [],
            type: type || category,
            category: category, 
            price: Number(price), 
            countInStock: Number(countInStock), 
            rating: Number(rating) || 0, 
            description, 
            careInstructions,
            discount: Number(discount) || 0,
            isNew: isNew === true || isNew === 'true',
            sizes: Array.isArray(sizes) ? sizes : [] // Lưu trữ mảng size
        });

        if (newProduct) {
            return {
                status: 'OK',
                message: 'Tạo sản phẩm thành công',
                data: newProduct
            }
        }
    } catch (e) {
        throw e;
    }
}

const updateProduct = async (id, data) => {
    try {
        const checkProduct = await Product.findOne({ _id: id })
        if (checkProduct === null) {
            return {
                status: 'ERR',
                message: 'Sản phẩm không tồn tại'
            }
        }

        const payload = {
            name: data.name,
            image: data.image,
            category: data.category,
            type: data.type,
            price: data.price,
            countInStock: data.countInStock,
            rating: data.rating,
            description: data.description,
            careInstructions: data.careInstructions,
            discount: data.discount,
            isNew: data.isNew,
            sizes: Array.isArray(data.sizes) ? data.sizes : [] // Cập nhật mảng size
        };

        if (data.images !== undefined) {
            payload.images = Array.isArray(data.images) ? data.images : [];
        }

        const updatedProduct = await Product.findByIdAndUpdate(id, payload, { new: true })

        return {
            status: 'OK',
            message: 'Cập nhật thành công',
            data: updatedProduct
        }
    } catch (e) {
        throw e;
    }
}

const deleteProduct = async (id) => {
    try {
        const checkProduct = await Product.findOne({ _id: id })
        if (checkProduct === null) {
            return {
                status: 'ERR',
                message: 'Sản phẩm không tồn tại'
            }
        }

        await Product.findByIdAndDelete(id)
        return {
            status: 'OK',
            message: 'Xóa sản phẩm thành công'
        }
    } catch (e) {
        throw e;
    }
}

const getProductDetails = async (id) => {
    try {
        const product = await Product.findOne({ _id: id })
        if (product === null) {
            return {
                status: 'ERR',
                message: 'Sản phẩm không tồn tại'
            }
        }

        return {
            status: 'OK',
            data: product
        }
    } catch (e) {
        throw e;
    }
}

const getAllProducts = async (query) => {
    try {
        let { limit, page, sort, category, type, search } = query;
        page = Number(page) || 0;
        limit = Number(limit) || 1000; // Default limit
        
        let dbQuery = {};

        // Search by name (fuzzy allowed for search)
        if (search) {
            dbQuery.name = { $regex: search, $options: 'i' };
        }

        // Filter by Category (Strict)
        if (category && category !== 'All') {
            dbQuery.category = category;
        }

        // Filter by Type (Strict)
        if (type) {
            dbQuery.type = type;
        }

        // Đếm tổng số lượng (cho phân trang nếu cần sau này)
        const totalProduct = await Product.countDocuments(dbQuery);

        // Sorting logic
        let sortOption = { createdAt: -1 }; // Mặc định mới nhất
        if (sort) {
            if (sort === 'price-asc') sortOption = { price: 1 };
            if (sort === 'price-desc') sortOption = { price: -1 };
            if (sort === 'newest') sortOption = { createdAt: -1 };
        }

        const products = await Product.find(dbQuery)
            .limit(limit)
            .skip(page * limit)
            .sort(sortOption);

        return {
            status: 'OK',
            message: 'Success',
            data: products,
            total: totalProduct,
            pageCurrent: Number(page) + 1,
            totalPage: Math.ceil(totalProduct / limit)
        }
    } catch (e) {
        throw e;
    }
}

export default {
    createProduct,
    updateProduct,
    getProductDetails,
    deleteProduct,
    getAllProducts
}
