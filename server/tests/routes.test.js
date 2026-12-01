import { describe, it, before, after, afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import app from '../app.js';
import Brand from '../models/brand.js';
import Product from '../models/product.js';
import generateToken from '../utils/generateToken.js';


describe('HTTP Server Routes - Integration Tests', () => {
  let server;
  let baseUrl;


  before(async () => {
    // מבטל המתנה של 10 שניות ל-MongoDB בזמן בדיקות
    mongoose.set('bufferCommands', false);


    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = 'http://127.0.0.1:' + port;
        resolve();
      });
    });
  });


  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });


  afterEach(() => {
    mock.restoreAll();
  });


  it('GET / should return 200 and server health message', async () => {
    const res = await fetch(baseUrl + '/');
    const text = await res.text();


    assert.equal(res.status, 200);
    assert.equal(text, 'Server and MongoDB are running successfully!');
  });


  it('GET /api/brands should return 200 and list of brands', async () => {
    const fakeBrands = [{ _id: '1', name: 'Nike' }, { _id: '2', name: 'Zara' }];
    mock.method(Brand, 'find', async () => fakeBrands);


    const res = await fetch(baseUrl + '/api/brands');
    const data = await res.json();


    assert.equal(res.status, 200);
    assert.deepEqual(data, fakeBrands);
  });


  it('POST /api/brands without token should return 401 Unauthorized', async () => {
    const res = await fetch(baseUrl + '/api/brands', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'New Brand' })
    });


    assert.equal(res.status, 401);
  });


  it('POST /api/brands with regular user role should return 403 Forbidden', async () => {
    const userToken = generateToken('user123', 'user');


    const res = await fetch(baseUrl + '/api/brands', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + userToken
      },
      body: JSON.stringify({ name: 'New Brand' })
    });


    assert.equal(res.status, 403);
  });


  it('POST /api/brands with creator token and invalid body should return 400 (Joi validation)', async () => {
    const creatorToken = generateToken('creator123', 'creator');


    const res = await fetch(baseUrl + '/api/brands', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + creatorToken
      },
      body: JSON.stringify({ name: '' })
    });


    assert.equal(res.status, 400);
  });


  it('POST /api/brands with creator token and valid body should return 201 Created', async () => {
    const creatorToken = generateToken('creator123', 'creator');
    const createdBrand = { _id: '507f1f77bcf86cd799439011', name: 'Mango', country: 'Spain' };
    mock.method(Brand.prototype, 'save', async () => createdBrand);


    const res = await fetch(baseUrl + '/api/brands', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + creatorToken
      },
      body: JSON.stringify({ name: 'Mango', country: 'Spain' })
    });
    const data = await res.json();


    assert.equal(res.status, 201);
    assert.deepEqual(data, createdBrand);
  });


  it('DELETE /api/products/:id with creator role (not admin) should return 403 Forbidden', async () => {
    const creatorToken = generateToken('creator123', 'creator');


    const res = await fetch(baseUrl + '/api/products/507f1f77bcf86cd799439011', {
      method: 'DELETE',
      headers: {
        'Authorization': 'Bearer ' + creatorToken
      }
    });


    assert.equal(res.status, 403);
  });


  it('DELETE /api/products/:id with admin role should return 204 No Content', async () => {
    const adminToken = generateToken('admin123', 'admin');
    mock.method(Product, 'findByIdAndDelete', async () => ({ _id: '507f1f77bcf86cd799439011' }));


    const res = await fetch(baseUrl + '/api/products/507f1f77bcf86cd799439011', {
      method: 'DELETE',
      headers: {
        'Authorization': 'Bearer ' + adminToken
      }
    });


    assert.equal(res.status, 204);
  });
});