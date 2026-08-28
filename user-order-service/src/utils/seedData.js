const bcrypt = require('bcryptjs');
const JsonStorage = require('./jsonStorage');

const userStorage = new JsonStorage('users.json');
const addressStorage = new JsonStorage('addresses.json');
const orderStorage = new JsonStorage('orders.json');
const orderItemStorage = new JsonStorage('order-items.json');
const cartStorage = new JsonStorage('carts.json');

async function seedUserData() {
  const users = await userStorage.getAll();
  if (users.length === 0) {
    console.log('Seeding users data...');
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('admin123', salt);
    const customerPassword = await bcrypt.hash('password123', salt);

    const initialUsers = [
      {
        id: 'usr_admin_01',
        name: 'Alex Rivera (Admin)',
        email: 'admin@shopvibe.com',
        passwordHash: adminPassword,
        phone: '+1 (555) 019-2834',
        role: 'ADMIN',
        createdAt: '2025-01-01T10:00:00.000Z',
        updatedAt: '2025-01-01T10:00:00.000Z',
      },
      {
        id: 'usr_cust_01',
        name: 'Sarah Johnson',
        email: 'sarah@example.com',
        passwordHash: customerPassword,
        phone: '+1 (555) 123-4567',
        role: 'CUSTOMER',
        createdAt: '2025-01-05T12:30:00.000Z',
        updatedAt: '2025-01-05T12:30:00.000Z',
      },
      {
        id: 'usr_cust_02',
        name: 'Michael Chang',
        email: 'michael@example.com',
        passwordHash: customerPassword,
        phone: '+1 (555) 234-5678',
        role: 'CUSTOMER',
        createdAt: '2025-01-08T14:15:00.000Z',
        updatedAt: '2025-01-08T14:15:00.000Z',
      },
      {
        id: 'usr_cust_03',
        name: 'Emma Watson',
        email: 'emma@example.com',
        passwordHash: customerPassword,
        phone: '+1 (555) 345-6789',
        role: 'CUSTOMER',
        createdAt: '2025-01-12T09:45:00.000Z',
        updatedAt: '2025-01-12T09:45:00.000Z',
      },
      {
        id: 'usr_cust_04',
        name: 'David Miller',
        email: 'david@example.com',
        passwordHash: customerPassword,
        phone: '+1 (555) 456-7890',
        role: 'CUSTOMER',
        createdAt: '2025-01-15T16:20:00.000Z',
        updatedAt: '2025-01-15T16:20:00.000Z',
      },
      {
        id: 'usr_cust_05',
        name: 'Olivia Martinez',
        email: 'olivia@example.com',
        passwordHash: customerPassword,
        phone: '+1 (555) 567-8901',
        role: 'CUSTOMER',
        createdAt: '2025-01-20T11:10:00.000Z',
        updatedAt: '2025-01-20T11:10:00.000Z',
      },
    ];
    await userStorage.saveAll(initialUsers);

    // Seed Addresses
    const initialAddresses = [
      {
        id: 'addr_01',
        userId: 'usr_cust_01',
        fullName: 'Sarah Johnson',
        phone: '+1 (555) 123-4567',
        street: '742 Evergreen Terrace',
        city: 'Springfield',
        state: 'Oregon',
        pincode: '97477',
        isDefault: true,
        createdAt: '2025-01-05T12:35:00.000Z',
        updatedAt: '2025-01-05T12:35:00.000Z',
      },
      {
        id: 'addr_02',
        userId: 'usr_cust_02',
        fullName: 'Michael Chang',
        phone: '+1 (555) 234-5678',
        street: '120 Broadway Ave, Suite 400',
        city: 'New York',
        state: 'New York',
        pincode: '10005',
        isDefault: true,
        createdAt: '2025-01-08T14:20:00.000Z',
        updatedAt: '2025-01-08T14:20:00.000Z',
      },
      {
        id: 'addr_03',
        userId: 'usr_cust_03',
        fullName: 'Emma Watson',
        phone: '+1 (555) 345-6789',
        street: '55 Ocean Boulevard',
        city: 'Santa Monica',
        state: 'California',
        pincode: '90401',
        isDefault: true,
        createdAt: '2025-01-12T09:50:00.000Z',
        updatedAt: '2025-01-12T09:50:00.000Z',
      },
    ];
    await addressStorage.saveAll(initialAddresses);

    // Seed Initial Sample Orders
    const initialOrders = [
      {
        id: 'ord_1001',
        userId: 'usr_cust_01',
        customerName: 'Sarah Johnson',
        customerEmail: 'sarah@example.com',
        customerPhone: '+1 (555) 123-4567',
        shippingAddress: {
          street: '742 Evergreen Terrace',
          city: 'Springfield',
          state: 'Oregon',
          pincode: '97477',
        },
        paymentMethod: 'Mock Online Payment (UPI / Card)',
        paymentStatus: 'Paid',
        orderStatus: 'Delivered',
        subtotal: 399.98,
        discount: 20.0,
        deliveryCharge: 0.0,
        totalAmount: 379.98,
        createdAt: '2025-01-15T14:20:00.000Z',
        updatedAt: '2025-01-18T16:00:00.000Z',
      },
      {
        id: 'ord_1002',
        userId: 'usr_cust_02',
        customerName: 'Michael Chang',
        customerEmail: 'michael@example.com',
        customerPhone: '+1 (555) 234-5678',
        shippingAddress: {
          street: '120 Broadway Ave, Suite 400',
          city: 'New York',
          state: 'New York',
          pincode: '10005',
        },
        paymentMethod: 'Cash on Delivery',
        paymentStatus: 'Pending',
        orderStatus: 'Shipped',
        subtotal: 149.99,
        discount: 0.0,
        deliveryCharge: 15.0,
        totalAmount: 164.99,
        createdAt: '2025-01-22T09:30:00.000Z',
        updatedAt: '2025-01-23T11:00:00.000Z',
      },
      {
        id: 'ord_1003',
        userId: 'usr_cust_03',
        customerName: 'Emma Watson',
        customerEmail: 'emma@example.com',
        customerPhone: '+1 (555) 345-6789',
        shippingAddress: {
          street: '55 Ocean Boulevard',
          city: 'Santa Monica',
          state: 'California',
          pincode: '90401',
        },
        paymentMethod: 'Mock Online Payment (UPI / Card)',
        paymentStatus: 'Paid',
        orderStatus: 'Confirmed',
        subtotal: 89.99,
        discount: 10.0,
        deliveryCharge: 5.0,
        totalAmount: 84.99,
        createdAt: '2025-01-25T17:45:00.000Z',
        updatedAt: '2025-01-25T18:00:00.000Z',
      },
    ];
    await orderStorage.saveAll(initialOrders);

    const initialOrderItems = [
      {
        id: 'item_01',
        orderId: 'ord_1001',
        productId: 'prod_01',
        productName: 'Sony WH-1000XM5 Wireless Headphones',
        brand: 'Sony',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
        price: 349.99,
        quantity: 1,
        totalPrice: 349.99,
      },
      {
        id: 'item_02',
        orderId: 'ord_1001',
        productId: 'prod_12',
        productName: 'Nike Air Zoom Pegasus 40',
        brand: 'Nike',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80',
        price: 49.99,
        quantity: 1,
        totalPrice: 49.99,
      },
      {
        id: 'item_03',
        orderId: 'ord_1002',
        productId: 'prod_04',
        productName: 'Apple Watch Series 9',
        brand: 'Apple',
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
        price: 149.99,
        quantity: 1,
        totalPrice: 149.99,
      },
      {
        id: 'item_04',
        orderId: 'ord_1003',
        productId: 'prod_08',
        productName: 'Levi\'s Men\'s Premium Denim Jacket',
        brand: 'Levi\'s',
        image: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600&auto=format&fit=crop&q=80',
        price: 89.99,
        quantity: 1,
        totalPrice: 89.99,
      },
    ];
    await orderItemStorage.saveAll(initialOrderItems);

    // Initialize empty carts file
    await cartStorage.saveAll([]);
    console.log('User and order seed data initialized successfully.');
  }
}

module.exports = seedUserData;
