import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { Navbar, Nav, Container, Button } from 'react-bootstrap'
import { Link } from 'react-router-dom'

function NavBar() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    const handleLogout = async () => {
        await logout()
        navigate('/login')
    }

    return (
        <Navbar bg="dark" data-bs-theme="dark">
            <Container>
                <Navbar.Brand>Conference Connect</Navbar.Brand>
                <Nav className="me-auto">
                    <Nav.Link as={Link} to="/dashboard">Dashboard</Nav.Link>
                    <Nav.Link as={Link} to="/mySchedule">My Schedule</Nav.Link>
                    <Nav.Link as={Link} to="/activeSessions">Active Sessions</Nav.Link>
                </Nav>
                <Nav>
                    <Navbar.Text className="me-3">
                        {user?.username}
                    </Navbar.Text>
                    <Button variant="outline-light" size="sm" onClick={handleLogout}>
                        Logout
                    </Button>
                </Nav>
            </Container>
        </Navbar>
    )
}

export default NavBar