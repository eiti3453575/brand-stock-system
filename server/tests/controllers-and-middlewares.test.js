import { describe, it, afterEach, before } from 'node:test';
import assert from 'node:assert/strict';
import { mock } from 'node:test';
import { env } from '../config/env.js';
import Brand from '../models/brand.js';
import Product from '../models/product.js';
import User from '../models/user.js';
import {
  getAllBrands,
  getBrandById,
  createBrand,
  deleteBrand
} from '../controllers/brandControllers.js';
import {
  createProduct,
  deleteProduct
} from '../controllers/productControllers.js';
import {
  register,
  login
} from '../controllers/userControllers.js';
import { protect } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/roleMiddleware.js';
import generateToken from '../utils/generateToken.js';


// פונקציית עזר ליצירת אובייקט res מדומה לבדיקת Controllers
const createMockRes = () => {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    },
    send(data) {
      this.body = data;
      return this;
    }
  };
  return res;
};


describe('Controllers & Middlewares (with DB Mocks) - Unit Tests', () => {
  before(() => {
    // מוודאים שיש מפתח JWT מוגדר גם כשהבדיקות רצות בלי קובץ .env
    if (!env.JWT_SECRET) {
      env.JWT_SECRET = 'test_secret_key_12345';
    }
  });


  afterEach(() => {
    // איפוס כל ה-Mocks אחרי כל בדיקה כדי שלא ישפיעו זו על זו
    mock.restoreAll();
  });


  // ==================== Brand Controllers ====================
  describe('Brand Controllers', () => {
    it('getAllBrands should return mocked brands list', async () => {
      const fakeBrands = [{ name: 'Nike' }, { name: 'Adidas' }];
      mock.method(Brand, 'find', async () => fakeBrands);


      const req = {};
      const res = createMockRes();
      await getAllBrands(req, res);


      assert.equal(res.statusCode, 200);
      assert.deepEqual(res.body, fakeBrands);
    });


    it('getBrandById should throw 404 AppError when brand does not exist', async () => {
      mock.method(Brand, 'findById', async () => null);


      const req = { params: { id: '507f1f77bcf86cd799439011' } };
      const res = createMockRes();


      await assert.rejects(
        async () => await getBrandById(req, res),
        (err) => err.statusCode === 404 && err.message === 'Brand not found'
      );
    });


    it('createBrand should save and return status 201 with new brand', async () => {
      const savedData = { _id: '123', name: 'Puma', country: 'Germany' };
      mock.method(Brand.prototype, 'save', async function () {
        return savedData;
      });


      const req = { body: { name: 'Puma', country: 'Germany' } };
      const res = createMockRes();
      await createBrand(req, res);


      assert.equal(res.statusCode, 201);
      assert.deepEqual(res.body, savedData);
    });


    it('deleteBrand should return status 204 when deleted successfully', async () => {
      mock.method(Brand, 'findByIdAndDelete', async () => ({ _id: '123' }));


      const req = { params: { id: '123' } };
      const res = createMockRes();
      await deleteBrand(req, res);


      assert.equal(res.statusCode, 204);
    });
  });


  // ==================== Product Controllers ====================
  describe('Product Controllers', () => {
    it('createProduct should throw 404 if referenced brand does not exist', async () => {
      mock.method(Brand, 'findById', async () => null);


      const req = {
        body: { name: 'Shoe', price: 200, brand: '507f1f77bcf86cd799439011' }
      };
      const res = createMockRes();


      await assert.rejects(
        async () => await createProduct(req, res),
        (err) => err.statusCode === 404 && err.message === 'המותג המבוקש לא נמצא במערכת'
      );
    });


    it('createProduct should create product with 201 when brand exists', async () => {
      mock.method(Brand, 'findById', async () => ({ _id: '507f1f77bcf86cd799439011', name: 'Nike' }));
      const savedProduct = { _id: '999', name: 'Shoe', price: 200 };
      mock.method(Product.prototype, 'save', async () => savedProduct);


      const req = {
        body: { name: 'Shoe', price: 200, brand: '507f1f77bcf86cd799439011' }
      };
      const res = createMockRes();
      await createProduct(req, res);


      assert.equal(res.statusCode, 201);
      assert.deepEqual(res.body, savedProduct);
    });


    it('deleteProduct should throw 404 when product is not found', async () => {
      mock.method(Product, 'findByIdAndDelete', async () => null);


      const req = { params: { id: '999' } };
      const res = createMockRes();


      await assert.rejects(
        async () => await deleteProduct(req, res),
        (err) => err.statusCode === 404 && err.message === 'Product not found'
      );
    });
  });


  // ==================== User Controllers (Auth) ====================
  describe('User Controllers', () => {
    it('register should throw 400 if email already exists', async () => {
      mock.method(User, 'findOne', async () => ({ email: 'mimi@test.com' }));


      const req = { body: { name: 'Mimi', email: 'mimi@test.com', password: 'password123' } };
      const res = createMockRes();


      await assert.rejects(
        async () => await register(req, res),
        (err) => err.statusCode === 400 && err.message === 'משתמש עם אימייל זה כבר קיים במערכת'
      );
    });


    it('register should return 201 with user info and JWT token', async () => {
      mock.method(User, 'findOne', async () => null);
      mock.method(User.prototype, 'save', async () => ({
        _id: 'user123',
        name: 'Mimi',
        email: 'mimi@test.com',
        role: 'user'
      }));


      const req = { body: { name: 'Mimi', email: 'mimi@test.com', password: 'password123' } };
      const res = createMockRes();
      await register(req, res);


      assert.equal(res.statusCode, 201);
      assert.equal(res.body.user.email, 'mimi@test.com');
      assert.ok(res.body.token);
    });


    it('login should throw 401 on wrong password', async () => {
      mock.method(User, 'findOne', async () => ({
        _id: 'user123',
        email: 'mimi@test.com',
        comparePassword: async () => false
      }));


      const req = { body: { email: 'mimi@test.com', password: 'wrongpassword' } };
      const res = createMockRes();


      await assert.rejects(
        async () => await login(req, res),
        (err) => err.statusCode === 401 && err.message === 'אימייל או סיסמה שגויים'
      );
    });
  });


  // ==================== Roles in JWT ====================
  describe('Roles in JWT', () => {
    it('login should return a token that carries the user role', async () => {
      mock.method(User, 'findOne', async () => ({
        _id: 'user123',
        name: 'Test',
        email: 'creator@test.com',
        role: 'creator',
        comparePassword: async () => true
      }));

      const res = createMockRes();
      await login({ body: { email: 'creator@test.com', password: 'password123' } }, res);

      const req = { headers: { authorization: 'Bearer ' + res.body.token } };
      protect(req, createMockRes(), () => {});
      assert.equal(req.user.role, 'creator');
    });

    it('a new user should get the "user" role by default', () => {
      const user = new User({ name: 'Test', email: 'new@test.com', password: 'password123' });
      assert.equal(user.role, 'user');
    });
  });


  // ==================== Auth & Role Middlewares ====================
  describe('Auth & Role Middlewares', () => {
    it('protect should attach req.user and call next() for valid token', () => {
      const token = generateToken('user123', 'creator');
      const req = { headers: { authorization: 'Bearer ' + token } };
      const res = createMockRes();
      let nextCalled = false;


      protect(req, res, () => {
        nextCalled = true;
      });


      assert.equal(nextCalled, true);
      assert.equal(req.user.id, 'user123');
      assert.equal(req.user.role, 'creator');
    });


    it('protect should throw 401 when Authorization header is missing', () => {
      const req = { headers: {} };
      const res = createMockRes();


      assert.throws(
        () => protect(req, res, () => {}),
        (err) => err.statusCode === 401
      );
    });


    it('authorizeRoles should throw 403 when user role is not allowed', () => {
      const middleware = authorizeRoles('admin', 'creator');
      const req = { user: { id: 'user123', role: 'user' } };
      const res = createMockRes();


      assert.throws(
        () => middleware(req, res, () => {}),
        (err) => err.statusCode === 403
      );
    });


    it('authorizeRoles should call next() when user role is allowed', () => {
      const middleware = authorizeRoles('admin', 'creator');
      const req = { user: { id: 'user123', role: 'admin' } };
      const res = createMockRes();
      let nextCalled = false;


      middleware(req, res, () => {
        nextCalled = true;
      });


      assert.equal(nextCalled, true);
    });
  });
});
