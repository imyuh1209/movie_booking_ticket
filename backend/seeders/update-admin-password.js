require('dotenv').config({ override: true });
const { User, sequelize } = require('../models');

const updateAdminPassword = async () => {
  const email = process.env.ADMIN_EMAIL || 'admin@gmail.com';
  const fallbackEmail = 'admin@movieticket.com';
  const newPassword = process.env.ADMIN_PASSWORD || '12345678';

  try {
    await sequelize.authenticate();
    console.log('Database connected');

    let user = await User.scope('withPassword').findOne({ where: { email } });
    if (!user) {
      user = await User.scope('withPassword').findOne({ where: { email: fallbackEmail } });
    }

    if (!user) {
      console.log('Admin user not found. Creating new admin...');
      const created = await User.create({
        name: 'Administrator',
        email,
        password: newPassword,
        phone: '0123456789',
        avatar: 'admin-avatar.jpg',
        role: 'admin'
      });
      console.log('Admin created:', created.email);
      return;
    }

    user.password = newPassword;
    await user.save();
    console.log('Admin password updated for:', user.email);
  } catch (err) {
    console.error('Error updating admin password:', err.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
};

if (require.main === module) {
  updateAdminPassword().then(() => {
    console.log('Done');
    process.exit(0);
  }).catch((e) => {
    console.error(e);
    process.exit(1);
  });
}