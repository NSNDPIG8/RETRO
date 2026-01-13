
import Order from "../models/OrderModel.js";
import Product from "../models/ProductModel.js";
import crypto from 'crypto';
import querystring from 'qs';
import mongoose from 'mongoose';
import sendOrderEmail from '../../utils/sendOrderEmail.js';

const calculateOrder = (orderItemsRaw) => {
    return new Promise(async (resolve, reject) => {
        try {
            let total = 0;
            const finalItems = [];
            for (const item of orderItemsRaw) {
                let currentPrice = item.price || 0;
                let productName = item.name || "Sản phẩm";
                let productImage = item.image || "";
                
                if (mongoose.Types.ObjectId.isValid(item.product)) {
                    const product = await Product.findById(item.product);
                    if (product) {
                        currentPrice = product.price;
                        productName = product.name;
                        productImage = product.image;
                    }
                }
                
                const amount = item.amount || item.quantity || 1;
                total += currentPrice * amount;
                finalItems.push({
                    name: productName,
                    amount: amount,
                    image: productImage,
                    price: currentPrice,
                    product: item.product,
                });
            }
            resolve({
                status: 'OK',
                message: 'SUCCESS',
                data: { itemsPrice: total, shippingPrice: 0, totalPrice: total, orderItems: finalItems }
            });
        } catch (e) { reject(e); }
    });
};

const createOrder = (newOrder) => {
    return new Promise(async (resolve, reject) => {
        const { orderItems, paymentMethod, fullName, address, city, phone, email, user, isPaid, transactionId } = newOrder;
        try {
            if (!orderItems || orderItems.length === 0) {
                return resolve({ status: 'ERR', message: 'Giỏ hàng rỗng' });
            }

            // Validate email từ form checkout - bắt buộc phải có
            if (!email || !email.trim()) {
                return resolve({ status: 'ERR', message: 'Email giao hàng không được để trống' });
            }

            let calculatedTotal = 0;
            const verifiedItems = [];
            
            const paidStatus = isPaid === true || isPaid === 'true';

            for (const item of orderItems) {
                let itemPrice = 0;
                let itemName = "";
                let itemImage = "";

                if (mongoose.Types.ObjectId.isValid(item.product)) {
                    const productCheck = await Product.findById(item.product);
                    if (!productCheck) {
                        return resolve({ status: 'ERR', message: `Sản phẩm ${item.name} không còn tồn tại` });
                    }
                    
                    if (productCheck.countInStock < item.amount) {
                        return resolve({ status: 'ERR', message: `Sản phẩm ${productCheck.name} đã hết hàng hoặc không đủ số lượng` });
                    }
                    
                    await Product.findByIdAndUpdate(item.product, {
                        $inc: { countInStock: -item.amount, selled: +item.amount }
                    });
                    
                    itemPrice = productCheck.price;
                    itemName = productCheck.name;
                    itemImage = productCheck.image;
                } else {
                    return resolve({ status: 'ERR', message: 'ID sản phẩm không hợp lệ' });
                }

                calculatedTotal += itemPrice * item.amount;
                verifiedItems.push({
                    name: itemName,
                    amount: item.amount,
                    image: itemImage,
                    price: itemPrice,
                    product: item.product,
                    selectedSize: item.selectedSize
                });
            }

            const createdOrder = await Order.create({
                orderItems: verifiedItems,
                shippingAddress: { fullName, address, city, phone, email },
                paymentMethod,
                itemsPrice: calculatedTotal,
                totalPrice: calculatedTotal,
                user: user,
                isPaid: paidStatus,
                paidAt: paidStatus ? new Date() : null,
                transactionId: transactionId || '',
                status: 'pending'
            });

            if (createdOrder) {
                // Send confirmation email to customer
                try {
                    await sendOrderEmail(createdOrder);
                    console.log(`✅ Email đã được gửi đến ${email} cho đơn hàng ${createdOrder._id}`);
                } catch (emailError) {
                    console.error(`❌ Lỗi gửi email cho đơn hàng ${createdOrder._id}:`, emailError.message);
                    // Don't fail the order if email fails
                }
                
                resolve({ status: 'OK', message: 'Đặt hàng thành công', data: createdOrder });
            }
        } catch (e) { reject(e); }
    });
};

