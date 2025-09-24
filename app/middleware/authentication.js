const jwt = require('jsonwebtoken');

const userAuthCheck = (req, res, next) => {
    const token = req.cookies?.Token;

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        console.error('Invalid JWT:', err.message);
        res.clearCookie('Token');
        req.user = null;
        return res.redirect('/login');
    }
};

module.exports = userAuthCheck;
