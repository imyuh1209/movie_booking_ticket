// Load environment variables
require('dotenv').config();

const { User } = require('../models');
const bcrypt = require('bcryptjs');

const seedAdmin = async () => {
  try {
    // Kiểm tra xem admin đã tồn tại chưa
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@movieticket.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin123!';

    const existingAdmin = await User.findOne({
      where: { email: adminEmail }
    });

    if (existingAdmin) {
      console.log('Admin account already exists');
      return;
    }

    // Tạo tài khoản admin mặc định
    const adminData = {
      name: 'Administrator',
      email: adminEmail,
      password: adminPassword, // Sẽ được mã hóa tự động bởi User model hook
      phone: '0123456789',
      avatar: 'admin-avatar.jpg',
      role: 'admin'
    };

    const admin = await User.create(adminData);
    console.log('Default admin account created successfully:');
    console.log('Email:', adminEmail);
    console.log('Password:', adminPassword);
    console.log('Admin ID:', admin.id);

  } catch (error) {
    console.error('Error creating admin account:', error);
  }
};

module.exports = seedAdmin;

// Chạy seeder nếu file được gọi trực tiếp
if (require.main === module) {
  const { sequelize } = require('../models');
  
  sequelize.authenticate()
    .then(() => {
      console.log('Database connected successfully');
      return seedAdmin();
    })
    .then(() => {
      console.log('Seeding completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Error:', error);
      process.exit(1);
    });
}