import { axiosFlight } from "../service/http"


// -------------------------
// Health
// -------------------------

export const checkHealth = async () => {
    const response = await axiosFlight.get("/health")

    return response.data
}


// -------------------------
// Airport Flights
// -------------------------

export const getDeparturesFromAirport = async (
    airport: string
) => {
    const response = await axiosFlight.get(
        `/airports/${airport}/departures`
    )

    return response.data.departures
}


export const getFlightsPositions = async (
    params = {}
) => {

    const response =
        await axiosFlight.get(
            "/flights/positions",
            {
                params
            }
        )

    return response.data
}

export const getArrivalsFromAirport = async (
    airport: string
) => {
    const response = await axiosFlight.get(
        `/airports/${airport}/arrivals`
    )

    return response.data.arrivals
}


export const getScheduledDeparturesFromAirport = async (
    airport: string
) => {
    const response = await axiosFlight.get(
        `/airports/${airport}/scheduled-departures`
    )

    return response.data.scheduled_departures
}


export const getScheduledArrivalsFromAirport = async (
    airport: string
) => {
    const response = await axiosFlight.get(
        `/airports/${airport}/scheduled-arrivals`
    )

    return response.data.scheduled_arrivals
}


export const getAllFlightsFromAirport = async (
    airport: string
) => {
    const response = await axiosFlight.get(
        `/airports/${airport}/flights`
    )

    return response.data
}


// -------------------------
// Flight Lookup
// -------------------------

export const getFlightByNumber = async (
    ident: string
) => {
    const response = await axiosFlight.get(
        `/flights/${ident}`
    )

    return response.data.flights
}


export const getFlightPosition = async (
    flightId: string
) => {
    const response = await axiosFlight.get(
        `/flights/${flightId}/position`
    )

    return response.data
}


export const getFlightTrack = async (
    flightId: string
) => {
    const response = await axiosFlight.get(
        `/flights/${flightId}/track`
    )

    return response.data
}


export const getFlightRoute = async (
    flightId: string
) => {
    const response = await axiosFlight.get(
        `/flights/${flightId}/route`
    )

    return response.data
}


// -------------------------
// Airports
// -------------------------

export const getAirport = async (
    airport: string
) => {
    const response = await axiosFlight.get(
        `/airports/${airport}`
    )

    return response.data
}


export const getAirportDelays = async (
    airport: string
) => {
    const response = await axiosFlight.get(
        `/airports/${airport}/delays`
    )

    return response.data
}


export const getAirportFlightCounts = async (
    airport: string
) => {
    const response = await axiosFlight.get(
        `/airports/${airport}/counts`
    )

    return response.data
}


// -------------------------
// Airport-to-Airport
// -------------------------

export const getFlightsBetweenAirports = async (
    origin: string,
    destination: string
) => {
    const response = await axiosFlight.get(
        `/airports/${origin}/to/${destination}`
    )

    return response.data
}


// -------------------------
// Weather
// -------------------------

export const getAirportWeather = async (
    airport: string
) => {
    const response = await axiosFlight.get(
        `/airports/${airport}/weather`
    )

    return response.data
}


export const getAirportForecast = async (
    airport: string
) => {
    const response = await axiosFlight.get(
        `/airports/${airport}/forecast`
    )

    return response.data
}
