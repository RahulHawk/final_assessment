const Product = require('../model/productModel');
const Category = require('../model/categoryModel');
const { productSchema } = require('../helper/validation');
const fs = require('fs');
const path = require('path');

class ProductController {
    async getProducts(req, res) {
        try {
            const products = await Product.find({ isDeleted: false }).populate('category');
            const categories = await Category.find({ isDeleted: false });
            res.render('admin/products', { title: 'Manage Products', products, categories });
        } catch (err) {
            console.error(err);
            req.flash('error_msg', 'Error fetching products.');
            res.redirect('/admin');
        }
    }

    async createProducts(req, res) {
        try {
            const { error } = productSchema.validate(req.body);
            if (error) {
                req.flash('error_msg', error.details[0].message);
                return res.redirect('/products/admin');
            }
            if (!req.file) {
                req.flash('error_msg', 'Product image is required.');
                return res.redirect('/products/admin');
            }
            const { title, description, category } = req.body;
            const image = req.file.filename;

            const newProduct = new Product({ title, description, category, image });
            await newProduct.save();
            req.flash('success_msg', 'Product created successfully!');
            res.redirect('/products/admin');
        } catch (err) {
            console.error(err);
            req.flash('error_msg', 'Error creating product.');
            res.redirect('/products/admin');
        }
    }

    async editProduct(req, res) {
        try {
            const product = await Product.findById(req.params.id);
            const categories = await Category.find({ isDeleted: false });
            if (!product) {
                req.flash('error_msg', 'Product not found.');
                return res.redirect('/products/admin');
            }
            res.render('admin/product-form', { title: 'Edit Product', product, categories });
        } catch (err) {
            console.error(err);
            req.flash('error_msg', 'Error fetching product.');
            res.redirect('/products/admin');
        }
    }

    async updateProduct(req, res) {
        try {
            const { error } = productSchema.validate(req.body);
            if (error) {
                req.flash('error_msg', error.details[0].message);
                return res.redirect(`/products/edit/${req.params.id}`);
            }
            const { title, description, category } = req.body;
            const updateData = { title, description, category };

            const product = await Product.findById(req.params.id);
            if (!product) {
                req.flash('error_msg', 'Product not found.');
                return res.redirect('/products/admin');
            }
            if (req.file) {
                const oldImagePath = path.join(__dirname, '..', '..', 'uploads', product.image);
                if (fs.existsSync(oldImagePath)) {
                    fs.unlinkSync(oldImagePath);
                }
                updateData.image = req.file.filename;
            }

            await Product.findByIdAndUpdate(req.params.id, updateData);
            req.flash('success_msg', 'Product updated successfully!');
            res.redirect('/products/admin');
        } catch (err) {
            console.error(err);
            req.flash('error_msg', 'Failed to update product.');
            res.redirect(`/products/edit/${req.params.id}`);
        }
    }

    async deleteProduct(req, res) {
        try {
            const product = await Product.findById(req.params.id);
            if (!product) {
                req.flash('error_msg', 'Product not found.');
                return res.redirect('/products/admin');
            }

            await Product.findByIdAndUpdate(req.params.id, { isDeleted: true });
            req.flash('success_msg', 'Product deleted successfully.');
            res.redirect('/products/admin');
        } catch (err) {
            console.error(err);
            req.flash('error_msg', 'Failed to delete product.');
            res.redirect('/products/admin');
        }
    }
}

module.exports = new ProductController();