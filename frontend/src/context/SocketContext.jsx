import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from './AuthContext'

const SocketContext = createContext(null)

export function SocketProvider({ children }) {
    const { user } = useAuth()
    const [socket, setSocket] = useState(null)

    useEffect(() => {
        //only connect if user is logged in
        if (!user) return

        //create socket connection
        const newSocket = io('http://localhost:3000', { withCredentials: true })
        setSocket(newSocket)

        //cleanup when user logs out or component unmounts
        return () => {
            newSocket.disconnect()
        }
    }, [user]) //re-runs when user changes

    return (
        <SocketContext.Provider value={{ socket }}>
            {children}
        </SocketContext.Provider>
    )
}

export function useSocket() {
    return useContext(SocketContext)
}