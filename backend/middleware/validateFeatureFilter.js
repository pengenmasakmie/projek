import { getLayerConfig } from "../config/layerRegistry.js"
import { createHttpError } from "../utils/httpError.js"

const CONTROL_PARAMETERS = new Set(["page", "limit", "bbox"])

export const validateFeatureFilter = (req, res, next) => {
    const layerConfig = getLayerConfig(req.params.layer)
    if (!layerConfig) {
        return next()
    }

    const filters = []

    for (const [field, value] of Object.entries(req.query)) {
        if (CONTROL_PARAMETERS.has(field)) {
            continue
        }

        if (!layerConfig.attributes.includes(field)) {
            return next(createHttpError(
                400,
                "INVALID_FILTER_FIELD",
                `Field "${field}" is not available for layer "${req.params.layer}"`
            ))
        }

        if (typeof value !== "string") {
            return next(createHttpError(
                400,
                "INVALID_FILTER_VALUE",
                `Filter value for "${field}" must be a string`
            ))
        }

        filters.push({
            field,
            value
        })
    }

    req.featureFilters = filters
    next()
}
