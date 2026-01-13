import ProductService from '../services/ProductService.js';

const createProduct = async (req, res) => {
    try {
        const response = await ProductService.createProduct(req.body);
        return res.status(200).json(response);
    } catch (e) {
        return res.status(500).json({ status: 'ERR', message: e.message });
    }
};

const updateProduct = async (req, res) => {
    try {
        const productId = req.params.id;
        const data = req.body;
        if (!productId) {
            return res.status(400).json({ status: 'ERR', message: 'Product ID is required' });
        }
        const response = await ProductService.updateProduct(productId, data);
        return res.status(200).json(response);
    } catch (e) {
        return res.status(500).json({ status: 'ERR', message: e.message });
    }
};

const deleteProduct = async (req, res) => {
    try {
        const productId = req.params.id;
        if (!productId) {
            return res.status(400).json({ status: 'ERR', message: 'Product ID is required' });
        }
        const response = await ProductService.deleteProduct(productId);
        return res.status(200).json(response);
    } catch (e) {
        return res.status(500).json({ status: 'ERR', message: e.message });
    }
};

const getProductDetails = async (req, res) => {
    try {
        const productId = req.params.id;
        if (!productId) {
            return res.status(400).json({ status: 'ERR', message: 'Product ID is required' });
        }
        const response = await ProductService.getProductDetails(productId);
        return res.status(200).json(response);
    } catch (e) {
        return res.status(500).json({ status: 'ERR', message: e.message });
    }
};

const getAllProducts = async (req, res) => {
    try {
        // Lỗi ở đây: phiên bản cũ xử lý query sai. Sửa lại bằng cách pass thẳng req.query
        const response = await ProductService.getAllProducts(req.query);
        return res.status(200).json(response);
    } catch (e) {
        return res.status(500).json({ status: 'ERR', message: e.message });
    }
};

export default {
    createProduct,
    updateProduct,
    deleteProduct,
    getProductDetails,
    getAllProducts
};
