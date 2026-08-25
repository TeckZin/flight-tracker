import { useEffect } from "react"
import Button from "../components/Button"
import { checkHealth, getFlightFromAirport } from "../api/flights"

function Flights() {

    useEffect(() => {
        const fetchFlights = async () => {
            console.log('tryign')
            const flights = await getFlightFromAirport("BOS")
            const health = await checkHealth()
            console.log(health)


            console.log(flights)
        }

        fetchFlights()
    }, [])

    return (
        <div className="min-h-screen flex flex-row justify-between items-start bg-background p-10">

            <h1 className="font-display text-4xl text-primary">
                DEPARTURES
            </h1>

            <Button
                to="/"
                color="secondary"
                size="md"
            >
                Back
            </Button>

        </div>
    )
}

export default Flights
