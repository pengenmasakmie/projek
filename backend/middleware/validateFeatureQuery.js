import { createHttpError } from "../utils/httpError.js"

const DEFAULT_LIMIT = 100
const MAX_LIMIT = 1000

const parseInteger = (value, name, defaultValue) => {
    if (value === undefined) {
        return defaultValue
    }

    if (typeof value !== "string" || !/^\d+$/.test(value)) {
        throw createHttpError(
            400,
            "INVALID_QUERY_PARAMETER",
            `${name} must be a positive integer`
        )
    }

    const parsed = Number(value)
    if (!Number.isSafeInteger(parsed)) {
        throw createHttpError(
            400,
            "INVALID_QUERY_PARAMETER",
            `${name} is outside the supported range`
        )
    }

    return parsed
}

const parseBbox = (value) => {
    if (value === undefined) {
        return null
    }

    if (typeof value !== "string") {
        throw createHttpError(
            400,
            "INVALID_QUERY_PARAMETER",
            "bbox must be a comma-separated string"
        )
    }

    const parts = value.split(",")
    if (parts.length !== 4 || parts.some((part) => part.trim() === "")) {
        throw createHttpError(
            400,
            "INVALID_QUERY_PARAMETER",
            "bbox must contain minX,minY,maxX,maxY"
        )
    }

    const bbox = parts.map(Number)
    if (bbox.some((coordinate) => !Number.isFinite(coordinate))) {
        throw createHttpError(
            400,
            "INVALID_QUERY_PARAMETER",
            "bbox coordinates must be numbers"
        )
    }

    const [minX, minY, maxX, maxY] = bbox
    if (
        minX < -180 ||
        maxX > 180 ||
        minY < -90 ||
        maxY > 90 ||
        minX >= maxX ||
        minY >= maxY
    ) {
        throw createHttpError(
            400,
            "INVALID_QUERY_PARAMETER",
            "bbox is outside EPSG:4326 bounds or has invalid ordering"
        )
    }

    return bbox
}

export const validateFeatureQuery = (req, res, next) => {
    try {
        const page = parseInteger(req.query.page, "page", 1)
        const limit = parseInteger(req.query.limit, "limit", DEFAULT_LIMIT)

        if (page < 1) {
            throw createHttpError(
                400,
                "INVALID_QUERY_PARAMETER",
                "page must be at least 1"
            )
        }

        if (limit < 1 || limit > MAX_LIMIT) {
            throw createHttpError(
                400,
                "INVALID_QUERY_PARAMETER",
                `limit must be between 1 and ${MAX_LIMIT}`
            )
        }

        if (page > Math.floor(Number.MAX_SAFE_INTEGER / limit)) {
            throw createHttpError(
                400,
                "INVALID_QUERY_PARAMETER",
                "page is outside the supported range"
            )
        }

        req.featureQuery = {
            page,
            limit,
            bbox: parseBbox(req.query.bbox)
        }

        next()
    } catch (error) {
        next(error)
    }
}
