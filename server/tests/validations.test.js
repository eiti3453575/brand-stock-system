import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { brandSchema } from '../validations/brandValidation.js';
import { productSchema } from '../validations/productValidation.js';
import { registerSchema, loginSchema } from '../validations/userValidation.js';


describe('Joi Validation Schemas - Unit Tests', () => {
  
  // ==================== brandSchema ====================
  describe('brandSchema', () => {
    it('should validate a valid brand and trim whitespace', () => {
      const input = {
        name: '  Nike  ',
        description: '  Sportswear brand  ',
        country: 'USA'
      };
      const { error, value } = brandSchema.validate(input);
      assert.equal(error, undefined);
      assert.equal(value.name, 'Nike');
      assert.equal(value.description, 'Sportswear brand');
    });


    it('should allow optional fields to be omitted or empty strings', () => {
      const { error } = brandSchema.validate({ name: 'Adidas', description: '', country: '' });
      assert.equal(error, undefined);
    });


    it('should fail when brand name is missing or empty', () => {
      const missingRes = brandSchema.validate({});
      assert.ok(missingRes.error);
      assert.equal(missingRes.error.details[0].message, 'שם המותג הוא שדה חובה');


      const emptyRes = brandSchema.validate({ name: '   ' });
      assert.ok(emptyRes.error);
      assert.equal(emptyRes.error.details[0].message, 'שם המותג הוא שדה חובה');
    });
  });


  // ==================== productSchema ====================
  describe('productSchema', () => {
    const validBrandId = '507f1f77bcf86cd799439011';


    it('should validate a valid product with stockItems', () => {
      const input = {
        name: 'Air Max',
        price: 450,
        brand: validBrandId,
        stockItems: [
          { size: '42', color: 'Black', quantity: 10 },
          { size: '43', color: 'White', quantity: 0 }
        ]
      };
      const { error, value } = productSchema.validate(input);
      assert.equal(error, undefined);
      assert.equal(value.stockItems.length, 2);
    });


    it('should fail when price is negative', () => {
      const { error } = productSchema.validate({
        name: 'Air Max',
        price: -10,
        brand: validBrandId
      });
      assert.ok(error);
      assert.equal(error.details[0].message, 'מחיר לא יכול להיות שלילי');
    });


    it('should fail when brand ID is not a 24-character hex string', () => {
      const shortIdRes = productSchema.validate({
        name: 'Air Max',
        price: 100,
        brand: '12345'
      });
      assert.ok(shortIdRes.error);
      assert.equal(shortIdRes.error.details[0].message, 'מזהה מותג לא תקין');


      const nonHexRes = productSchema.validate({
        name: 'Air Max',
        price: 100,
        brand: 'zzzzzzzzzzzzzzzzzzzzzzzz'
      });
      assert.ok(nonHexRes.error);
    });


    it('should fail when stockItem has negative quantity or missing size', () => {
      const { error } = productSchema.validate({
        name: 'Air Max',
        price: 100,
        brand: validBrandId,
        stockItems: [{ size: '42', color: 'Red', quantity: -5 }]
      });
      assert.ok(error);
    });
  });


  // ==================== userValidation (register & login) ====================
  describe('userValidation', () => {
    it('should validate valid registration data and lowercase email', () => {
      const input = {
        name: '  Mimi  ',
        email: '  MIMI@Example.COM  ',
        password: 'password123'
      };
      const { error, value } = registerSchema.validate(input);
      assert.equal(error, undefined);
      assert.equal(value.name, 'Mimi');
      assert.equal(value.email, 'mimi@example.com');
    });


    it('should fail registration when email is invalid or password is under 6 characters', () => {
      const badEmail = registerSchema.validate({
        name: 'Mimi',
        email: 'not-an-email',
        password: 'password123'
      });
      assert.ok(badEmail.error);
      assert.equal(badEmail.error.details[0].message, 'כתובת אימייל לא תקינה');


      const shortPass = registerSchema.validate({
        name: 'Mimi',
        email: 'mimi@example.com',
        password: '12345'
      });
      assert.ok(shortPass.error);
      assert.equal(shortPass.error.details[0].message, 'הסיסמה חייבת להכיל לפחות 6 תווים');
    });


    it('should validate valid login data and reject missing password', () => {
      const validLogin = loginSchema.validate({
        email: 'mimi@example.com',
        password: 'secret'
      });
      assert.equal(validLogin.error, undefined);


      const missingPass = loginSchema.validate({
        email: 'mimi@example.com'
      });
      assert.ok(missingPass.error);
      assert.equal(missingPass.error.details[0].message, 'סיסמה היא שדה חובה');
    });
  });
});