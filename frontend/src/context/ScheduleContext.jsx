import { createContext, useContext, useState } from 'react'

const ScheduleContext = createContext(null)

export function ScheduleProvider({ children }) {
    const [schedule, setSchedule] = useState([])

    const addToSchedule = (session) => {
        //check if session has already been added to my schedule
        const alreadyAdded = schedule.find(s => s.id === session.id)
        if(alreadyAdded) 
            return
        setSchedule([...schedule, session])
    }

    //returns array that can be used for rendering in Schedule page
    const removeFromSchedule = (sessionId) => {
        setSchedule(schedule.filter(s => s.id !== sessionId))
    }

    //returns boolean
    const isInSchedule = (sessionId) => {
        return schedule.some(s => s.id === sessionId)
    }

    return (
        <ScheduleContext.Provider value={{ schedule, addToSchedule, removeFromSchedule, isInSchedule }}>
            {children}
        </ScheduleContext.Provider>
    )
}

export function useSchedule() {
    return useContext(ScheduleContext)
}

//export function is very similar to export default
//default only exports one main thing per file
//function exports multiple things from one file
