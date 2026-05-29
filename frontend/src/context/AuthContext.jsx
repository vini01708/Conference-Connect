import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

//https://react.dev/reference/react/createContext#createcontext
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null) //tracks the logged in user
    const [loading, setLoading] = useState(true) //tracks if app is still loading

    //when app loads, check if user is already logged in
    useEffect(() => {
        axios.get('http://localhost:3000/api/user', { withCredentials: true })
            .then(res => setUser(res.data.user))
            .catch(() => setUser(null))
            .finally(() => setLoading(false))
    }, [])

    const login = (userData) => {
        setUser(userData)
    }

    const logout = async () => {
        await axios.post('http://localhost:3000/api/logout', {}, { withCredentials: true })
        setUser(null)
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

//custom hook so any component can access auth easily
export function useAuth() {
    return useContext(AuthContext)
}