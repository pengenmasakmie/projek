import { pool } from "../config/database.js"

const layers = [
    "area terbuka",
    "bangunan",
    "jalan",
    "perairan",
    "pertanian dan peternakan"
]

export const getLayers = async (req, res, next) =>{
    try{
        const results = await Promise.all(
            layers.map(async(layer) => {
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