const { Sequelize } = require('sequelize');
const mysql = require('mysql2/promise');

// Treat placeholder password as not set to support local root without password
const effectivePassword =
  process.env.MYSQL_PASSWORD && process.env.MYSQL_PASSWORD !== 'your_password_here'
    ? process.env.MYSQL_PASSWORD
    : null;

const sequelize = new Sequelize(
  process.env.MYSQL_DB,
  process.env.MYSQL_USER || 'root',
  effectivePassword,
  {
    host: process.env.MYSQL_HOST || 'localhost',
    port: process.env.MYSQL_PORT || 3306,
    dialect: 'mysql',
    logging: false,
    define: {
      timestamps: true,
    },
  }
);

const connectDB = async () => {
  const host = process.env.MYSQL_HOST || 'localhost';
  const port = Number(process.env.MYSQL_PORT || 3306);
  const user = process.env.MYSQL_USER || 'root';
  const password = effectivePassword; // null means no password
  const database = process.env.MYSQL_DB;

  try {
    await sequelize.authenticate();
    console.log('MySQL Connected');
  } catch (error) {
    // Handle unknown database by creating it and retrying
    if (error && (error.code === 'ER_BAD_DB_ERROR' || /Unknown database/i.test(error.message))) {
      try {
        console.warn(`Database "${database}" not found. Creating...`);
        const conn = await mysql.createConnection({ host, port, user, password });
        await conn.query(
          `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
        );
        await conn.end();

        // Retry authenticate after creating database
        await sequelize.authenticate();
        console.log('MySQL Connected (database created)');
      } catch (createErr) {
        console.error('Failed to create database:', createErr.message);
        console.error('Please ensure MySQL credentials in .env are correct.');
        process.exit(1);
      }
    } else {
      console.error(`DB Error: ${error.message}`);
      console.error(
        'Check your .env MYSQL_* values. If root has no password, leave MYSQL_PASSWORD empty.'
      );
      process.exit(1);
    }
  }

  try {
    // Ensure models are loaded and sync
    const db = require('../models');
    await sequelize.sync();
    return db;
  } catch (syncErr) {
    console.error('Sequelize sync error:', syncErr.message);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };