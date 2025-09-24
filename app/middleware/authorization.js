const adminOnly = (req, res, next) => {
  const user = req.user;

  if ( user.role !== 'admin') {
    return res.status(403).render('permission-denied', {
      title: 'Permission Denied',
      user: user || null
    });
  }

  next();
};

module.exports = adminOnly;