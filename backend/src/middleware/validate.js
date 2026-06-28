import { validationResult } from 'express-validator';
import { AppError } from '../utils/errorHandler.js';

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const message = errors.array().map((e) => e.msg).join(', ');
    throw new AppError(message, 400);
  }
  next();
};

export const registerValidation = [
  body('fullName').trim().notEmpty().withMessage('Full name is required'),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('phone').trim().notEmpty().withMessage('Phone number is required'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase, and number'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) throw new Error('Passwords do not match');
    return true;
  }),
  body('role')
    .optional()
    .isIn(['organizer', 'volunteer', 'donor'])
    .withMessage('Invalid role selection'),
];

export const loginValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

export const campaignValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('address').trim().notEmpty().withMessage('Address is required'),
  body('district').trim().notEmpty().withMessage('District is required'),
  body('province').trim().notEmpty().withMessage('Province is required'),
  body('latitude').isFloat().withMessage('Valid latitude is required'),
  body('longitude').isFloat().withMessage('Valid longitude is required'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('startTime').notEmpty().withMessage('Start time is required'),
  body('endTime')
    .notEmpty()
    .withMessage('End time is required')
    .custom((value, { req }) => {
      if (!req.body.startTime || value <= req.body.startTime) {
        throw new Error('End time must be later than start time');
      }
      return true;
    }),
  body('requiredVolunteers').isInt({ min: 1 }).withMessage('Required volunteers must be at least 1'),
];

export const donationValidation = [
  body('type').isIn(['monetary', 'material']).withMessage('Invalid donation type'),
  body('campaign').notEmpty().withMessage('Campaign is required'),
  body('amount')
    .if(body('type').equals('monetary'))
    .isFloat({ min: 1 })
    .withMessage('Amount must be at least 1'),
  body('materialName')
    .if(body('type').equals('material'))
    .notEmpty()
    .withMessage('Material name is required'),
  body('quantity')
    .if(body('type').equals('material'))
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
];

import { body } from 'express-validator';
