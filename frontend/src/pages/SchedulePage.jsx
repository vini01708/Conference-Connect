import { Container, Row, Col, Card, Button, Badge } from 'react-bootstrap'
import { useSchedule } from '../context/ScheduleContext'
import { useNavigate } from 'react-router-dom'

function SchedulePage() {
    const { schedule, removeFromSchedule } = useSchedule()
    const navigate = useNavigate()

    return (
        <Container className="mt-4">
            <h2>My Schedule</h2>

            {schedule.length === 0 ? (
                <p>You haven't added any sessions yet. Go to the dashboard to add some!</p>
            ) : (
                <Row xs={1} md={2} lg={3} className="g-3">
                    {schedule.map(session => (
                        <Col key={session.id}>
                            <Card className="h-100">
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
                                    <Button variant="outline-danger" size="sm" onClick={() => removeFromSchedule(session.id)}>
                                        Remove
                                    </Button>
                                </Card.Footer>
                            </Card>
                        </Col>
                    ))}
                </Row>
            )}
        </Container>
    )
}

export default SchedulePage