import { pool } from "../config/database.js"
import {
    LAYER_REGISTRY,
    getGeometryExpression,
    getQualifiedTableName,
    quoteIdentifier
} from "../config/layerRegistry.js"

export const getOverallStatistics = async () => {
    const layerQueries = Object.entries(LAYER_REGISTRY)
        .map(([layerName, layerConfig]) => {
            const tableName = getQualifiedTableName(layerConfig)
            const layerLiteral = `'${layerName.replaceAll("'", "''")}'`

            return `
                SELECT
                    ${layerLiteral} AS layer,
                    COUNT(*)::int AS total_features
                FROM ${tableName}
            `
        })

    const query = `
        ${layerQueries.join(" UNION ALL ")}
        ORDER BY layer ASC
    `

    const result = await pool.query(query)
    const layers = result.rows.map((row) => ({
        layer: row.layer,
        totalFeatures: Number(row.total_features)
    }))

    return {
        layerCount: layers.length,
        totalFeatures: layers.reduce(
            (total, layer) => total + layer.totalFeatures,
            0
        ),
        layers
    }
}

export const getLayerStatistics = async (layerConfig) => {
    const tableName = getQualifiedTableName(layerConfig)
    const categoryField = quoteIdentifier(layerConfig.categoryField)

    const countQuery = `
        SELECT COUNT(*)::int AS total
        FROM ${tableName}
    `

    const categoryQuery = `
        SELECT
            ${categoryField} AS category,
            COUNT(*)::int AS total
        FROM ${tableName}
        GROUP BY ${categoryField}
        ORDER BY total DESC, category ASC
    `

    const [countResult, categoryResult] = await Promise.all([
        pool.query(countQuery),
        pool.query(categoryQuery)
    ])

    return {
        totalFeatures: Number(countResult.rows[0]?.total ?? 0),
        categoryField: layerConfig.categoryField,
        categoryDistribution: categoryResult.rows.map((row) => ({
            category: row.category,
            totalFeatures: Number(row.total)
        }))
    }
}

export const getLayerAreaStatistics = async (layerConfig) => {
    const tableName = getQualifiedTableName(layerConfig)
    const categoryField = quoteIdentifier(layerConfig.categoryField)
    const geometryExpression = getGeometryExpression(layerConfig)

    const query = `
        SELECT
            ${categoryField} AS category,
            COUNT(*)::int AS feature_count,
            SUM(ST_Area(${geometryExpression}))::double precision AS total_area_m2
        FROM ${tableName}
        GROUP BY ${categoryField}
        ORDER BY total_area_m2 DESC, category ASC
    `

    const result = await pool.query(query)
    const categories = result.rows.map((row) => {
        const totalAreaM2 = Number(row.total_area_m2)

        return {
            category: row.category,
            featureCount: Number(row.feature_count),
            totalAreaM2,
            totalAreaHectares: totalAreaM2 / 10000
        }
    })

    return {
        categoryField: layerConfig.categoryField,
        unit: "m2",
        categories
    }
}
