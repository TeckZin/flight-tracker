// =====================================
// Raw FlightAware Types
// =====================================

import { getFlightsPositions } from "../api/flights"


export const VelocityUnit = {
    KNOTS: "knots",
    KMH: "kmh",
    MPH: "mph"
} as const

export type VelocityUnit =
    typeof VelocityUnit[keyof typeof VelocityUnit]

export type Position = {
    latitude?: number
    longitude?: number
}


export type Airport = {
    code?: string
    code_icao?: string
    code_iata?: string
    name?: string
    city?: string
}


export type Flight = {
    fa_flight_id?: string

    ident: string
    ident_icao?: string
    ident_iata?: string

    aircraft_type?: string

    filed_airspeed?: number
    filed_altitude?: number
    filed_ete?: number

    origin?: Airport
    destination?: Airport

    scheduled_off?: string
    estimated_off?: string
    actual_off?: string

    scheduled_on?: string
    estimated_on?: string
    actual_on?: string

    last_position?: Position
}


export type FlightType =
    | "departure"
    | "arrival"


// =====================================
// Flight Positions (search/positions)
// =====================================

export type FlightPosition = {
    altitude?: number
    altitude_change?: string
    fa_flight_id: string
    groundspeed?: number
    heading?: number
    latitude?: number
    longitude?: number
    timestamp?: string
    update_type?: string
}


export type FlightPositionsResponse = {
    links?: {
        next?: string | null
    } | null
    num_pages?: number
    positions: FlightPosition[]
}


// =====================================
// Display Model
// =====================================

export type FlightDisplay = {
    id: string

    type: FlightType

    flightNumber: string
    aircraftType: string

    originCode: string
    originCity: string

    destinationCode: string
    destinationCity: string

    time: string
    timeMs: number

    airspeed: string
    airspeedKts?: number

    altitude: string
    altitudeFt?: number

    duration: string
    durationMs: number

    latitude?: number
    longitude?: number

    groundspeedKts?: number
    heading?: number

    raw: Flight
}


// =====================================
// Main Converter
// =====================================

export function toFlightDisplay(
    flight: Flight,
    type: FlightType
): FlightDisplay {

    const time =
        getRelevantTime(
            flight,
            type
        )


    const airspeed =
        flight.filed_airspeed



    // FlightAware filed altitude is
    // hundreds of feet.
    //
    // 340 -> 34,000 ft
    const altitudeFt =
        flight.filed_altitude != null
            ? flight.filed_altitude * 100
            : undefined


    const durationMs =
        getFlightDuration(
            flight
        )




    return {

        id:
            flight.fa_flight_id ??
            `${flight.ident}-${time ?? "unknown"}`,

        type,

        flightNumber:
            getFlightNumber(
                flight
            ),

        aircraftType:
            flight.aircraft_type ??
            "--",


        // -------------------------
        // Origin
        // -------------------------

        originCode:
            getAirportCode(
                flight.origin
            ),

        originCity:
            flight.origin?.city ??
            "",


        // -------------------------
        // Destination
        // -------------------------

        destinationCode:
            getAirportCode(
                flight.destination
            ),

        destinationCity:
            flight.destination?.city ??
            "",


        // -------------------------
        // Time
        // -------------------------

        time:
            formatTime(time),

        timeMs:
            time
                ? new Date(time).getTime()
                : Number.MAX_SAFE_INTEGER,


        // -------------------------
        // Filed Airspeed
        // -------------------------

        airspeed:
            airspeed != null
                ? `${Math.round(
                    formatSpeed(
                        airspeed,
                        VelocityUnit.KNOTS,
                        VelocityUnit.KMH
                    )
                )} km/h`
                : "--",

        airspeedKts:
            airspeed,


        // -------------------------
        // Filed Altitude
        // -------------------------

        altitude:
            altitudeFt != null
                ? `${altitudeFt.toLocaleString()} ft`
                : "--",

        altitudeFt,


        // -------------------------
        // Duration
        // -------------------------

        duration:
            formatDuration(
                durationMs
            ),

        durationMs,


        // -------------------------
        // Live Position
        // Optional, filled from
        // last_position initially;
        // may be overwritten later
        // by applyFlightPositions()
        // -------------------------

        latitude:
            flight
                .last_position
                ?.latitude,

        longitude:
            flight
                .last_position
                ?.longitude,

        groundspeedKts:
            undefined,

        heading:
            undefined,


        // -------------------------
        // Raw API Object
        // -------------------------

        raw: flight
    }
}


// =====================================
// Position Merge
// =====================================

