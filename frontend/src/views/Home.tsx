import Button from "../components/Button"

function Home() {
    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center">

            <h1 className="font-display text-5xl text-primary mb-10">
                FLIGHT BOARD
            </h1>

            <div className="mt-6">
                <Button
                    to="/flights"
                    color="secondary"
                    size="lg"
                >
                    View Flights
                </Button>
            </div>

        </div>
    )
}

export default Home