const cancelOrder = (id, userId, reason) => {
    return new Promise(async (resolve, reject) => {
        try {
            const order = await Order.findById(id);
            if (!order) return resolve({ status: 'ERR', message: 'Đơn hàng không tồn tại' });
            if (order.user.toString() !== userId.toString()) return resolve({ status: 'ERR', message: 'Không có quyền' });
            if (order.status !== 'pending') return resolve({ status: 'ERR', message: 'Chỉ có thể hủy đơn hàng đang chờ xử lý' });

            const promises = order.orderItems.map(async (item) => {
                if (mongoose.Types.ObjectId.isValid(item.product)) {
                    await Product.findByIdAndUpdate(item.product, {
                        $inc: { countInStock: item.amount, selled: -item.amount }
                    });
                }
            });
            await Promise.all(promises);

            const updatedOrder = await Order.findByIdAndUpdate(id, { 
                status: 'cancelled',
                cancellationReason: reason ? reason : 'Người dùng tự hủy'
            }, { new: true });
            resolve({ status: 'OK', message: 'Hủy thành công', data: updatedOrder });
        } catch (e) { reject(e); }
    });
};

const updateOrderStatus = (id, status, reason) => {
    return new Promise(async (resolve, reject) => {
        try {
            const currentOrder = await Order.findById(id);
            if (!currentOrder) return resolve({ status: 'ERR', message: 'Đơn hàng không tồn tại' });

            if (status === 'cancelled' && currentOrder.status !== 'cancelled') {
                const promises = currentOrder.orderItems.map(async (item) => {
                    if (mongoose.Types.ObjectId.isValid(item.product)) {
                        await Product.findByIdAndUpdate(item.product, {
                            $inc: { countInStock: item.amount, selled: -item.amount }
                        });
                    }
                });
                await Promise.all(promises);
            }

            const updatedOrder = await Order.findByIdAndUpdate(id, { 
                status: status,
                cancellationReason: reason ? reason : currentOrder.cancellationReason
            }, { new: true });
            resolve({ status: 'OK', message: 'Cập nhật thành công', data: updatedOrder });
        } catch (e) { reject(e); }
    });
};

const deleteOrder = (id) => {
    return new Promise(async (resolve, reject) => {
        try {
            const order = await Order.findById(id);
            if (!order) return resolve({ status: 'ERR', message: 'Không tồn tại' });
            if (order.status !== 'cancelled') return resolve({ status: 'ERR', message: 'Chỉ xóa được đơn đã hủy' });
            await Order.findByIdAndDelete(id);
            resolve({ status: 'OK', message: 'Xóa đơn hàng thành công' });
        } catch (e) { reject(e); }
    });
};

const updateShippingAddress = (id, userId, data) => {
    return new Promise(async (resolve, reject) => {
        try {
            const order = await Order.findById(id);
            if (!order) return resolve({ status: 'ERR', message: 'Không tồn tại' });
            if (order.user.toString() !== userId.toString()) return resolve({ status: 'ERR', message: 'Không có quyền' });
            if (order.status !== 'pending') return resolve({ status: 'ERR', message: 'Chỉ được sửa địa chỉ khi đơn đang chờ' });

            const updatedOrder = await Order.findByIdAndUpdate(id, {
                shippingAddress: {
                    fullName: data.fullName || order.shippingAddress.fullName,
                    phone: data.phone || order.shippingAddress.phone,
                    address: data.address || order.shippingAddress.address,
                    city: data.city || order.shippingAddress.city,
                    email: order.shippingAddress.email
                }
            }, { new: true });
            resolve({ status: 'OK', message: 'Cập nhật địa chỉ thành công', data: updatedOrder });
        } catch (e) { reject(e); }
    });
};

const getAllOrderDetails = (id) => {
    return new Promise(async (resolve, reject) => {
        try {
            const order = await Order.find({ user: id }).sort({createdAt: -1});
            resolve({ status: 'OK', message: 'SUCCESS', data: order });
        } catch (e) { reject(e); }
    });
};

const getAllOrder = () => {
    return new Promise(async (resolve, reject) => {
        try {
            const allOrder = await Order.find().sort({createdAt: -1});
            resolve({ status: 'OK', message: 'Success', data: allOrder });
        } catch (e) { reject(e); }
    });
};

