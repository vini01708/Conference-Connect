import { useState } from 'react'
import { Container, Form, Button, Alert } from 'react-bootstrap'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function LoginPage() {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')

    const navigate = useNavigate()

    const { login } = useAuth()

    const handleLinkedInLogin = () => {
        window.location.href = 'http://localhost:3000/auth/linkedin'
    }
    const handleLogin = async (e) => {
        e.preventDefault()

        try {
            //wait for the response before doing anything else, basically pauses until 
            //login response is back
            const response = await axios.post('http://localhost:3000/api/login', {
                username: username,
                password: password,
            }, { withCredentials: true })
            //tells axios to send and recieve cookies, session won't be saved if not
        
        //response.data.user is basically where axios recieves the object, then checks the JSON body
        //with success messsage, then narrows it down to user object information with .user
        login(response.data.user)
        //console.log('Login success:', response.data)
        navigate('/dashboard')
        //redirect to dashboard after login is successful

        } catch (err) {
            setError('Invalid username or password')
        }

        //console.log('Username:', username)
        //console.log('Password:', password)
    }

    return (
        <Container style={{ maxWidth: '400px', marginTop: '100px' }}>
            <h2>Conference Connect</h2>
            <p>Sign in to your account</p>

            {/* displays the err that is caught in try catch on the page at this spot
            //if login is unsuccessful */}
            {error && <Alert variant="danger">{error}</Alert>}

            <Form onSubmit={handleLogin}>
                <Form.Group className="mb-3">
                    <Form.Label>Username</Form.Label>
                    <Form.Control
                        type="text"
                        placeholder="Enter username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />
                </Form.Group>

                <Form.Group className="mb-3">
                    <Form.Label>Password</Form.Label>
                    <Form.Control
                        type="password"
                        placeholder="Enter password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </Form.Group>

                <Button type="submit" variant="primary" className="w-100">
                    Sign In
                </Button>
            </Form>
            
            <p>Use LinkedIn to Sign in</p>
            <Button variant="primary" className="w-100 mb-3" onClick={handleLinkedInLogin}>
                    Sign In with LinkedIn
            </Button>
        </Container>
    )
}

export default LoginPage;