// Merges live position data (lat/lon/
// groundspeed/heading) from a
// /flights/positions response back
// into a list of FlightDisplay objects,
// matched by fa_flight_id.
export function applyFlightPositions(
    displayFlights: FlightDisplay[],
    positionsResponse: FlightPositionsResponse | undefined
): FlightDisplay[] {

    if (
        !positionsResponse ||
        !positionsResponse.positions ||
        positionsResponse.positions.length === 0
    ) {
        return displayFlights
    }

    const positionsById = new Map<string, FlightPosition>()

    for (const position of positionsResponse.positions) {
        if (position.fa_flight_id) {
            positionsById.set(position.fa_flight_id, position)
        }
    }

    return displayFlights.map((flight) => {

        const flightId = flight.raw.fa_flight_id

        if (!flightId) {
            return flight
        }

        const position = positionsById.get(flightId)

        if (!position) {
            return flight
        }

        return {
            ...flight,
            latitude: position.latitude ?? flight.latitude,
            longitude: position.longitude ?? flight.longitude,
            groundspeedKts: position.groundspeed ?? flight.groundspeedKts,
            heading: position.heading ?? flight.heading
        }
    })
}


// =====================================
// Batch Converters
// =====================================

export async function toDepartureDisplays(
    flights: Flight[]
): Promise<FlightDisplay[]> {

    const displayFlights = flights.map(
        (flight) =>
            toFlightDisplay(
                flight,
                "departure"
            )
    )


    const flightIds = displayFlights
        .map((f) => f.raw.fa_flight_id)
        .filter((id): id is string => id !== undefined)

    if (flightIds.length === 0) {
        return displayFlights
    }

    const query = `{in fp {${flightIds.join(" ")}}}`

    try {
        const data: FlightPositionsResponse =
            await getFlightsPositions({
                query,
                unique_flights: true
            })

        return applyFlightPositions(displayFlights, data)

    } catch {
        return displayFlights
    }
}


export function toArrivalDisplays(
    flights: Flight[]
): FlightDisplay[] {

    return flights.map(
        (flight) =>
            toFlightDisplay(
                flight,
                "arrival"
            )
    )
}


// =====================================
// Next Departure
// =====================================

export function getNextDeparture(
    flights: FlightDisplay[],
    now: number
): FlightDisplay | null {

    const ACTIVE_WINDOW =
        30 * 60 * 1000


    const candidates =
        flights
            .filter(
                (flight) =>
                    flight.type ===
                    "departure"
            )
            .filter(
                (flight) =>
                    flight.timeMs >=
                    now - ACTIVE_WINDOW
            )
            .sort(
                (a, b) =>
                    Math.abs(
                        a.timeMs - now
                    ) -
                    Math.abs(
                        b.timeMs - now
                    )
            )


    return (
        candidates[0] ??
        null
    )
}


// =====================================
// Next Arrival
// =====================================

export function getNextArrival(
    flights: FlightDisplay[],
    now: number
): FlightDisplay | null {

    const ACTIVE_WINDOW =
        30 * 60 * 1000


    const candidates =
        flights
            .filter(
                (flight) =>
                    flight.type ===
                    "arrival"
            )
            .filter(
                (flight) =>
                    flight.timeMs >=
                    now - ACTIVE_WINDOW
            )
            .sort(
                (a, b) =>
                    Math.abs(
                        a.timeMs - now
                    ) -
                    Math.abs(
                        b.timeMs - now
                    )
            )


    return (
        candidates[0] ??
        null
    )
}


// =====================================
// Active Arrival
// =====================================

export function isActiveArrival(
    flight: FlightDisplay,
    now: number
): boolean {

    const ACTIVE_WINDOW =
        30 * 60 * 1000


    if (
        flight.type !==
        "arrival"
    ) {
        return false
    }


    return (
        flight.timeMs >=
        now - ACTIVE_WINDOW
    )
}


// =====================================
// Longest Flight
// =====================================

export function getLongestFlight(
    flights: FlightDisplay[]
): FlightDisplay | null {

    const departures =
        flights
            .filter(
                (flight) =>
                    flight.type ===
                    "departure"
            )
            .filter(
                (flight) =>
                    flight.durationMs > 0
            )
            .sort(
                (a, b) =>
                    b.durationMs -
                    a.durationMs
            )


    return (
        departures[0] ??
        null
    )
}


// =====================================
// Closest Aircraft
// =====================================

