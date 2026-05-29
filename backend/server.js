const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
//connects react frontend connect with the backend since they run on different ports
//npm install express cors (dependent package downloaded to use)
const cors = require('cors');
const session = require('express-session');
const passport = require('passport');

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