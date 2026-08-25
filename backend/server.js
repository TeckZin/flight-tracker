import express from "express"
import axios from "axios"
import cors from "cors"
import dotenv from "dotenv"

dotenv.config()

const app = express()

const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())

// FlightAware API client
const axiosFlightAware = axios.create({
    baseURL: process.env.FLIGHT_API_URL,
    headers: {
        "x-apikey": process.env.FLIGHT_API_KEY
    }
})

// Health check
app.get("/api/health", (req, res) => {
    console.log("[HEALTH] Health check requested")

    res.status(200).json({
        message: "healthy"
    })
})

// Airport departures
app.get("/api/flights/:airport", async (req, res) => {
    const airport = req.params.airport.toUpperCase()

    console.log(`[FLIGHTS] Fetching departures for ${airport}`)

    try {
        const response = await axiosFlightAware.get(
            `/airports/${airport}/flights/departures`
        )

        console.log(
            `[FLIGHTS] ${airport}: ${response.data.departures?.length ?? 0} departures received`
        )

        res.status(200).json(response.data)

    } catch (error) {
        const status = error.response?.status
        const data = error.response?.data

        console.error(`[FLIGHTS] Failed to fetch ${airport}`)
        console.error(`[FLIGHTS] Status: ${status ?? "unknown"}`)
        console.error(`[FLIGHTS] Error:`, data ?? error.message)

        res.status(status ?? 500).json({
            error: "Failed to fetch flights",
            airport
        })
    }
})

app.listen(PORT, () => {
    console.log("--------------------------------")
    console.log("Flight backend started")
    console.log(`Port: ${PORT}`)
    console.log(`API URL: ${process.env.FLIGHT_API_URL}`)
    console.log(`API Key: ${process.env.FLIGHT_API_KEY ? "Loaded" : "Missing"}`)
    console.log("--------------------------------")
})
