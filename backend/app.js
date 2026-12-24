import express from "express"
import cors from "cors"
import helmet from "helmet"
import dotenv from "dotenv"

import { pool } from "./config/database.js"
import layerRoutes from "./routes/layerRoutes.js"
import featureRoutes from "./routes/featureRoutes.js"
import searchRoutes from "./routes/searchRoutes.js"
import statisticsRoutes from "./routes/statisticsRoutes.js"

dotenv.config()

const app = express()

app.use(helmet())
app.use(cors({
    origin: process.env.FRONTEND_URL
}))
app.use(express.json())

app.get("/", (req, res) => {
    res.json({
        message: "Bangetayu Wetan WebGIS",
        status: "running"
    })
})

app.get("/api/health", async (req, res, next) => {
    try {
        const result = await pool.query(
            `SELECT
                current_database() AS database,
                PostGIS_Full_Version() AS postgis`
        )

        res.json({
            status: "success",
            message: "database connected",
            data: result.rows[0]
        })
    } catch (error) {
        next(error)
    }
})

app.use("/api/layers", layerRoutes)
app.use("/api/features", featureRoutes)
app.use("/api/search", searchRoutes)
app.use("/api/statistics", statisticsRoutes)

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found",
        error: {
            code: "ROUTE_NOT_FOUND"
        }
    })
})

app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500
    const code = err.code || "INTERNAL_SERVER_ERROR"
    const message = err.statusCode
        ? err.message
        : "Internal server error"

    if (statusCode >= 500) {
        console.error(err)
    }

    res.status(statusCode).json({
        success: false,
        message,
        error: {
            code
        }
    })
})

export default app