export function getClosestFlight(
    flights: FlightDisplay[],
    userLatitude: number,
    userLongitude: number
): FlightDisplay | null {

    const flightsWithPosition =
        flights.filter(
            (flight) =>
                flight.latitude != null &&
                flight.longitude != null
        )


    if (
        flightsWithPosition.length === 0
    ) {
        return null
    }


    let closest =
        flightsWithPosition[0]


    let closestDistance =
        getDistanceMiles(
            userLatitude,
            userLongitude,
            closest.latitude!,
            closest.longitude!
        )


    for (
        let i = 1;
        i < flightsWithPosition.length;
        i++
    ) {

        const flight =
            flightsWithPosition[i]


        const distance =
            getDistanceMiles(
                userLatitude,
                userLongitude,
                flight.latitude!,
                flight.longitude!
            )


        if (
            distance <
            closestDistance
        ) {

            closest =
                flight

            closestDistance =
                distance
        }
    }


    return closest
}


// =====================================
// Distance
// =====================================

export function getDistanceMiles(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
): number {

    const earthRadiusMiles =
        3958.8


    const toRadians = (
        degrees: number
    ) =>
        degrees *
        (Math.PI / 180)


    const dLat =
        toRadians(
            lat2 - lat1
        )


    const dLon =
        toRadians(
            lon2 - lon1
        )


    const a =
        Math.sin(
            dLat / 2
        ) ** 2 +

        Math.cos(
            toRadians(lat1)
        ) *

        Math.cos(
            toRadians(lat2)
        ) *

        Math.sin(
            dLon / 2
        ) ** 2


    const c =
        2 *
        Math.atan2(
            Math.sqrt(a),
            Math.sqrt(1 - a)
        )


    return (
        earthRadiusMiles *
        c
    )
}


// =====================================
// Internal Helpers
// =====================================

function getFlightNumber(
    flight: Flight
): string {

    return (
        flight.ident_iata ??
        flight.ident_icao ??
        flight.ident ??
        "--"
    )
}


function getAirportCode(
    airport?: Airport
): string {

    return (
        airport?.code_iata ??
        airport?.code ??
        airport?.code_icao ??
        "--"
    )
}


function getRelevantTime(
    flight: Flight,
    type: FlightType
): string | undefined {

    if (
        type === "departure"
    ) {

        return (
            flight.actual_off ??
            flight.estimated_off ??
            flight.scheduled_off
        )
    }


    return (
        flight.actual_on ??
        flight.estimated_on ??
        flight.scheduled_on
    )
}


// =====================================
// Duration
// =====================================

function getFlightDuration(
    flight: Flight
): number {

    // Prefer FlightAware filed ETE
    if (
        flight.filed_ete != null
    ) {

        return (
            flight.filed_ete *
            1000
        )
    }


    // Fallback to scheduled times
    if (
        flight.scheduled_off &&
        flight.scheduled_on
    ) {

        return (
            new Date(
                flight.scheduled_on
            ).getTime() -

            new Date(
                flight.scheduled_off
            ).getTime()
        )
    }


    return 0
}


function formatDuration(
    durationMs: number
): string {

    if (
        durationMs <= 0
    ) {
        return "--"
    }


    const totalMinutes =
        Math.round(
            durationMs /
            1000 /
            60
        )


    const hours =
        Math.floor(
            totalMinutes / 60
        )


    const minutes =
        totalMinutes % 60


    if (
        hours === 0
    ) {

        return `${minutes}m`
    }


    return (
        `${hours}h ${minutes}m`
    )
}


// =====================================
// Time
// =====================================

function formatTime(
    date?: string
): string {

    if (!date) {
        return "--"
    }


    return new Date(
        date
    ).toLocaleTimeString(
        [],
        {
            hour: "2-digit",
            minute: "2-digit"
        }
    )
}

function formatSpeed(
    speed: number,
    fromType: VelocityUnit,
    toType: VelocityUnit
): number {

    // Same unit
    if (fromType === toType) {
        return speed
    }

    // Knots -> KM/H
    if (
        fromType === VelocityUnit.KNOTS &&
        toType === VelocityUnit.KMH
    ) {
        return speed * 1.852
    }

    // KM/H -> Knots
    if (
        fromType === VelocityUnit.KMH &&
        toType === VelocityUnit.KNOTS
    ) {
        return speed / 1.852
    }

    // Knots -> MPH
    if (
        fromType === VelocityUnit.KNOTS &&
        toType === VelocityUnit.MPH
    ) {
        return speed * 1.15078
    }

    // MPH -> Knots
    if (
        fromType === VelocityUnit.MPH &&
        toType === VelocityUnit.KNOTS
    ) {
        return speed / 1.15078
    }

    // KM/H -> MPH
    if (
        fromType === VelocityUnit.KMH &&
        toType === VelocityUnit.MPH
    ) {
        return speed / 1.609344
    }

    // MPH -> KM/H
    if (
        fromType === VelocityUnit.MPH &&
        toType === VelocityUnit.KMH
    ) {
        return speed * 1.609344
    }

    return speed
}
