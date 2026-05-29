const LocalStrategy = require('passport-local').Strategy;

//create an array of users to test logins
const users = [
    { id: 1, username: 'Vini', password: 'vini1234'},
    { id: 2, username: 'Kallam', password: 'Kallam1234'},
    { id: 3, username: '22933890', password: '22933890'},
];

module.exports = function(passport) {
    //tell passport how to log someone in
    passport.use(new LocalStrategy((username, password, done) => {
            //look for user in the array
            const user = users.find(u => {
                return u.username === username && u.password === password;
            });

            if (!user) {
                return done(null, false, { message: 'Invalid credentials' });
            }

            return done(null, user);
        }));

    passport.serializeUser((user, done) => {
        done(null, user.id);
    });

    passport.deserializeUser((id, done) => {
        const user = users.find(u => {
            return u.id === id;
        });
        done(null, user);
    });
};
    