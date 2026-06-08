import { body, param, validationResult } from 'express-validator';

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array().map((e) => e.msg).join(', '),
    });
  }
  next();
};

const passwordRules = body('password')
  .isLength({ min: 8 })
  .withMessage('Password must be at least 8 characters')
  .matches(/[A-Z]/)
  .withMessage('Password must contain an uppercase letter')
  .matches(/[0-9]/)
  .withMessage('Password must contain a number');

export const registerValidation = [
  body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
  body('email').isEmail().withMessage('Valid email required'),
  passwordRules,
  validate,
];

export const loginValidation = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required'),
  validate,
];

export const forgotPasswordValidation = [
  body('email').isEmail().withMessage('Valid email required'),
  validate,
];

export const resetPasswordValidation = [
  param('token').notEmpty(),
  passwordRules,
  validate,
];

export const problemValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('leetcodeNumber').isInt({ min: 1 }).withMessage('Valid LeetCode number required'),
  body('difficulty').isIn(['Easy', 'Medium', 'Hard']).withMessage('Invalid difficulty'),
  validate,
];

export const revisionValidation = [
  body('quality').optional().isInt({ min: 1, max: 5 }),
  body('timeTaken').optional().isInt({ min: 0 }),
  validate,
];
