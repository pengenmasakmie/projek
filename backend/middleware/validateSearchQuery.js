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

export const validateSearchQuery = (req, res, next) => {
    try {
        const q = req.query.q
        if (typeof q !== "string" || q.trim() === "") {
            throw createHttpError(
                400,
                "INVALID_QUERY_PARAMETER",
                "q is required"
            )
        }

        const keyword = q.trim()
        if (keyword.length > 100) {
            throw createHttpError(
                400,
                "INVALID_QUERY_PARAMETER",
                "q must not exceed 100 characters"
            )
        }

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

        req.searchQuery = {
            q: keyword,
            page,
            limit
        }

        next()
    } catch (error) {
        next(error)
    }
}
