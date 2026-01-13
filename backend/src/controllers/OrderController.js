
import OrderService from "../services/OrderService.js";

const calculateOrder = async (req, res) => {
    try {
        const { orderItems } = req.body;
        const response = await OrderService.calculateOrder(orderItems);
        return res.status(200).json(response);
    } catch (e) { return res.status(500).json({ status: 'ERR', message: e.message }); }
};

const createOrder = async (req, res) => {
    try {
        const response = await OrderService.createOrder(req.body);
        return res.status(200).json(response);
    } catch (e) { return res.status(500).json({ status: 'ERR', message: e.message }); }
};

const cancelOrder = async (req, res) => {
    try {
        const response = await OrderService.cancelOrder(req.params.id, req.user.id, req.body.reason);
        return res.status(200).json(response);
    } catch (e) { return res.status(500).json({ status: 'ERR', message: e.message }); }
};

const updateOrderStatus = async (req, res) => {
    try {
        const response = await OrderService.updateOrderStatus(req.params.id, req.body.status, req.body.reason);
        return res.status(200).json(response);
    } catch (e) { return res.status(500).json({ status: 'ERR', message: e.message }); }
};

const deleteOrder = async (req, res) => {
    try {
        const response = await OrderService.deleteOrder(req.params.id);
        return res.status(200).json(response);
    } catch (e) { return res.status(500).json({ status: 'ERR', message: e.message }); }
};

const updateShippingAddress = async (req, res) => {
    try {
        const response = await OrderService.updateShippingAddress(req.params.id, req.user.id, req.body);
        return res.status(200).json(response);
    } catch (e) { return res.status(500).json({ status: 'ERR', message: e.message }); }
};

const getAllOrderDetails = async (req, res) => {
    try {
        const response = await OrderService.getAllOrderDetails(req.params.id);
        return res.status(200).json(response);
    } catch (e) { return res.status(500).json({ status: 'ERR', message: e.message }); }
};

const getAllOrder = async (req, res) => {
    try {
        const response = await OrderService.getAllOrder();
        return res.status(200).json(response);
    } catch (e) { return res.status(500).json({ status: 'ERR', message: e.message }); }
};

const createPaymentUrl = async (req, res) => {
    try {
        const ipAddr = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
        const { amount, orderId } = req.body;
        const url = await OrderService.createPaymentUrl(ipAddr, amount, '', orderId);
        return res.status(200).json({ status: 'OK', url });
    } catch (e) { return res.status(500).json({ status: 'ERR', message: e.message }); }
};

const vnpayReturn = async (req, res) => {
    try {
        const result = await OrderService.vnpayReturn(req.query);
        return res.status(200).json(result);
    } catch (e) { return res.status(500).json({ status: 'ERR', message: e.message }); }
};

const createPayPalOrder = async (req, res) => {
    try {
        const response = await OrderService.createPayPalOrder(req.body);
        return res.status(200).json(response);
    } catch (e) { return res.status(500).json({ status: 'ERR', message: e.message }); }
};

const capturePayPalOrder = async (req, res) => {
    try {
        const { orderID, finalOrderData } = req.body;
        const response = await OrderService.capturePayPalOrder(orderID, finalOrderData);
        return res.status(200).json(response);
    } catch (e) { return res.status(500).json({ status: 'ERR', message: e.message }); }
};

export default { 
    calculateOrder, 
    createOrder, 
    cancelOrder, 
    updateOrderStatus, 
    deleteOrder, 
    updateShippingAddress, 
    getAllOrderDetails, 
    getAllOrder, 
    createPaymentUrl, 
    vnpayReturn,
    createPayPalOrder,
    capturePayPalOrder
};
