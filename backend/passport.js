const LocalStrategy = require('passport-local').Strategy;
//const LinkedInStrategy = require('passport-linkedin-oauth2').Strategy;
require('dotenv').config();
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

        /*
    //https://www.passportjs.org/packages/passport-linkedin-oauth2/
    passport.use(new LinkedInStrategy({
        //https://stackoverflow.com/questions/63958771/how-can-i-set-environment-variables-in-my-javascript-file-rather-than-the-comman
        clientID: process.env.LINKEDIN_CLIENT_ID,
        clientSecret: process.env.LINKEDIN_CLIENT_SECRET,
        callbackURL: process.env.LINKEDIN_CALLBACK_URL,
        scope: ['openid', 'profile', 'email'],
        state: true,
        profileURL: 'https://api.linkedin.com/v2/userinfo',
    }, function(accessToken, refreshToken, profile, done) {
        //profile contains the LinkedIn user's info
        const user = {
            id: profile.id,
            username: profile.displayName,
            photo: profile.photos?.[0]?.value || null,
            email: profile.emails?.[0]?.value || null,
            provider: 'linkedin'
        }
        return done(null, user);
    }));*/

   /* passport.use(new LinkedInStrategy({
        clientID: process.env.LINKEDIN_CLIENT_ID,
        clientSecret: process.env.LINKEDIN_CLIENT_SECRET,
        callbackURL: process.env.LINKEDIN_CALLBACK_URL,
        scope: ['openid', 'profile', 'email'],
        state: true,
        profileURL: 'https://api.linkedin.com/v2/userinfo',
    }, async function(accessToken, refreshToken, profile, done) {
        try {
            // manually fetch profile using access token
            const response = await fetch('https://api.linkedin.com/v2/userinfo', {
                headers: { Authorization: `Bearer ${accessToken}` }
            })
            const data = await response.json()
            
            const user = {
                id: data.sub,
                username: data.name,
                photo: data.picture || null,
                email: data.email || null,
                provider: 'linkedin'
            }
            return done(null, user)
        } catch(err) {
            return done(err)
        }
    }));*/


    passport.serializeUser((user, done) => {
        //done(null, user.id); only stores the ID
        done(null, JSON.stringify(user));
        //stores the user as a JSON string, works for both local and linkedIn users
    });

    /*passport.deserializeUser((id, done) => {
        const user = users.find(u => {
            return u.id === id;
        });
        done(null, user);
    });*/

    passport.deserializeUser(function(str, done) {
        done(null, JSON.parse(str));
    })
};
    