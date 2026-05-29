//https://youtu.be/ZKEqqIO7n-k?si=v2aY3hSxjr_IH1oS

//this is in-memory storage for rooms, so when server restarts, the rooms are reset
//no database required
const rooms = {}

//get or create a room
function getRoom(sessionId) {
    if (!rooms[sessionId]) {
        rooms[sessionId] = {
            participants: [],
            chatHistory: []
        }
    }
    return rooms[sessionId]
};

function setUpSocket(io) {
    io.on('connection', socket => {
        console.log('User connected:', socket.id);

        //keep track of which room and user this socket belongs to
        let currentRoom = null
        let currentUser = null

        //user joins a room
        socket.on('room:join', ({ sessionId, user }) => {
            //leave current room if user is already in one first
            if (currentRoom) 
            {
                socket.leave(currentRoom)
                const room = getRoom(currentRoom)
                room.participants = room.participants.filter(p => p.socketId !== socket.id)
                io.to(currentRoom).emit('room:participants', room.participants)
                io.to(currentRoom).emit('room:notification', `${currentUser.username} left the session`)
                io.emit('active:rooms', getActiveRooms())
            }

            currentRoom = sessionId
            currentUser = user
            socket.join(sessionId)

            const room = getRoom(sessionId)

            room.participants.push({ socketId: socket.id, username: user.username })
            io.emit('active:rooms', getActiveRooms())

            //send chat history to the user who just joined
            socket.emit('room:history', room.chatHistory)

            //send updated participant list to everyone in room
            io.to(sessionId).emit('room:participants', room.participants)

            //notify everyone someone joined
            socket.to(sessionId).emit('room:notification', `${user.username} joined the session`)
            console.log(`${user.username} joined session ${sessionId}`)
        });

        socket.on('room:message', ({ sessionId, message }) => {
            const room = getRoom(sessionId)

            const newMessage = {
                username: currentUser.username,
                message: message,
                timestamp: new Date().toLocaleTimeString()
            }

            //save to chat history
            room.chatHistory.push(newMessage)

            //send to everyone in the room
            io.to(sessionId).emit('room:message', newMessage)
        });

        //user deliberately leaves a room
        socket.on('room:leave', ({ sessionId }) => {
            socket.leave(sessionId)
            const room = getRoom(sessionId)
            room.participants = room.participants.filter(p => p.socketId !== socket.id)
            io.to(sessionId).emit('room:participants', room.participants)
            io.emit('active:rooms', getActiveRooms())
            socket.to(sessionId).emit('room:notification', `${currentUser.username} left the session`)
            currentRoom = null
            currentUser = null
        });

        //user disconnects
        //even when the user accidentally leaves the room by closing the browser they are just part of the participant list
        //since they didn't click to leave the room
        socket.on('disconnect', () => {
        if(currentRoom && currentUser) {
            const room = getRoom(currentRoom)
            room.participants = room.participants.filter(p => p.socketId !== socket.id)
            io.to(currentRoom).emit('room:participants', room.participants)
            io.emit('active:rooms', getActiveRooms())
            socket.to(currentRoom).emit('room:notification', `${currentUser.username} left the room`)
        }
        console.log('User disconnected:', socket.id)
        });
    });
};

function getActiveRooms() {
    return Object.entries(rooms)
        .filter(([, room]) => room.participants.length > 0)
        .map(([sessionId, room]) => ({
            sessionId,
            participantCount: room.participants.length
        }))
};

module.exports = { setUpSocket, getActiveRooms };