const createPaymentUrl = (ipAddr, amount, bankCode, orderId) => {
    return new Promise((resolve, reject) => {
        try {
            const tmnCode = process.env.VNP_TMN_CODE;
            const secretKey = process.env.VNP_HASH_SECRET;
            const vnpUrl = process.env.VNP_URL;
            const returnUrl = process.env.VNP_RETURN_URL;
            const date = new Date();
            const createDate = date.getFullYear() + ('0' + (date.getMonth() + 1)).slice(-2) + ('0' + date.getDate()).slice(-2) + ('0' + date.getHours()).slice(-2) + ('0' + date.getMinutes()).slice(-2) + ('0' + date.getSeconds()).slice(-2);
            let vnp_Params = {
                'vnp_Version': '2.1.0', 'vnp_Command': 'pay', 'vnp_TmnCode': tmnCode, 'vnp_Locale': 'vn', 'vnp_CurrCode': 'VND',
                'vnp_TxnRef': orderId, 'vnp_OrderInfo': 'Thanh toan don hang Reetro:' + orderId, 'vnp_OrderType': 'other',
                'vnp_Amount': amount * 100, 'vnp_ReturnUrl': returnUrl, 'vnp_IpAddr': ipAddr, 'vnp_CreateDate': createDate
            };
            if (bankCode) vnp_Params['vnp_BankCode'] = bankCode;
            const sortObject = (obj) => {
                let sorted = {};
                let str = [];
                for (let key in obj) if (obj.hasOwnProperty(key)) str.push(encodeURIComponent(key));
                str.sort();
                for (let key = 0; key < str.length; key++) sorted[str[key]] = encodeURIComponent(obj[str[key]]).replace(/%20/g, "+");
                return sorted;
            };
            vnp_Params = sortObject(vnp_Params);
            const signData = querystring.stringify(vnp_Params, { encode: false });
            const hmac = crypto.createHmac("sha512", secretKey);
            vnp_Params['vnp_SecureHash'] = hmac.update(Buffer.from(signData, 'utf-8')).digest("hex");
            resolve(vnpUrl + '?' + querystring.stringify(vnp_Params, { encode: false }));
        } catch (e) { reject(e); }
    });
};

const vnpayReturn = (vnp_Params) => {
    return new Promise(async (resolve, reject) => {
        try {
            const secureHash = vnp_Params['vnp_SecureHash'];
            delete vnp_Params['vnp_SecureHash'];
            delete vnp_Params['vnp_SecureHashType'];
            const sortObject = (obj) => {
                let sorted = {};
                let str = [];
                for (let key in obj) if (obj.hasOwnProperty(key)) str.push(encodeURIComponent(key));
                str.sort();
                for (let key = 0; key < str.length; key++) sorted[str[key]] = encodeURIComponent(obj[str[key]]).replace(/%20/g, "+");
                return sorted;
            };
            const sortedParams = sortObject(vnp_Params);
            const secretKey = process.env.VNP_HASH_SECRET;
            const signData = querystring.stringify(sortedParams, { encode: false });
            const hmac = crypto.createHmac("sha512", secretKey);
            const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest("hex");
            if (secureHash === signed) {
                const orderId = vnp_Params['vnp_TxnRef'];
                const rspCode = vnp_Params['vnp_ResponseCode'];
                if (rspCode === '00') {
                    await Order.findByIdAndUpdate(orderId, { isPaid: true, paidAt: new Date(), paymentMethod: 'vnpay' });
                    resolve({ status: 'OK', message: 'Giao dịch thành công', code: '00' });
                } else resolve({ status: 'ERR', message: 'Thất bại', code: rspCode });
            } else resolve({ status: 'ERR', message: 'Sai chữ ký', code: '97' });
        } catch (e) { reject(e); }
    });
};

const createPayPalOrder = async (orderData) => {
  try {
    return {
      status: 'OK',
      id: 'PAYPAL-' + Date.now(),
    };
  } catch (e) {
    throw e;
  }
};

const capturePayPalOrder = async (orderID, finalOrderData) => {
  try {
    const res = await createOrder({
      ...finalOrderData,
      isPaid: true,
      transactionId: orderID,
      paymentMethod: 'paypal'
    });
    return res;
  } catch (e) {
    throw e;
  }
};

export default { 
    calculateOrder, 
    createOrder, 
    cancelOrder, 
    getAllOrderDetails, 
    getAllOrder, 
    updateOrderStatus, 
    deleteOrder, 
    updateShippingAddress, 
    createPaymentUrl, 
    vnpayReturn,
    createPayPalOrder,
    capturePayPalOrder
};
