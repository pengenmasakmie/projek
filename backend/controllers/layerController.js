import { pool } from "../config/database.js"

const layer = [
    "area terbuka",
    "bangunan",
    "jalan",
    "perairan",
    "pertanian dan peternakan"
]

export const getLayers = async (req, res, next) =>{
    try{
        const results = await Promise.all(
            getLayers.map(async(ayer) => {
                const result = await pool.query(
                    `SELECT COUNT (*) AS total FROM "${layer}"`
                )
                return{
                    name:layer,
                    total_features:Number(result.rows[0].total)
                }

            })
        )

        res.json({
            status:"success",
            data:results
        })
    }  catch(error){
        next(error)
    }
}