import { pool } from "../config/database.js"
import {
    LAYER_REGISTRY,
    getGeometryExpression,
    getQualifiedTableName,
    quoteIdentifier
} from "../config/layerRegistry.js"

const quoteLiteral = (value) =>
    `'${value.replaceAll("'", "''")}'`

const buildSearchPredicate = (layerConfig) => {
    const predicates = layerConfig.attributes.map((attribute) => {
        const column = quoteIdentifier(attribute)
        return `(
            ${column} IS NOT NULL
            AND strpos(lower(${column}::text), lower($1)) > 0
        )`
    })

    return `(${predicates.join(" OR ")})`
}

const buildLayerQuery = (layerName, layerConfig) => {
    const tableName = getQualifiedTableName(layerConfig)
    const primaryKey = quoteIdentifier(layerConfig.primaryKey)
    const geometryExpression = getGeometryExpression(layerConfig)
    const geometryLiteral = quoteLiteral(layerConfig.geometryColumn)
    const primaryKeyLiteral = quoteLiteral(layerConfig.primaryKey)
    const searchPredicate = buildSearchPredicate(layerConfig)
    const layerLiteral = quoteLiteral(layerName)

    return `
        SELECT
            ${layerLiteral} AS layer,
            ${primaryKey} AS id,
            to_jsonb(t) - ${geometryLiteral} - ${primaryKeyLiteral} AS properties,
            ST_AsGeoJSON(
                ST_Transform(${geometryExpression}, 4326)
            )::json AS geometry
        FROM ${tableName} AS t
        WHERE ${searchPredicate}
    `
}

export const searchAllLayers = async ({ q, page, limit }) => {
    const layerQueries = Object.entries(LAYER_REGISTRY)
        .map(([layerName, layerConfig]) =>
            buildLayerQuery(layerName, layerConfig)
        )

    const countQuery = `
        SELECT COALESCE(SUM(total), 0)::int AS total
        FROM (
            ${layerQueries.map((query) => `
                SELECT COUNT(*)::int AS total
                FROM (
                    ${query}
                ) AS matched
            `).join(" UNION ALL ")}
        ) AS totals
    `

    const dataQuery = `
        SELECT layer, id, properties, geometry
        FROM (
            ${layerQueries.join(" UNION ALL ")}
        ) AS results
        ORDER BY layer ASC, id ASC
        LIMIT $2
        OFFSET $3
    `

    const offset = (page - 1) * limit
    const [countResult, dataResult] = await Promise.all([
        pool.query(countQuery, [q]),
        pool.query(dataQuery, [q, limit, offset])
    ])

    const totalFeatures = Number(countResult.rows[0]?.total ?? 0)
    const features = dataResult.rows.map((row) => ({
        type: "Feature",
        id: row.id,
        layer: row.layer,
        geometry: row.geometry,
        properties: row.properties
    }))

    return {
        features,
        totalFeatures
    }
}

export const searchLayer = async (
    layerName,
    layerConfig,
    { q, page, limit }
) => {
    const layerQuery = buildLayerQuery(layerName, layerConfig)

    const countQuery = `
        SELECT COUNT(*)::int AS total
        FROM (
            ${layerQuery}
        ) AS matched
    `

    const dataQuery = `
        SELECT layer, id, properties, geometry
        FROM (
            ${layerQuery}
        ) AS results
        ORDER BY id ASC
        LIMIT $2
        OFFSET $3
    `

    const offset = (page - 1) * limit
    const [countResult, dataResult] = await Promise.all([
        pool.query(countQuery, [q]),
        pool.query(dataQuery, [q, limit, offset])
    ])

    const totalFeatures = Number(countResult.rows[0]?.total ?? 0)
    const features = dataResult.rows.map((row) => ({
        type: "Feature",
        id: row.id,
        layer: row.layer,
        geometry: row.geometry,
        properties: row.properties
    }))

    return {
        features,
        totalFeatures
    }
}
