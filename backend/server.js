import express from "express"
import axios from "axios"
import cors from "cors"
import dotenv from "dotenv"

dotenv.config()

const app = express()

const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())


// -------------------------------------
// FlightAware Client
// -------------------------------------

const axiosFlightAware = axios.create({
    baseURL: process.env.FLIGHT_API_URL,
    headers: {
        "x-apikey": process.env.FLIGHT_API_KEY
    }
})


// -------------------------------------
// Helper
// -------------------------------------

const sendFlightAwareRequest = async (
    res,
    endpoint,
    label
) => {
    try {
        console.log(`[${label}] GET ${endpoint}`)

        const response = await axiosFlightAware.get(endpoint)

        console.log(
            `[${label}] Success ${response.status}`
        )

        res.status(200).json(response.data)

    } catch (error) {
        const status =
            error.response?.status ?? 500

        const data =
            error.response?.data

        console.error(`[${label}] Request failed`)
        console.error(`[${label}] Status: ${status}`)
        console.error(
            `[${label}] Error:`,
            data ?? error.message
        )

        res.status(status).json({
            error: `${label} request failed`,
            details: data ?? error.message
        })
    }
}


// -------------------------------------
// Health
// -------------------------------------

app.get("/api/health", (req, res) => {
    console.log("[HEALTH] Health check requested")

    res.status(200).json({
        message: "healthy"
    })
})


// =====================================
// AIRPORT FLIGHTS
// =====================================


// Recent departures
app.get(
    "/api/airports/:airport/departures",
    async (req, res) => {
        const airport =
            req.params.airport.toUpperCase()

        await sendFlightAwareRequest(
            res,
            `/airports/${airport}/flights/departures`,
            `DEPARTURES ${airport}`
        )
    }
)


// Recent arrivals
app.get(
    "/api/airports/:airport/arrivals",
    async (req, res) => {
        const airport =
            req.params.airport.toUpperCase()

        await sendFlightAwareRequest(
            res,
            `/airports/${airport}/flights/arrivals`,
            `ARRIVALS ${airport}`
        )
    }
)


// Scheduled departures
app.get(
    "/api/airports/:airport/scheduled-departures",
    async (req, res) => {
        const airport =
            req.params.airport.toUpperCase()

        await sendFlightAwareRequest(
            res,
            `/airports/${airport}/flights/scheduled_departures`,
            `SCHEDULED DEPARTURES ${airport}`
        )
    }
)


// Scheduled arrivals
app.get(
    "/api/airports/:airport/scheduled-arrivals",
    async (req, res) => {
        const airport =
            req.params.airport.toUpperCase()

        await sendFlightAwareRequest(
            res,
            `/airports/${airport}/flights/scheduled_arrivals`,
            `SCHEDULED ARRIVALS ${airport}`
        )
    }
)


// Flight counts
app.get(
    "/api/airports/:airport/counts",
    async (req, res) => {
        const airport =
            req.params.airport.toUpperCase()

        await sendFlightAwareRequest(
            res,
            `/airports/${airport}/flights/counts`,
            `COUNTS ${airport}`
        )
    }
)


// Flights between two airports
app.get(
    "/api/airports/:origin/to/:destination",
    async (req, res) => {
        const origin =
            req.params.origin.toUpperCase()

        const destination =
            req.params.destination.toUpperCase()

        await sendFlightAwareRequest(
            res,
            `/airports/${origin}/flights/to/${destination}`,
            `${origin} → ${destination}`
        )
    }
)


// =====================================
// AIRPORT INFO
// =====================================


// Airport details
app.get(
    "/api/airports/:airport",
    async (req, res) => {
        const airport =
            req.params.airport.toUpperCase()

        await sendFlightAwareRequest(
            res,
            `/airports/${airport}`,
            `AIRPORT ${airport}`
        )
    }
)


// Weather observations / METAR
app.get(
    "/api/airports/:airport/weather",
    async (req, res) => {
        const airport =
            req.params.airport.toUpperCase()

        await sendFlightAwareRequest(
            res,
            `/airports/${airport}/weather/observations`,
            `WEATHER ${airport}`
        )
    }
)


// Weather forecast / TAF
app.get(
    "/api/airports/:airport/forecast",
    async (req, res) => {
        const airport =
            req.params.airport.toUpperCase()

        await sendFlightAwareRequest(
            res,
            `/airports/${airport}/weather/forecast`,
            `FORECAST ${airport}`
        )
    }
)


// =====================================
// FLIGHTS
// =====================================

app.get(
    "/api/flights/positions",
    async (req, res) => {

        try {

            console.log(
                "[POSITIONS] Fetching aircraft positions"
            )

            const response =
                await axiosFlightAware.get(
                    "/flights/search/positions",
                    {
                        params: req.query
                    }
                )

            console.log(response.data)
            console.log(req.query)
            res.status(200).json(
                response.data
            )

        } catch (error) {

            const status =
                error.response?.status ??
                500

            console.error(
                "[POSITIONS] Failed:",
                error.response?.data ??
                error.message
            )

            res.status(status).json({
                error:
                    "Failed to fetch aircraft positions"
            })
        }
    }
)

// Get flight by flight number / ident
app.get(
    "/api/flights/:ident",
    async (req, res) => {
        const ident =
            req.params.ident.toUpperCase()

        await sendFlightAwareRequest(
            res,
            `/flights/${ident}`,
            `FLIGHT ${ident}`
        )
    }
)


// Current flight position
app.get(
    "/api/flights/:id/position",
    async (req, res) => {
        const { id } = req.params

        await sendFlightAwareRequest(
            res,
            `/flights/${id}/position`,
            `POSITION ${id}`
        )
    }
)



// Flight track
app.get(
    "/api/flights/:id/track",
    async (req, res) => {
        const { id } = req.params

        await sendFlightAwareRequest(
            res,
            `/flights/${id}/track`,
            `TRACK ${id}`
        )
    }
)


// Filed route
app.get(
    "/api/flights/:id/route",
    async (req, res) => {
        const { id } = req.params

        await sendFlightAwareRequest(
            res,
            `/flights/${id}/route`,
            `ROUTE ${id}`
        )
    }
)


// Canonical flight ident
app.get(
    "/api/flights/:ident/canonical",
    async (req, res) => {
        const ident =
            req.params.ident.toUpperCase()

        await sendFlightAwareRequest(
            res,
            `/flights/${ident}/canonical`,
            `CANONICAL ${ident}`
        )
    }
)


// =====================================
// Start Server
// =====================================

app.listen(PORT, "0.0.0.0", () => {
    console.log("")
    console.log("--------------------------------")
    console.log("Flight backend started")
    console.log("--------------------------------")

    console.log(`Port: ${PORT}`)

    console.log(
        `API URL: ${process.env.FLIGHT_API_URL ??
        "Missing"
        }`
    )

    console.log(
        `API Key: ${process.env.FLIGHT_API_KEY
            ? "Loaded"
            : "Missing"
        }`
    )

    console.log("--------------------------------")
    console.log("")
})
