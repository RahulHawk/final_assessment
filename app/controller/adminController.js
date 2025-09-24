const User = require('../model/adminModel');
const { HashedPassword, comparePassword } = require('../middleware/password');
const { registerSchema, loginSchema } = require('../helper/validation');
const jwt = require('jsonwebtoken');
const Product = require('../model/productModel');
const Category = require('../model/categoryModel');

class AdminController {
    async getDashboard(req, res) {
        try {
            const user = req.user;

            if (user && user.role === 'admin') {
                const productCount = await Product.countDocuments({ isDeleted: false });
                const categoryCount = await Category.countDocuments({ isDeleted: false });

                res.render('admin/dashboard', {
                    title: 'Admin Dashboard',
                    productCount: productCount,
                    categoryCount: categoryCount,
                    products: []
                });
            } else {
                const products = await Product.find({ isDeleted: false }).populate('category');

                res.render('admin/dashboard', {
                    title: 'Dashboard',
                    products: products
                });
            }
        } catch (err) {
            console.error(err);
            req.flash('error_msg', 'Could not load the dashboard.');
            res.redirect('/login');
        }
    }

    async registerPage(req, res) {
        try {
            res.render('auth/register', { title: 'Register' });
        } catch (err) {
            console.log(err);
        }
    }

    async userRegister(req, res) {
        try {
            const { error } = registerSchema.validate(req.body);
            if (error) {
                req.flash('error_msg', error.details[0].message);
                return res.redirect('/register');
            }
            const email = req.body.email;
            const existingUser = await User.findOne({ email });
            if (existingUser) {
                req.flash('error_msg', 'User already exists. Please login.');
                return res.redirect("/register");
            }
            const hashedPassword = await HashedPassword(req.body.password);
            const user = new User({
                name: req.body.name,
                email: req.body.email,
                password: hashedPassword,
            });
            await user.save();
            req.flash('success_msg', 'Registration successful. Please login.');
            res.redirect('/login');
        } catch (e) {
            console.log(e);
            req.flash('error_msg', 'An error occurred during registration.');
            res.redirect('/register');
        }
    }

    async loginPage(req, res) {
        try {
            res.render('auth/login', { title: 'Login' });
        } catch (err) {
            console.log(err);
        }
    }

    async userLogin(req, res) {
        try {
            const { error } = loginSchema.validate(req.body);
            if (error) {
                req.flash('error_msg', error.details[0].message);
                return res.redirect('/login');
            }

            const { email, password } = req.body;
            const user = await User.findOne({ email });
            if (!user) {
                req.flash('error_msg', 'Invalid credentials.');
                return res.redirect('/login');
            }

            const isMatch = comparePassword(password, user.password);
            if (!isMatch) {
                req.flash('error_msg', 'Invalid credentials.');
                return res.redirect('/login');
            }

            const token = jwt.sign(
                { id: user._id, name: user.name, role: user.role },
                process.env.JWT_SECRET,
                { expiresIn: '1d' }
            );

            res.cookie('Token', token, { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });
            res.redirect('/');
        } catch (e) {
            console.log(e);
            req.flash('error_msg', 'An error occurred during login.');
            res.redirect('/login');
        }
    }

    async userLogout(req, res) {
        res.clearCookie('Token');
        req.flash('success_msg', 'You have been logged out.');
        res.redirect('/login');
    }
}

module.exports = new AdminController();