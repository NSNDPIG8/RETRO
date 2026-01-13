
import { ReactNode } from 'react';

export interface Product {
  id: number | string; // Allow string for MongoDB _id
  _id?: string;
  name: string;
  category: string;
  type?: string; 
  price: number;
  originalPrice?: number;
  discount?: number; 
  rating?: number; 
  image: string;
  hoverImage?: string; 
  images?: string[]; 
  description: string;
  careInstructions?: string; 
  sizes: string[];
  isNew?: boolean;
  isBestSeller?: boolean;
  stock?: number;
  countInStock?: number; 
}

export interface CartItem extends Product {
  quantity: number;
  selectedSize: string;
}

export interface BlogPost {
  id: number;
  title: string;
  excerpt: string;
  content: string[]; 
  date: string;
  image: string;
  author: string;
  tags: string[];
}

export interface User {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  avatar: string;
  phone?: string;
  isAdmin?: boolean;
  password?: string;
}

export interface ShippingAddress {
  fullName: string;
  address: string;
  city: string;
  phone: string;
  email: string;
}

export interface Order {
  _id: string; // MongoDB ID
  id?: string; // Optional legacy ID
  user: string; // User ID
  orderItems: {
    name: string;
    amount: number;
    image: string;
    price: number;
    product: string; // Product ID
    selectedSize?: string; 
  }[];
  shippingAddress: ShippingAddress;
  paymentMethod: string;
  itemsPrice: number;
  totalPrice: number;
  isPaid: boolean;
  paidAt?: string;
  isDelivered: boolean;
  deliveredAt?: string;
  status: 'pending' | 'shipping' | 'completed' | 'cancelled' | 'failed';
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
  transactionId?: string;
}

export type SortOption = 'newest' | 'price-asc' | 'price-desc';
