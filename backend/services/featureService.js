import { pool } from "../config/database.js"
import {
    getGeometryExpression,
    getQualifiedTableName,
    quoteIdentifier
} from "../config/layerRegistry.js"

const quoteLiteral = (value) =>
    `'${value.replaceAll("'", "''")}'`

export const getFeatures = async (layerConfig, options) => {
    const {
        page,
        limit,
        bbox,
        filters = []
    } = options

    const tableName = getQualifiedTableName(layerConfig)
    const primaryKey = quoteIdentifier(layerConfig.primaryKey)
    const geometryExpression = getGeometryExpression(layerConfig)
    const geometryLiteral = quoteLiteral(layerConfig.geometryColumn)
    const primaryKeyLiteral = quoteLiteral(layerConfig.primaryKey)

    const whereParts = []
    if (bbox) {
        whereParts.push(`
            ST_Intersects(
                ${geometryExpression},
                ST_Transform(
                    ST_MakeEnvelope($1, $2, $3, $4, 4326),
                    ${layerConfig.srid}
                )
            )
        `)
    }

    let nextPlaceholder = bbox ? 5 : 1
    const filterParams = []
    for (const filter of filters) {
        whereParts.push(
            `${quoteIdentifier(filter.field)} = $${nextPlaceholder}`
        )
        filterParams.push(filter.value)
        nextPlaceholder += 1
    }

    const whereClause = whereParts.length > 0
        ? `WHERE ${whereParts.join(" AND ")}`
        : ""

    const countQuery = `
        SELECT COUNT(*)::int AS total
        FROM ${tableName}
        ${whereClause}
    `

    const dataQuery = `
        SELECT
            ${primaryKey} AS id,
            to_jsonb(t) - ${geometryLiteral} - ${primaryKeyLiteral} AS properties,
            ST_AsGeoJSON(
                ST_Transform(${geometryExpression}, 4326)
            )::json AS geometry
        FROM ${tableName} AS t
        ${whereClause}
        ORDER BY ${primaryKey} ASC
        LIMIT $${nextPlaceholder}
        OFFSET $${nextPlaceholder + 1}
    `

    const offset = (page - 1) * limit
    const bboxParams = bbox ?? []
    const countParams = [...bboxParams, ...filterParams]
    const dataParams = [...countParams, limit, offset]

    const [countResult, dataResult] = await Promise.all([
        pool.query(countQuery, countParams),
        pool.query(dataQuery, dataParams)
    ])

    const totalFeatures = Number(countResult.rows[0]?.total ?? 0)
    const features = dataResult.rows.map((row) => ({
        type: "Feature",
        id: row.id,
        geometry: row.geometry,
        properties: row.properties
    }))

    return {
        features,
        totalFeatures
    }
}

export const getFeatureById = async (layerConfig, id) => {
    const tableName = getQualifiedTableName(layerConfig)
    const primaryKey = quoteIdentifier(layerConfig.primaryKey)
    const geometryExpression = getGeometryExpression(layerConfig)
    const geometryLiteral = quoteLiteral(layerConfig.geometryColumn)
    const primaryKeyLiteral = quoteLiteral(layerConfig.primaryKey)

    const query = `
        SELECT
            ${primaryKey} AS id,
            to_jsonb(t) - ${geometryLiteral} - ${primaryKeyLiteral} AS properties,
            ST_AsGeoJSON(
                ST_Transform(${geometryExpression}, 4326)
            )::json AS geometry
        FROM ${tableName} AS t
        WHERE ${primaryKey} = $1
        LIMIT 1
    `

    const result = await pool.query(query, [id])
    const row = result.rows[0]

    if (!row) {
        return null
    }

    return {
        type: "Feature",
        id: row.id,
        geometry: row.geometry,
        properties: row.properties
    }
}
