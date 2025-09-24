const express = require('express');
require('ejs');
const dbCon = require('./app/config/dbCon');
require('dotenv').config();
const session = require('express-session');
const flash = require('connect-flash');
const methodOverride = require('method-override');
const cookieParser = require('cookie-parser');
const path = require('path');
const jwt = require('jsonwebtoken');

const app = express();
dbCon();

app.use(cookieParser());
app.use(session({
    secret: 'secret',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));
app.use(flash());
app.use((req, res, next) => {
    res.locals.success_msg = req.flash('success_msg');
    res.locals.error_msg = req.flash('error_msg');
    next();
});

app.set('view engine', 'ejs');
app.set('views', 'views');

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use("/", express.static('public'));
app.use('/uploads', express.static(path.join(__dirname, '/uploads')));
app.use(methodOverride('_method'));

app.use((req, res, next) => {
    const token = req.cookies.Token;
    if (token) {
        jwt.verify(token, process.env.JWT_SECRET, (err, decodedUser) => {
            if (err) {
                req.user = null;
                res.locals.user = null;
            } else {
                req.user = decodedUser;
                res.locals.user = decodedUser;
            }
            next();
        });
    } else {
        req.user = null;
        res.locals.user = null;
        next();
    }
});

const authRouter = require('./app/router/authRoute');
app.use(authRouter);
const productRouter = require('./app/router/productRoute');
app.use('/products', productRouter)

const port = 3008;
app.listen(port, () => {
    console.log('Server started on port 3008')
});