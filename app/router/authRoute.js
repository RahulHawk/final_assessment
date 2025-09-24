const express = require('express');
const authController = require('../controller/adminController');
const userAuthCheck = require('../middleware/authentication');
const adminOnly = require('../middleware/authorization');
const router = express.Router();

router.get('/login',authController.loginPage);
router.get('/register',authController.registerPage);
router.post('/user/register',authController.userRegister);
router.post('/user/login',authController.userLogin);
router.get('/user/logout',userAuthCheck,authController.userLogout);

router.get('/',authController.getDashboard);

module.exports = router;