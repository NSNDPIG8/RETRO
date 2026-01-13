import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const sendOrderEmail = async (order) => {
  try {
    // Validate email configuration
    if (!process.env.MAIL_USER || !process.env.MAIL_PASS) {
      console.warn('⚠️ Email configuration not found. Skipping email send.');
      return;
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS
      }
    });

    const itemsHtml = order.orderItems.map(item => `
      <tr>
        <td style="padding:12px; border-bottom:1px solid #eee;">
          <div style="display:flex; align-items:center; gap:12px;">
            <img src="${item.image}" alt="${item.name}" style="width:60px; height:60px; object-fit:cover; border-radius:4px;" />
            <div>
              <div style="font-weight:bold; color:#1A1A1A; margin-bottom:4px;">${item.name}</div>
              ${item.selectedSize ? `<div style="font-size:12px; color:#666;">Size: ${item.selectedSize}</div>` : ''}
            </div>
          </div>
        </td>
        <td style="padding:12px; text-align:center; border-bottom:1px solid #eee; color:#666;">${item.amount}</td>
        <td style="padding:12px; text-align:right; border-bottom:1px solid #eee; font-weight:bold; color:#1A1A1A;">${item.price.toLocaleString('vi-VN')}₫</td>
      </tr>
    `).join('');

    const paymentMethodText = {
      'cod': 'Thanh toán khi nhận hàng (COD)',
      'bank': 'Chuyển khoản ngân hàng',
      'paypal': 'Thanh toán qua PayPal',
      'vnpay': 'Thanh toán qua VNPay'
    };

    const paymentInfo = order.paymentMethod === 'bank'
      ? `
        <div style="background:#f5f5f5; padding:16px; border-radius:8px; margin-top:16px;">
          <p style="font-weight:bold; margin-bottom:8px; color:#1A1A1A;">Thông tin chuyển khoản:</p>
          <p style="margin:4px 0; color:#666;">Ngân hàng: <strong>Vietcombank</strong></p>
          <p style="margin:4px 0; color:#666;">Số TK: <strong>0123456789</strong></p>
          <p style="margin:4px 0; color:#666;">Chủ TK: <strong>REETRO COMPANY</strong></p>
          <p style="margin-top:12px; font-size:12px; color:#999;">Vui lòng chuyển khoản với nội dung: <strong>${order._id}</strong></p>
        </div>
      `
      : `<p style="margin-top:16px; color:#666;">${paymentMethodText[order.paymentMethod] || 'Thanh toán khi nhận hàng'}</p>`;

    const orderStatus = {
      'pending': 'Đang chờ xử lý',
      'shipping': 'Đang giao hàng',
      'completed': 'Đã hoàn thành',
      'cancelled': 'Đã hủy',
      'failed': 'Thất bại'
    };

    await transporter.sendMail({
      from: `"Reetro Shop" <${process.env.MAIL_USER}>`,
      to: order.shippingAddress.email,
      subject: `🎉 Đặt hàng thành công - Mã đơn: ${order._id}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Xác nhận đơn hàng</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
          <div style="background: white; border-radius: 8px; padding: 32px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <!-- Header -->
            <div style="text-align: center; margin-bottom: 32px; padding-bottom: 24px; border-bottom: 2px solid #1A1A1A;">
              <h1 style="color: #1A1A1A; margin: 0; font-size: 28px; font-weight: bold; text-transform: uppercase; letter-spacing: 2px;">Reetro</h1>
              <h2 style="color: #CC0000; margin: 16px 0 0 0; font-size: 20px; font-weight: bold;">🎉 Đặt hàng thành công!</h2>
            </div>

            <!-- Order Info -->
            <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin-bottom: 24px;">
              <p style="margin: 0 0 8px 0; color: #666; font-size: 14px;">
                <strong style="color: #1A1A1A;">Mã đơn hàng:</strong> <span style="font-weight: bold; color: #CC0000; font-size: 16px;">${order._id}</span>
              </p>
              <p style="margin: 8px 0; color: #666; font-size: 14px;">
                <strong style="color: #1A1A1A;">Ngày đặt hàng:</strong> ${new Date(order.createdAt).toLocaleString('vi-VN')}
              </p>
              <p style="margin: 8px 0 0 0; color: #666; font-size: 14px;">
                <strong style="color: #1A1A1A;">Trạng thái:</strong> <span style="color: #1A1A1A; font-weight: bold;">${orderStatus[order.status] || 'Đang chờ xử lý'}</span>
              </p>
            </div>

            <!-- Shipping Address -->
            <div style="margin-bottom: 24px;">
              <h3 style="color: #1A1A1A; font-size: 16px; font-weight: bold; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 1px;">Thông tin giao hàng</h3>
              <div style="background: #f9f9f9; padding: 16px; border-radius: 8px;">
                <p style="margin: 4px 0; color: #666;"><strong style="color: #1A1A1A;">Người nhận:</strong> ${order.shippingAddress.fullName}</p>
                <p style="margin: 4px 0; color: #666;"><strong style="color: #1A1A1A;">Điện thoại:</strong> ${order.shippingAddress.phone}</p>
                <p style="margin: 4px 0; color: #666;"><strong style="color: #1A1A1A;">Email:</strong> ${order.shippingAddress.email}</p>
                <p style="margin: 4px 0; color: #666;"><strong style="color: #1A1A1A;">Địa chỉ:</strong> ${order.shippingAddress.address}</p>
                <p style="margin: 4px 0 0 0; color: #666;"><strong style="color: #1A1A1A;">Tỉnh/Thành phố:</strong> ${order.shippingAddress.city}</p>
              </div>
            </div>

            <!-- Order Items -->
            <div style="margin-bottom: 24px;">
              <h3 style="color: #1A1A1A; font-size: 16px; font-weight: bold; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 1px;">Chi tiết đơn hàng</h3>
              <table style="width: 100%; border-collapse: collapse; background: white;">
                <thead>
                  <tr style="background: #1A1A1A; color: white;">
                    <th style="padding: 12px; text-align: left; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Sản phẩm</th>
                    <th style="padding: 12px; text-align: center; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Số lượng</th>
                    <th style="padding: 12px; text-align: right; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsHtml}
                </tbody>
              </table>
            </div>

            <!-- Payment Info -->
            <div style="margin-bottom: 24px;">
              <h3 style="color: #1A1A1A; font-size: 16px; font-weight: bold; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 1px;">Phương thức thanh toán</h3>
              ${paymentInfo}
            </div>

            <!-- Total -->
            <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin-bottom: 24px;">
              <div style="display: flex; justify-content: space-between; margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px solid #ddd;">
                <span style="color: #666; font-size: 14px;">Tạm tính:</span>
                <span style="color: #1A1A1A; font-weight: bold; font-size: 14px;">${order.itemsPrice.toLocaleString('vi-VN')}₫</span>
              </div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px solid #ddd;">
                <span style="color: #666; font-size: 14px;">Phí vận chuyển:</span>
                <span style="color: #1A1A1A; font-weight: bold; font-size: 14px;">Miễn phí</span>
              </div>
              <div style="display: flex; justify-content: space-between; padding-top: 12px; border-top: 2px solid #1A1A1A;">
                <span style="color: #1A1A1A; font-weight: bold; font-size: 18px; text-transform: uppercase; letter-spacing: 1px;">Tổng cộng:</span>
                <span style="color: #CC0000; font-weight: bold; font-size: 24px;">${order.totalPrice.toLocaleString('vi-VN')}₫</span>
              </div>
            </div>

            <!-- Footer -->
            <div style="text-align: center; padding-top: 24px; border-top: 1px solid #eee; color: #999; font-size: 12px;">
              <p style="margin: 0 0 8px 0;">Cảm ơn bạn đã mua sắm tại Reetro!</p>
              <p style="margin: 0;">Chúng tôi sẽ xử lý đơn hàng của bạn trong thời gian sớm nhất.</p>
              <p style="margin: 16px 0 0 0; font-size: 11px; color: #ccc;">
                Nếu có bất kỳ thắc mắc nào, vui lòng liên hệ với chúng tôi qua email hoặc hotline.
              </p>
            </div>
          </div>
        </body>
        </html>
      `
    });

    console.log(`✅ Email đã được gửi thành công đến ${order.shippingAddress.email}`);
  } catch (error) {
    console.error('❌ Lỗi gửi email:', error);
    throw error;
  }
};

export default sendOrderEmail;