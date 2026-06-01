import { useState, useEffect } from 'react'
import { Container, Row, Col, Card, Button, Badge } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useSocket } from '../context/SocketContext'

function ActiveSessionsPage() {
    const [activeRooms, setActiveRooms] = useState([])
    const [sessions, setSessions] = useState([])
    const { socket } = useSocket()
    const navigate = useNavigate()

    // fetch active rooms on page load
    useEffect(() => {
        axios.get('http://localhost:3000/api/activeRooms', { withCredentials: true })
            .then(res => setActiveRooms(res.data))
            .catch(err => console.log(err))
    }, [])

    //fetch all sessions to get titles
    useEffect(() => {
        axios.get('http://localhost:3000/api/sessions', {withCredentials: true})
            .then(res => setSessions(res.data))
            .catch(err => console.log(err))
    }, [])

    // update in real time when rooms change
    useEffect(() => {
        if (!socket) return

        socket.on('active:rooms', (rooms) => {
            setActiveRooms(rooms)
        })

        return () => {
            socket.off('active:rooms')
        }
    }, [socket])

    return (
        <Container className="mt-4">
            <h2>Active Sessions</h2>
            {activeRooms.length === 0 ? (
                <p>No active sessions right now. Join a session from the dashboard!</p>
            ) : (
                <Row xs={1} md={2} lg={3} className="g-3">
                    {activeRooms.map((room, index) => {
                        const sessionInfo = sessions.find(s => s.id === room.sessionId)
                        return (
                            <Col key={index}>
                                <Card>
                                    <Card.Body>
                                        <Card.Title>{sessionInfo ? sessionInfo.title : room.sessionId}</Card.Title>
                                        <Badge bg="success" className="mb-2">
                                            {room.participantCount} participants
                                        </Badge>
                                        <div>
                                            <Button 
                                                variant="primary" 
                                                size="sm"
                                                onClick={() => navigate(`/live/${room.sessionId}`)}
                                            >
                                                Join Room
                                            </Button>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                        )
                    })}
                </Row>
            )}
        </Container>
    )
}

export default ActiveSessionsPage