/**
 * Test Setup and Configuration
 * 
 * This file configures the test environment and provides common utilities
 * for all test files.
 */

const { db } = require('../src/config');

// Set test environment
process.env.NODE_ENV = 'test';

// Global test timeout
jest.setTimeout(10000);

// Setup before all tests
beforeAll(async () => {
  // Database connection should already be established
  console.log('Test suite started');
});

// Cleanup after all tests
afterAll(async () => {
  // Close database connections
  await db.end();
  console.log('Test suite completed');
});

// Helper function to create test user token
const generateTestToken = (userId, role) => {
  const jwt = require('jsonwebtoken');
  return jwt.sign(
    { id: userId, role },
    process.env.JWT_ACCESS_TOKEN_SECRET || 'test_secret',
    { expiresIn: '15m' }
  );
};

// Helper function to generate CSRF token
const generateTestCSRFToken = () => {
  const crypto = require('crypto');
  return crypto.randomBytes(32).toString('hex');
};

module.exports = {
  generateTestToken,
  generateTestCSRFToken,
};
