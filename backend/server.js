import express from "express"
import cors from "cors"
import helmet from "helmet"
import dotenv from "dotenv"

import pool from "./backend/config/database.js"
import { layerRoutes }  from "./routes/layerRoutes.js"

dotenv.config()

const app = express()
app.use(helmet())

app.use(cors({
    origin: process.env.FRONTEND_URL
}))

app.use(express.json())

app.get("/",(req,res)=>{
    res.json({
        message: "Bangetayu Wetan WebGIS",
        status: "running"
    })
})

app.get("/api/health", async (req,res,next) => {
    try{
        const result = await pool.query(
            `SELECT 
            current_database() AS database,
            PostGIS_Full_Version() AS postgis`
        )

        res.json({
        status:"success",
        message:"database connected",
        data:result.rows[0]
    })
    } catch(error){
        next(error)
    }
})

app.use((err, req, res,next) =>{
    console.error(err)

    res.status(500).json({
        status:"error",
        message:"internal server error"
    })
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () =>{
    console.log(`server running on http://localhost:${PORT}`)
})

app.use("/api/layers", layerRoutes)