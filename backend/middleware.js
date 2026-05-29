//checks if user is logged in
//if yes, left them access the route
//if no, send back 401 error

function isAuthenticated(req, res, next) {
    if(req.isAuthenticated()) {
        return next(); //callback to express, let them access the page
    }
    res.status(401).json({ error: 'You must be logged in to access this'});
}

module.exports = { isAuthenticated };