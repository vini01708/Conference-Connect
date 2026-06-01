import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap'
import { useSocket } from '../context/SocketContext'
import { useAuth } from '../context/AuthContext'
import axios from 'axios'

function LiveRoomPage() {
    const { sessionId } = useParams()
    const { socket } = useSocket()
    const { user } = useAuth()
    const navigate = useNavigate()

    const [sessionInfo, setSessionInfo] = useState(null)
    const [messages, setMessages] = useState([])
    const [participants, setParticipants] = useState([])
    const [messageInput, setMessageInput] = useState('')
    const messagesEndRef = useRef(null)

    useEffect(() => {
        axios.get('http://localhost:3000/api/sessions', { withCredentials: true })
            .then(res => {
                const found = res.data.find(s => s.id === sessionId)
                setSessionInfo(found)
            })
            .catch(err => console.log(err))
    }, [sessionId])

    useEffect(() => {
        if (!socket) return

        //join the room
        socket.emit('room:join', { sessionId, user })

        //listen for chat history
        socket.on('room:history', (history) => {
            setMessages(history)
        })

        //listen for new messages
        socket.on('room:message', (message) => {
            setMessages(prev => [...prev, message])
        })

        //listen for participant updates
        socket.on('room:participants', (updatedParticipants) => {
            setParticipants(updatedParticipants)
        })

        //listen for notifications
        socket.on('room:notification', (notification) => {
            setMessages(prev => [...prev, { 
                isNotification: true, 
                message: notification 
            }])
        })

        //leave room when navigating away
        return () => {
            socket.emit('room:leave', { sessionId })
            socket.off('room:history')
            socket.off('room:message')
            socket.off('room:participants')
            socket.off('room:notification')
        }
    }, [socket, sessionId])

    const sendMessage = (e) => {
        e.preventDefault()
        if (!messageInput.trim()) return
        socket.emit('room:message', { sessionId, message: messageInput })
        setMessageInput('')
    }

    return (
        <Container className="mt-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h2>Live Session: {sessionInfo ? sessionInfo.title : sessionId}</h2>
                <Button variant="outline-danger" onClick={() => navigate('/dashboard')}>
                    Leave Room
                </Button>
            </div>

            <Row>
                {/* Chat Panel */}
                <Col md={8}>
                    <Card>
                        <Card.Header>Live Chat</Card.Header>
                        <Card.Body style={{ height: '400px', overflowY: 'auto' }}>
                            {messages.map((msg, index) => (
                                <div key={index} className="mb-2">
                                    {msg.isNotification ? (
                                        <div className="text-center text-muted">
                                            <small>{msg.message}</small>
                                        </div>
                                    ) : (
                                        <div>
                                            <strong>{msg.username}</strong>
                                            <small className="text-muted ms-2">{msg.timestamp}</small>
                                            <div>{msg.message}</div>
                                        </div>
                                    )}
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </Card.Body>
                        <Card.Footer>
                            <Form onSubmit={sendMessage} className="d-flex gap-2">
                                <Form.Control
                                    type="text"
                                    placeholder="Type a message..."
                                    value={messageInput}
                                    onChange={(e) => setMessageInput(e.target.value)}
                                />
                                <Button type="submit" variant="primary">Send</Button>
                            </Form>
                        </Card.Footer>
                    </Card>
                </Col>

                {/* Participants Panel */}
                <Col md={4}>
                    <Card>
                        <Card.Header>Participants List </Card.Header>
                        <Card.Body>
                            {participants.map((p, index) => (
                                <p key={index} className="mb-1"> {p.username}</p>
                            ))}
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    )
}

export default LiveRoomPage