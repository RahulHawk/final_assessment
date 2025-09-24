const Category = require('../model/categoryModel');
const { categorySchema } = require('../helper/validation');

const generateSlug = (name) => name.toString().toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');

class CategoryController {
    async getCategories(req, res) {
        try {
            const categories = await Category.find({ isDeleted: false });
            res.render('admin/categories', { title: 'Manage Categories', categories });
        } catch (err) {
            console.error(err);
            req.flash('error_msg', 'Could not fetch categories.');
            res.redirect('/admin');
        }
    }

    async createCategory(req, res) {
        try {
            const { error } = categorySchema.validate(req.body);
            if (error) {
                req.flash('error_msg', error.details[0].message);
                return res.redirect('/products/admin/category');
            }
            const { name } = req.body;
            const slug = generateSlug(name);
            const category = new Category({ name, slug });
            await category.save();
            req.flash('success_msg', 'Category created successfully.');
            res.redirect('/products/admin/category');
        } catch (err) {
            console.error(err);
            req.flash('error_msg', 'Failed to create category. Name might already exist.');
            res.redirect('/products/admin/category');
        }
    }

    async editCategory(req, res) {
        try {
            const category = await Category.findById(req.params.id);
            if (!category) {
                req.flash('error_msg', 'Category not found.');
                return res.redirect('/products/admin/category');
            }
            res.render('admin/category-form', { title: 'Edit Category', category });
        } catch (err) {
            console.error(err);
            req.flash('error_msg', 'Could not fetch category.');
            res.redirect('/products/admin/category');
        }
    }

    async updateCategory(req, res) {
        try {
            const { error } = categorySchema.validate(req.body);
            if (error) {
                req.flash('error_msg', error.details[0].message);
                return res.redirect(`/products/admin/category/edit/${req.params.id}`);
            }
            const { name } = req.body;
            const slug = generateSlug(name);
            await Category.findByIdAndUpdate(req.params.id, { name, slug });
            req.flash('success_msg', 'Category updated successfully.');
            res.redirect('/products/admin/category');
        } catch (err) {
            console.error(err);
            req.flash('error_msg', 'Failed to update category. Name might already exist.');
            res.redirect(`/products/admin/category/edit/${req.params.id}`);
        }
    }

    async deleteCategory(req, res) {
        try {
            await Category.findByIdAndUpdate(req.params.id, { isDeleted: true });
            req.flash('success_msg', 'Category deleted successfully.');
            res.redirect('/products/admin/category');
        } catch (err) {
            console.error(err);
            req.flash('error_msg', 'Failed to delete category.');
            res.redirect('/products/admin/category');
        }
    }
}

module.exports = new CategoryController();