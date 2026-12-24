import dotenv from "dotenv"

import app from "./app.js"
import { pool } from "./config/database.js"

dotenv.config()

const PORT = process.env.PORT || 5000

const server = app.listen(PORT, () => {
    console.log(`server running on http://localhost:${PORT}`)
})

const shutdown = async (signal) => {
    console.log(`${signal} received, shutting down`)

    try {
        await new Promise((resolve, reject) => {
            server.close((error) => {
                if (error) {
                    reject(error)
                } else {
                    resolve()
                }
            })
        })

        await pool.end()
        console.log("HTTP server and database pool closed")
    } catch (error) {
        console.error("Graceful shutdown failed:", error)
        process.exitCode = 1
    }
}

process.once("SIGTERM", () => shutdown("SIGTERM"))
process.once("SIGINT", () => shutdown("SIGINT"))