const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
//connects react frontend connect with the backend since they run on different ports
//npm install express cors (dependent package downloaded to use)
const cors = require('cors');
const session = require('express-session');
const passport = require('passport');
const axios = require('axios')
require('dotenv').config();

const configurePassport = require('./passport');
const { isAuthenticated } = require('./middleware');
const { conferenceSessions } = require('./sessions');
const { setUpSocket, getActiveRooms } = require('./socket');

const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: 'http://localhost:5173',
    credentials: true
  }
});

// Enable CORS for all origins, all directed pages that are rendered
app.use(cors({ origin: 'http://localhost:5173', credentials: true}));
//lets express read JSON request bodies
app.use(express.json());

app.use(session({
  secret: 'mySecret',
  resave: false,
  saveUninitialized: false,
}));

app.use(passport.initialize());
app.use(passport.session());
configurePassport(passport);

/* Doesn't work since the LinkedIn api stuff seems to have updated after 2023 and it became outdated
//redirect to linkedin
app.get('/auth/linkedin', passport.authenticate('linkedin'));

//linkedin callback
app.get('/linkedin',
  passport.authenticate('linkedin', { failureRedirect: 'http://localhost:5173/login?error=true' }),
  function(req, res) {
    res.redirect('http://localhost:5173/dashboard');
  }
)*/

//redirect to LinkedIn login page
app.get('/auth/linkedin', (req, res) => {
    const params = new URLSearchParams({
        response_type: 'code',
        //https://stackoverflow.com/questions/63958771/how-can-i-set-environment-variables-in-my-javascript-file-rather-than-the-comman
        client_id: process.env.LINKEDIN_CLIENT_ID,
        redirect_uri: process.env.LINKEDIN_CALLBACK_URL,
        scope: 'openid profile email',
        state: 'random'
    })
    res.redirect(`https://www.linkedin.com/oauth/v2/authorization?${params}`)
})


//https://stackoverflow.com/questions/78407513/internaloautherror-failed-to-fetch-user-profile-with-passport-js-linkedin-strat
//helper function to get access token from LinkedIn
const getAccessToken = async (code) => {
    try {
        const config = {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            params: {
                grant_type: 'authorization_code',
                code: code,
                client_id: process.env.LINKEDIN_CLIENT_ID,
                client_secret: process.env.LINKEDIN_CLIENT_SECRET,
                redirect_uri: process.env.LINKEDIN_CALLBACK_URL,
            }
        }
        const response = await axios.post('https://www.linkedin.com/oauth/v2/accessToken', null, config)
        return response.data
    } catch (error) {
        console.error('Error getting access token:', error)
    }
}

//helper function to get user info from LinkedIn
const getUserInfo = async (token) => {
    try {
        const config = {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        }
        const response = await axios.get('https://api.linkedin.com/v2/userinfo', config)
        return response.data
    } catch (error) {
        console.error('Error getting user info:', error)
    }
}

//LinkedIn callback route
app.get('/linkedin', async (req, res) => {
    try {
        const code = req.query.code

        const accessData = await getAccessToken(code)
        const userInfo = await getUserInfo(accessData.access_token)

        const user = {
            id: userInfo.sub,
            username: userInfo.name,
            photo: userInfo.picture || null,
            email: userInfo.email || null,
            provider: 'linkedin'
        }

        req.login(user, (err) => {
            if (err) {
                console.log('Login error:', err)
                return res.redirect('http://localhost:5173/login?error=true')
            }
            res.redirect('http://localhost:5173/dashboard')
        })

    } catch(err) {
        console.log('LinkedIn callback error:', err)
        res.redirect('http://localhost:5173/login?error=true')
    }
})

app.post('/api/login', passport.authenticate('local'), (req, res) => {
  res.json({ success: true, user: req.user});
});

// Dummy API route
app.get('/api/user', isAuthenticated, (req, res) => {
  //req = incoming request (contains headers, body, params etc)
  //res = the message back to the client
  res.json({ user: req.user });
});

app.get('/api/sessions', isAuthenticated, (req, res) => {
  //res.json({ message: 'Here are your conference sessions' });
  res.json(conferenceSessions);
  //renders the hardcoded conference sessions
});

app.post('/api/logout', (req, res) => {
  req.logout(() => {
    res.json({ success: true });
  });
});

app.get('/api/activeRooms', isAuthenticated, (req, res) => {
    res.json(getActiveRooms())
})

setUpSocket(io);

//https://socket.io/docs/v3/server-initialization/
const PORT = 3000;
httpServer.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});