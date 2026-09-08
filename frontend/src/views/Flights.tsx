import {
    useEffect,
    useMemo,
    useState
} from "react"

import Button from "../components/Button"

import {
    getArrivalsFromAirport,
    getDeparturesFromAirport
} from "../api/flights"

import {
    type FlightDisplay,

    toArrivalDisplays,
    toDepartureDisplays,

    getNextArrival,
    getNextDeparture,
    getLongestFlight,

    getClosestFlight,
    getDistanceMiles,

    isActiveArrival,
    VelocityUnit
} from "../models/flight"


// =====================================
// Types
// =====================================

type Tab =
    | "all"
    | "departures"
    | "arrivals"


type UserLocation = {
    latitude: number
    longitude: number
}


// =====================================
// Constants
// =====================================

const CLOCK_REFRESH_INTERVAL =
    30 * 1000

const API_REFRESH_INTERVAL =
    60 * 1000


// =====================================
// Flights
// =====================================

function Flights() {

    const [
        departures,
        setDepartures
    ] =
        useState<FlightDisplay[]>(
            []
        )


    const [
        arrivals,
        setArrivals
    ] =
        useState<FlightDisplay[]>(
            []
        )


    const [
        selectedFlight,
        setSelectedFlight
    ] =
        useState<FlightDisplay | null>(
            null
        )


    const [
        userLocation,
        setUserLocation
    ] =
        useState<UserLocation | null>(
            null
        )


    const [
        activeTab,
        setActiveTab
    ] =
        useState<Tab>(
            "all"
        )


    const [
        airSpeedUnit,
        setAirSpeedUnit
    ] = useState<VelocityUnit>(VelocityUnit.KMH)

    const [
        newAirSpeedUnit,
        setNewAirSpeedUnit,
    ] = useState<VelocityUnit>(VelocityUnit.MPH)


    const [
        loading,
        setLoading
    ] =
        useState(true)


    const [
        error,
        setError
    ] =
        useState<string | null>(
            null
        )


    const [
        now,
        setNow
    ] =
        useState(
            Date.now()
        )


    // =====================================
    // Live Time
    // =====================================

    useEffect(() => {

        const interval =
            setInterval(
                () => {

                    setNow(
                        Date.now()
                    )

                },
                CLOCK_REFRESH_INTERVAL
            )


        return () => {

            clearInterval(
                interval
            )
        }

    }, [])


    // =====================================
    // Fetch Flights
    // =====================================

    useEffect(() => {

        const fetchFlights =
            async () => {

                try {

                    const [
                        departureData,
                        arrivalData
                    ] =
                        await Promise.all([



                            // this can be adpated to the curr location airport
                            getDeparturesFromAirport(
                                "BOS"
                            ),

                            getArrivalsFromAirport(
                                "BOS"
                            )

                        ])


                    const [
                        departureDisplays,
                        arrivalDisplays
                    ] =
                        await Promise.all([

                            toDepartureDisplays(
                                departureData ?? []
                            ),

                            Promise.resolve(
                                toArrivalDisplays(
                                    arrivalData ?? []
                                )
                            )

                        ])


                    setDepartures(
                        departureDisplays
                    )


                    setArrivals(
                        arrivalDisplays
                    )


                    setError(null)

                } catch (error) {

                    console.error(
                        "Failed to fetch flights:",
                        error
                    )


                    setError(
                        "Failed to load flight data"
                    )

                } finally {

                    setLoading(false)

                }
            }


        fetchFlights()


        const interval =
            setInterval(
                fetchFlights,
                API_REFRESH_INTERVAL
            )


        return () => {

            clearInterval(
                interval
            )
        }

    }, [])


    // =====================================
    // Device Location
    // =====================================

    useEffect(() => {

        if (
            !navigator.geolocation
        ) {

            console.error(
                "Geolocation is not supported"
            )

            return
        }


        navigator.geolocation
            .getCurrentPosition(

                (position) => {

                    setUserLocation({

                        latitude:
                            position
                                .coords
                                .latitude,

                        longitude:
                            position
                                .coords
                                .longitude
                    })
                },

                (error) => {

                    console.error(
                        "Unable to get location:",
                        error
                    )
                }
            )

    }, [])


    // =====================================
    // Active Arrivals
    // =====================================

    const activeArrivals =
        useMemo(() => {

            return arrivals.filter(
                (flight) =>
                    isActiveArrival(
                        flight,
                        now
                    )
            )

        }, [
            arrivals,
            now
        ])


    // =====================================
    // Next Arrival
    // =====================================

    const nextArrival =
        useMemo(() => {

            return getNextArrival(
                arrivals,
                now
            )

        }, [
            arrivals,
            now
        ])


    // =====================================
    // Next Departure
    // =====================================

    const nextDeparture =
        useMemo(() => {

            return getNextDeparture(
                departures,
                now
            )

        }, [
            departures,
            now
        ])


    // =====================================
    // Longest Flight
    // =====================================

    const longestFlight =
        useMemo(() => {

            return getLongestFlight(
                departures
            )

        }, [
            departures
        ])


    // =====================================
    // Flights Used For Nearest Aircraft
    // =====================================

    const locationFlights =
        useMemo(() => {

            return [
                ...departures,
                ...activeArrivals
            ]

        }, [
            departures,
            activeArrivals
        ])


    // =====================================
    // Closest Aircraft
    // =====================================

    const closestFlight =
        useMemo(() => {

            if (
                !userLocation
            ) {
                return null
            }


            return getClosestFlight(

                locationFlights,

                userLocation.latitude,

                userLocation.longitude
            )

        }, [
            locationFlights,
            userLocation
        ])


    // =====================================
    // Closest Distance
    // =====================================

    const closestFlightDistance =
        useMemo(() => {

            if (
                !closestFlight ||
                !userLocation ||
                closestFlight.latitude == null ||
                closestFlight.longitude == null
            ) {
                return null
            }


            return getDistanceMiles(

                userLocation.latitude,
                userLocation.longitude,

                closestFlight.latitude,
                closestFlight.longitude
            )

        }, [
            closestFlight,
            userLocation
        ])


    // =====================================
    // Initial Main Flight
    // =====================================

    useEffect(() => {

        if (
            selectedFlight
        ) {
            return
        }


        if (
            closestFlight
        ) {

            setSelectedFlight(
                closestFlight
            )

            return
        }


        // If FlightAware did not supply
        // live latitude/longitude,
        // still show the main section.

        if (
            nextDeparture
        ) {

            setSelectedFlight(
                nextDeparture
            )

            return
        }


        if (
            nextArrival
        ) {

            setSelectedFlight(
                nextArrival
            )
        }

    }, [
        closestFlight,
        nextDeparture,
        nextArrival,
        selectedFlight
    ])


    // =====================================
    // Displayed Flights
    // =====================================

    const displayedFlights =
        useMemo(() => {

            let flights:
                FlightDisplay[] = []


            if (
                activeTab === "all" ||
                activeTab === "departures"
            ) {

                flights.push(
                    ...departures
                )
            }


            if (
                activeTab === "all" ||
                activeTab === "arrivals"
            ) {

                flights.push(
                    ...activeArrivals
                )
            }


            return flights.sort(
                (a, b) =>
                    a.timeMs -
                    b.timeMs
            )

        }, [
            activeTab,
            departures,
            activeArrivals
        ])


    // =====================================
    // Reset
    // =====================================

    const resetToClosestFlight =
        () => {

            if (
                closestFlight
            ) {

                setSelectedFlight(
                    closestFlight
                )

                return
            }


            if (
                nextDeparture
            ) {

                setSelectedFlight(
                    nextDeparture
                )
            }
        }


    // =====================================
    // UI
    // =====================================

    return (

        <div className="
            min-h-screen
            bg-background
            p-10
        ">


            {/* Header */}

            <div className="
                flex
                items-start
                justify-between
            ">

                <div>

                    <h1 className="
                        font-display
                        text-4xl
                        text-primary
                    ">
                        FLIGHTS
                    </h1>


                    <p className="
                        mt-2
                        text-sm
                        text-secondary
                    ">
                        Boston Logan International Airport
                    </p>

                </div>


                <Button
                    to="/"
                    color="secondary"
                    size="md"
                >
                    Back
                </Button>

            </div>



            {/* Loading */}

            {loading && (

                <div className="
                    mt-10
                    text-secondary
                ">
                    Loading flights...
                </div>

            )}



            {/* Error */}

            {error && (

                <div className="
                    mt-10
                    text-red-500
                ">
                    {error}
                </div>

            )}



            {/* =====================================
                Closest Aircraft Strip
            ===================================== */}

            {!loading &&
                closestFlight && (

                    <button

                        onClick={() =>
                            setSelectedFlight(
                                closestFlight
                            )
                        }

                        className="
                        mt-10
                        flex
                        w-full
                        cursor-pointer
                        items-center
                        justify-between
                        border
                        border-primary/30
                        px-5
                        py-3
                        text-left
                        transition
                        hover:border-primary
                    "
                    >

                        <div className="
                        flex
                        items-center
                        gap-6
                    ">

                            <span className="
                            text-xs
                            text-secondary
                        ">
                                NEAREST AIRCRAFT
                            </span>


                            <span className="
                            font-display
                            text-xl
                            text-primary
                        ">
                                {closestFlight.flightNumber}
                            </span>


                            <span className="
                            text-secondary
                        ">
                                {closestFlight.aircraftType}
                            </span>


                            <span className="
                            text-secondary
                        ">
                                {closestFlight.airspeed}
                            </span>


                            <AirportDisplay
                                code={
                                    closestFlight
                                        .originCode
                                }
                                city={
                                    closestFlight
                                        .originCity
                                }
                            />


                            <span className="
                            text-secondary
                        ">
                                →
                            </span>


                            <AirportDisplay
                                code={
                                    closestFlight
                                        .destinationCode
                                }
                                city={
                                    closestFlight
                                        .destinationCity
                                }
                            />

                        </div>


                        <span className="
                        text-secondary
                    ">

                            {
                                closestFlightDistance != null
                                    ? `${closestFlightDistance.toFixed(1)} mi away`
                                    : "--"
                            }

                        </span>

                    </button>

                )}



            {/* =====================================
                Main Selected Flight
            ===================================== */}

            {!loading &&
                selectedFlight && (

                    <div className="
                    mt-4
                    border
                    border-primary
                    p-8
                ">


                        <div className="
                        flex
                        items-start
                        justify-between
                    ">

                            <div>

                                <p className="
                                text-sm
                                text-secondary
                            ">
                                    SELECTED FLIGHT
                                </p>


                                <div className="
                                mt-2
                                flex
                                items-baseline
                                gap-4
                            ">

                                    <h2 className="
                                    font-display
                                    text-5xl
                                    text-primary
                                ">
                                        {selectedFlight.flightNumber}
                                    </h2>


                                    <span className="
                                    text-xl
                                    text-secondary
                                ">
                                        {selectedFlight.aircraftType}
                                    </span>

                                </div>


                                <p className="
                                mt-2
                                uppercase
                                text-secondary
                            ">
                                    {selectedFlight.type}
                                </p>

                            </div>



                            <button

                                onClick={
                                    resetToClosestFlight
                                }

                                className="
                                cursor-pointer
                                border
                                border-secondary
                                px-4
                                py-2
                                text-secondary
                                transition
                                hover:bg-secondary
                                hover:text-background
                            "
                            >

                                {
                                    closestFlight
                                        ? "Reset to Closest Aircraft"
                                        : "Reset to Next Departure"
                                }

                            </button>

                        </div>



                        {/* Main Details */}

                        <div className="
                        mt-10
                        grid
                        grid-cols-7
                        gap-8
                    ">


                            <FlightDetail
                                title="FROM"
                            >

                                <AirportDisplay
                                    code={
                                        selectedFlight
                                            .originCode
                                    }
                                    city={
                                        selectedFlight
                                            .originCity
                                    }
                                    large
                                />

                            </FlightDetail>



                            <FlightDetail
                                title="TO"
                            >

                                <AirportDisplay
                                    code={
                                        selectedFlight
                                            .destinationCode
                                    }
                                    city={
                                        selectedFlight
                                            .destinationCity
                                    }
                                    large
                                />

                            </FlightDetail>



                            <FlightDetail
                                title="TIME"
                            >

                                <p className="
                                mt-1
                                text-2xl
                                text-primary
                            ">
                                    {selectedFlight.time}
                                </p>

                            </FlightDetail>



                            <FlightDetail
                                title="TYPE"
                            >

                                <p className="
                                mt-1
                                text-2xl
                                uppercase
                                text-primary
                            ">
                                    {selectedFlight.type}
                                </p>

                            </FlightDetail>



                            <FlightDetail
                                title="AIRCRAFT"
                            >

                                <p className="
                                mt-1
                                text-2xl
                                text-primary
                            ">
                                    {selectedFlight.aircraftType}
                                </p>

                            </FlightDetail>



                            <FlightDetail
                                title="AIRSPEED"
                            >

                                <p className="
                                mt-1
                                text-2xl
                                text-primary
                            ">
                                    {selectedFlight.airspeed}
                                </p>

                            </FlightDetail>



                            <FlightDetail
                                title="ALTITUDE"
                            >

                                <p className="
                                mt-1
                                text-2xl
                                text-primary
                            ">
                                    {selectedFlight.altitude}
                                </p>

                            </FlightDetail>


                        </div>



                        {/* Extra Info */}

                        <div className="
                        mt-8
                        flex
                        gap-10
                        border-t
                        border-primary/20
                        pt-5
                    ">

                            <SmallDetail
                                title="DURATION"
                                value={
                                    selectedFlight.duration
                                }
                            />


                            <SmallDetail
                                title="LATITUDE"
                                value={
                                    selectedFlight
                                        .latitude
                                        ?.toFixed(4) ??
                                    "--"
                                }
                            />


                            <SmallDetail
                                title="LONGITUDE"
                                value={
                                    selectedFlight
                                        .longitude
                                        ?.toFixed(4) ??
                                    "--"
                                }
                            />

                        </div>


                    </div>

                )}



            {/* =====================================
                Summary Cards
            ===================================== */}

            {!loading && (

                <div className="
                    mt-4
                    grid
                    grid-cols-3
                    gap-4
                ">


                    <FlightCard

                        title="NEXT ARRIVAL"

                        flight={
                            nextArrival ??
                            undefined
                        }

                        onClick={() => {

                            if (
                                nextArrival
                            ) {

                                setSelectedFlight(
                                    nextArrival
                                )
                            }
                        }}

                    />



                    <FlightCard

                        title="NEXT DEPARTURE"

                        flight={
                            nextDeparture ??
                            undefined
                        }

                        onClick={() => {

                            if (
                                nextDeparture
                            ) {

                                setSelectedFlight(
                                    nextDeparture
                                )
                            }
                        }}

                    />



                    <FlightCard

                        title="LONGEST FLIGHT"

                        flight={
                            longestFlight ??
                            undefined
                        }

                        onClick={() => {

                            if (
                                longestFlight
                            ) {

                                setSelectedFlight(
                                    longestFlight
                                )
                            }
                        }}

                    />


                </div>

            )}



            {/* =====================================
                Flight List
            ===================================== */}

            {!loading && (

                <div className="
                    mt-12
                ">


                    {/* Tabs */}

                    <div className="
                        flex
                        gap-8
                        border-b
                        border-primary/20
                    ">

                        <TabButton
                            active={
                                activeTab === "all"
                            }
                            onClick={() =>
                                setActiveTab("all")
                            }
                        >
                            ALL
                        </TabButton>


                        <TabButton
                            active={
                                activeTab ===
                                "departures"
                            }
                            onClick={() =>
                                setActiveTab(
                                    "departures"
                                )
                            }
                        >
                            DEPARTURES
                        </TabButton>


                        <TabButton
                            active={
                                activeTab ===
                                "arrivals"
                            }
                            onClick={() =>
                                setActiveTab(
                                    "arrivals"
                                )
                            }
                        >
                            ARRIVALS
                        </TabButton>

                    </div>



                    {/* Table Header */}

                    <div className="
                        grid
                        grid-cols-8
                        gap-4
                        py-4
                        text-xs
                        text-secondary
                    ">

                        <span>FLIGHT</span>
                        <span>TYPE</span>
                        <span>AIRCRAFT</span>
                        <span>AIRSPEED</span>
                        <span>ALTITUDE</span>
                        <span>FROM</span>
                        <span>TO</span>

                        <span className="
                            text-right
                        ">
                            TIME
                        </span>

                    </div>



                    {/* Rows */}

                    <div className="
                        flex
                        flex-col
                    ">

                        {
                            displayedFlights.map(
                                (flight) => (

                                    <button

                                        key={
                                            `${flight.id}-${flight.type}`
                                        }

                                        onClick={() =>
                                            setSelectedFlight(
                                                flight
                                            )
                                        }

                                        className="
                                            grid
                                            cursor-pointer
                                            grid-cols-8
                                            gap-4
                                            border-t
                                            border-primary/20
                                            py-4
                                            text-left
                                            transition
                                            hover:bg-primary/5
                                        "
                                    >


                                        <span className="
                                            text-primary
                                        ">
                                            {flight.flightNumber}
                                        </span>


                                        <span className="
                                            uppercase
                                            text-secondary
                                        ">
                                            {flight.type}
                                        </span>


                                        <span className="
                                            text-primary
                                        ">
                                            {flight.aircraftType}
                                        </span>


                                        <span
                                            onClick={() => {
                                                console.log(flight.airspeed)
                                            }}
                                            className="
                                                    text-primary
                                                    cursor-pointer
                                                "
                                        >
                                            {flight.airspeed}
                                        </span>

                                        <span className="
                                            text-primary
                                        ">
                                            {flight.altitude}
                                        </span>


                                        <AirportDisplay
                                            code={
                                                flight
                                                    .originCode
                                            }
                                            city={
                                                flight
                                                    .originCity
                                            }
                                        />


                                        <AirportDisplay
                                            code={
                                                flight
                                                    .destinationCode
                                            }
                                            city={
                                                flight
                                                    .destinationCity
                                            }
                                        />


                                        <span className="
                                            text-right
                                            text-primary
                                        ">
                                            {flight.time}
                                        </span>


                                    </button>

                                )
                            )
                        }

                    </div>


                </div>

            )}


        </div>
    )
}


