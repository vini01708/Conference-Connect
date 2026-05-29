import { useState, useEffect } from 'react'
import { Container, Row, Col, Card, Button, Badge } from 'react-bootstrap'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { useSchedule } from '../context/ScheduleContext'
import { useNavigate } from 'react-router-dom'

function DashboardPage() {
    const { user, logout } = useAuth()
    const { addToSchedule, isInSchedule } = useSchedule()
    const navigate = useNavigate()
    const [sessions, setSessions] = useState([])

    // fetch sessions from backend when page loads
    useEffect(() => {
        axios.get('http://localhost:3000/api/sessions', { withCredentials: true })
            .then(res => setSessions(res.data))
            .catch(err => console.log(err))
            .catch(err => console.log('Sessions error:', err))
    }, [])

    const handleLogout = async () => {
        await logout()
        navigate('/login')
    }

    return (
        <Container className="mt-4">
            <h2>Conference Sessions</h2>
                <Row xs={1} md={2} lg={3} className="g-2">
                    {sessions.map(session => (
                        <Col key={session.id}>
                            <Card border="primary" className="h-100">
                                <Card.Body>
                                    <Badge bg="success" className="mb-2">{session.category}</Badge>
                                    <Card.Title>{session.title}</Card.Title>
                                    <Card.Subtitle className="mb-2 text-muted">
                                        {session.speaker}
                                    </Card.Subtitle>
                                    <Card.Text>{session.description}</Card.Text>
                                    <p><strong>Time:</strong> {session.time}</p>
                                </Card.Body>
                                <Card.Footer className="d-flex gap-2">
                                    <Button variant="primary" size="sm" onClick={() => navigate(`/live/${session.id}`)}>
                                        Join Live
                                    </Button>
                                    <Button 
                                        variant={isInSchedule(session.id) ? "success" : "outline-secondary"} 
                                        size="sm" 
                                        onClick={() => addToSchedule(session)}
                                    >
                                        {isInSchedule(session.id) ? "Added to My Schedule" : "Add to My Schedule"}
                                    </Button>
                                </Card.Footer>
                            </Card>
                        </Col>
                    ))}
                </Row>
        </Container>
    )
}

export default DashboardPage