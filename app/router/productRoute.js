const express = require('express');
const productController = require('../controller/productController');
const categoryController = require('../controller/categoryController');
const userAuthCheck = require('../middleware/authentication');
const adminOnly = require('../middleware/authorization');
const upload = require('../helper/upload');
const router = express.Router();

router.use(userAuthCheck, adminOnly);
router.get('/admin', productController.getProducts);
router.post('/create', upload.single('image'), productController.createProducts);
router.get('/edit/:id', productController.editProduct);
router.post('/update/:id', upload.single('image'), productController.updateProduct);
router.get('/delete/:id', productController.deleteProduct);

router.post('/category/create', categoryController.createCategory);
router.get('/admin/category', categoryController.getCategories);
router.get('/category/edit/:id', categoryController.editCategory);
router.post('/category/update/:id', categoryController.updateCategory);
router.get('/category/delete/:id', categoryController.deleteCategory);

module.exports = router;