// =====================================
// Flight Detail
// =====================================

type FlightDetailProps = {
    title: string
    children: React.ReactNode
}


function FlightDetail({
    title,
    children
}: FlightDetailProps) {

    return (

        <div>

            <p className="
                text-sm
                text-secondary
            ">
                {title}
            </p>

            {children}

        </div>
    )
}


// =====================================
// Small Detail
// =====================================

type SmallDetailProps = {
    title: string
    value: string
}


function SmallDetail({
    title,
    value
}: SmallDetailProps) {

    return (

        <div>

            <p className="
                text-xs
                text-secondary
            ">
                {title}
            </p>


            <p className="
                mt-1
                text-primary
            ">
                {value}
            </p>

        </div>
    )
}


// =====================================
// Airport Display
// =====================================

type AirportDisplayProps = {
    code: string
    city: string
    large?: boolean
}


function AirportDisplay({
    code,
    city,
    large = false
}: AirportDisplayProps) {

    return (

        <div className="
            flex
            items-baseline
            gap-2
        ">

            <span
                className={
                    large
                        ? "text-2xl text-primary"
                        : "text-primary"
                }
            >
                {code}
            </span>


            <span className="
                text-secondary
            ">
                {city}
            </span>

        </div>
    )
}


// =====================================
// Summary Card
// =====================================

