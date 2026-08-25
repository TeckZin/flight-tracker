import { axiosFlight } from "../service/http"

export const getFlightFromAirport = async (airport: string) => {
    try {
        console.log("fetch")

        const response = await axiosFlight.get(
            `/flights/${airport}`
        )

        console.log("response:", response)

        return response.data.departures
    } catch (error) {
        console.error("Flight request failed:", error)
        throw error
    }
}


export const checkHealth = async () => {
    const resp = await axiosFlight.get(`/health`)
    return resp.data

}
