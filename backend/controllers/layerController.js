import { pool } from "../config/database.js"
import {
    LAYER_REGISTRY,
    getQualifiedTableName
} from "../config/layerRegistry.js"

export const getLayers = async (req, res, next) =>{
    try{
        const results = await Promise.all(
            Object.values(LAYER_REGISTRY).map(async(layerConfig) => {
                const result = await pool.query(
                    `SELECT COUNT(*) AS total FROM ${getQualifiedTableName(layerConfig)}`
                )
                return{
                    name:layerConfig.table,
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