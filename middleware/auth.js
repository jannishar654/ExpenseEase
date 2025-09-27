// middleware/auth.js

function ensureAuthenticated(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }
    req.flash('error', 'You must be signed in first!');
    res.redirect('/login');
}

module.exports = { ensureAuthenticated };
