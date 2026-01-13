
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { Order, CartItem } from '../../AuthPage/types';
import axiosClient from '../../utils/axiosClient';

interface OrderState {
  orders: Order[];
  currentOrder: Order | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  orderCalculation: { itemsPrice: number; totalPrice: number } | null;
  isCalculating: boolean;
  paymentUrl: string | null;
}

const initialState: OrderState = {
  orders: [],
  currentOrder: null,
  status: 'idle',
  error: null,
  orderCalculation: null,
  isCalculating: false,
  paymentUrl: null
};

export const createOrder = createAsyncThunk<Order, any>(
  'order/createOrder',
  async (orderData, { rejectWithValue }) => {
    try {
      const response: any = await axiosClient.post('/order/create', orderData);
      if (response.status === 'OK') return response.data;
      return rejectWithValue(response.message || 'Lỗi không xác định');
    } catch (error: any) { 
      return rejectWithValue(error.response?.data?.message || 'Lỗi hệ thống khi tạo đơn hàng'); 
    }
  }
);

export const deleteOrder = createAsyncThunk<string, string>(
    'order/deleteOrder',
    async (orderId, { rejectWithValue }) => {
        try {
            const response: any = await axiosClient.delete(`/order/delete/${orderId}`);
            if (response.status === 'OK') return orderId;
            return rejectWithValue(response.message);
        } catch (error: any) { return rejectWithValue(error.message); }
    }
);

export const cancelOrder = createAsyncThunk<Order, { orderId: string, reason: string }>(
  'order/cancelOrder',
  async ({ orderId, reason }, { rejectWithValue }) => {
    try {
      const response: any = await axiosClient.put(`/order/cancel-order/${orderId}`, { reason });
      if (response.status === 'OK') return response.data;
      return rejectWithValue(response.message);
    } catch (error: any) { 
      return rejectWithValue(error.response?.data?.message || error.message); 
    }
  }
);

export const fetchUserOrders = createAsyncThunk<Order[], string>(
  'order/fetchUserOrders',
  async (userId, { rejectWithValue }) => {
    try {
      const response: any = await axiosClient.get(`/order/get-all-order/${userId}`);
      if (response.status === 'OK') return response.data;
      return rejectWithValue(response.message);
    } catch (error: any) { return rejectWithValue('Lỗi tải đơn hàng'); }
  }
);

export const fetchAllOrders = createAsyncThunk<Order[], void>(
    'order/fetchAllOrders',
    async (_, { rejectWithValue }) => {
      try {
        const response: any = await axiosClient.get('/order/get-all-order');
        if (response.status === 'OK') return response.data;
        return rejectWithValue(response.message);
      } catch (error: any) { return rejectWithValue('Lỗi tải danh sách'); }
    }
);

export const updateOrderStatus = createAsyncThunk<Order, { orderId: string, status: string, reason?: string }>(
    'order/updateStatus',
    async ({ orderId, status, reason }, { rejectWithValue }) => {
        try {
            const response: any = await axiosClient.put(`/order/update-status/${orderId}`, { status, reason });
            if (response.status === 'OK') return response.data;
            return rejectWithValue(response.message);
        } catch (error: any) { return rejectWithValue(error.message); }
    }
);

export const updateShippingAddress = createAsyncThunk<Order, { orderId: string, addressData: any }>(
  'order/updateShippingAddress',
  async ({ orderId, addressData }, { rejectWithValue }) => {
    try {
      const response: any = await axiosClient.put(`/order/update-shipping/${orderId}`, addressData);
      if (response.status === 'OK') return response.data;
      return rejectWithValue(response.message);
    } catch (error: any) { return rejectWithValue(error.message); }
  }
);

export const computeOrder = createAsyncThunk<{ itemsPrice: number; totalPrice: number }, CartItem[]>(
  'order/compute',
  async (cartItems, { rejectWithValue }) => {
    try {
      const payload = { 
        orderItems: cartItems.map(i => ({ 
            product: i.id || (i as any)._id, 
            amount: i.quantity 
        })) 
      };
      const response: any = await axiosClient.post('/order/compute', payload);
      if (response.status === 'OK') return response.data;
      return rejectWithValue(response.message);
    } catch (error: any) { return rejectWithValue(error.message); }
  }
);

export const createPaymentUrl = createAsyncThunk<string, { orderId: string, amount: number }>(
    'order/createPaymentUrl',
    async ({ orderId, amount }, { rejectWithValue }) => {
        try {
            const response: any = await axiosClient.post('/order/create_payment_url', { orderId, amount });
            if (response.status === 'OK') return response.url;
            return rejectWithValue(response.message);
        } catch (error: any) { return rejectWithValue(error.message); }
    }
);

export const capturePayPalOrder = createAsyncThunk<Order, { orderID: string, finalOrderData: any }>(
  'order/capturePayPalOrder',
  async ({ orderID, finalOrderData }, { rejectWithValue }) => {
    try {
      const response: any = await axiosClient.post('/order/capture-paypal-order', { orderID, finalOrderData });
      if (response.status === 'OK') return response.data;
      return rejectWithValue(response.message);
    } catch (error: any) {
      return rejectWithValue(error.message || 'Lỗi xử lý thanh toán PayPal');
    }
  }
);

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    resetOrderStatus: (state) => {
      state.status = 'idle';
      state.error = null;
      state.paymentUrl = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.currentOrder = action.payload;
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      .addCase(deleteOrder.fulfilled, (state, action) => {
          state.orders = state.orders.filter(o => o._id !== action.payload);
      })
      .addCase(cancelOrder.fulfilled, (state, action) => {
          const index = state.orders.findIndex(o => o._id === action.payload._id);
          if (index !== -1) {
              state.orders[index] = action.payload;
          }
      })
      .addCase(fetchUserOrders.fulfilled, (state, action) => { state.orders = action.payload; })
      .addCase(fetchAllOrders.fulfilled, (state, action) => { state.orders = action.payload; })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
          const index = state.orders.findIndex(o => o._id === action.payload._id);
          if (index !== -1) {
              state.orders[index] = action.payload;
          }
      })
      .addCase(updateShippingAddress.fulfilled, (state, action) => {
          const index = state.orders.findIndex(o => o._id === action.payload._id);
          if (index !== -1) {
              state.orders[index] = action.payload;
          }
      })
      .addCase(computeOrder.pending, (state) => {
          state.isCalculating = true;
      })
      .addCase(computeOrder.fulfilled, (state, action) => { 
          state.orderCalculation = action.payload; 
          state.isCalculating = false;
      })
      .addCase(computeOrder.rejected, (state) => {
          state.isCalculating = false;
      })
      .addCase(createPaymentUrl.fulfilled, (state, action) => { state.paymentUrl = action.payload; })
      .addCase(capturePayPalOrder.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(capturePayPalOrder.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.currentOrder = action.payload;
      })
      .addCase(capturePayPalOrder.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      });
  },
});

export const { resetOrderStatus } = orderSlice.actions;
export default orderSlice.reducer;