type FlightCardProps = {
    title: string
    flight?: FlightDisplay
    onClick: () => void
}


function FlightCard({
    title,
    flight,
    onClick
}: FlightCardProps) {

    return (

        <button

            onClick={onClick}

            disabled={
                !flight
            }

            className="
                cursor-pointer
                border
                border-primary/30
                p-5
                text-left
                transition
                hover:border-primary
                disabled:cursor-default
                disabled:opacity-50
            "
        >


            <p className="
                text-xs
                text-secondary
            ">
                {title}
            </p>


            <p className="
                mt-2
                font-display
                text-2xl
                text-primary
            ">
                {
                    flight
                        ?.flightNumber ??
                    "--"
                }
            </p>



            {flight && (

                <div className="
                    mt-4
                    flex
                    items-center
                    gap-2
                ">

                    <AirportDisplay
                        code={
                            flight.originCode
                        }
                        city={
                            flight.originCity
                        }
                    />


                    <span className="
                        text-secondary
                    ">
                        →
                    </span>


                    <AirportDisplay
                        code={
                            flight.destinationCode
                        }
                        city={
                            flight.destinationCity
                        }
                    />

                </div>

            )}



            <div className="
                mt-4
            ">

                <span className="
                    text-xs
                    text-secondary
                ">
                    TIME
                </span>


                <span className="
                    ml-3
                    text-primary
                ">
                    {
                        flight?.time ??
                        "--"
                    }
                </span>

            </div>



            <div className="
                mt-4
                grid
                grid-cols-3
                gap-4
                border-t
                border-primary/10
                pt-3
            ">


                <CardDetail
                    title="AIRCRAFT"
                    value={
                        flight
                            ?.aircraftType ??
                        "--"
                    }
                />


                <CardDetail
                    title="AIRSPEED"
                    value={
                        flight
                            ?.airspeed ??
                        "--"
                    }
                />


                <CardDetail
                    title="ALTITUDE"
                    value={
                        flight
                            ?.altitude ??
                        "--"
                    }
                />


            </div>


        </button>
    )
}


// =====================================
// Card Detail
// =====================================

type CardDetailProps = {
    title: string
    value: string
}


function CardDetail({
    title,
    value
}: CardDetailProps) {

    return (

        <div>

            <p className="
                text-xs
                text-secondary
            ">
                {title}
            </p>


            <p className="
                mt-1
                text-primary
            ">
                {value}
            </p>

        </div>
    )
}


// =====================================
// Tab
// =====================================

type TabButtonProps = {
    active: boolean
    onClick: () => void
    children: React.ReactNode
}


function TabButton({
    active,
    onClick,
    children
}: TabButtonProps) {

    return (

        <button

            onClick={onClick}

            className={`
                cursor-pointer
                pb-3
                transition

                ${active
                    ? `
                            border-b-2
                            border-primary
                            text-primary
                        `
                    : `
                            text-secondary
                            hover:text-primary
                        `
                }
            `}
        >
            {children}
        </button>
    )
}


export default Flights
