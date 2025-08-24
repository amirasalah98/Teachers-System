const express=require('express')
const router= express.Router()
const controllers=require('../controllers/teachers')
const auth=require('../controllers/auth')
const protectMiddleware=require('../middleware/auth')
const { body } = require('express-validator');

router.get('/',controllers.getTeachers)
router.get('/signup',[
    body('email').isEmail().withMessage('Please enter a valid email.').normalizeEmail(),
    body('password').isLength({min:6}).withMessage('Password must be at least 6 characters.'),
     body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Passwords do not match.');
      }
      return true;
    })
],auth.getSignup)
router.post('/signup',auth.postSignup)
router.get('/login',auth.getLogin)
router.post('/login',auth.postLogin)
router.get('/profile',protectMiddleware,auth.getProfile)
router.get('/logout',auth.logout)
// router.post('/login',auth.postlogin)
module.exports=router