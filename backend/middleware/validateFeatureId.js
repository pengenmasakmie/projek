import { createHttpError } from "../utils/httpError.js"

export const validateFeatureId = (req, res, next) => {
    const value = req.params.id

    if (typeof value !== "string" || !/^\d+$/.test(value)) {
        return next(createHttpError(
            400,
            "INVALID_FEATURE_ID",
            "Feature id must be a positive integer"
        ))
    }

    const id = Number(value)
    if (!Number.isSafeInteger(id) || id < 1) {
        return next(createHttpError(
            400,
            "INVALID_FEATURE_ID",
            "Feature id is outside the supported range"
        ))
    }

    req.featureId = id
    next()
}
