
import express from "express";
const router = express.Router();
import OrderController from "../controllers/OrderController.js";
import { authUserMiddleWare, authAdminMiddleWare } from "../middleware/authMiddleware.js";

router.post('/compute', authUserMiddleWare, OrderController.calculateOrder);
router.post('/create', authUserMiddleWare, OrderController.createOrder); 
router.put('/cancel-order/:id', authUserMiddleWare, OrderController.cancelOrder);
router.put('/update-shipping/:id', authUserMiddleWare, OrderController.updateShippingAddress);
router.get('/get-all-order/:id', authUserMiddleWare, OrderController.getAllOrderDetails);
router.get('/get-all-order', authAdminMiddleWare, OrderController.getAllOrder);
router.put('/update-status/:id', authAdminMiddleWare, OrderController.updateOrderStatus);
router.delete('/delete/:id', authAdminMiddleWare, OrderController.deleteOrder);

// Payment
router.post('/create_payment_url', authUserMiddleWare, OrderController.createPaymentUrl);
router.get('/vnpay_return', OrderController.vnpayReturn);

// PayPal specific
router.post('/create-paypal-order', authUserMiddleWare, OrderController.createPayPalOrder);
router.post('/capture-paypal-order', authUserMiddleWare, OrderController.capturePayPalOrder);

export default router;
