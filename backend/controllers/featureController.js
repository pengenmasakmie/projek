import { getLayerConfig } from "../config/layerRegistry.js"
import {
    getFeatures as getFeaturesFromDatabase,
    getFeatureById as getFeatureByIdFromDatabase
} from "../services/featureService.js"
import { createHttpError } from "../utils/httpError.js"

export const getFeatures = async (req, res, next) => {
    try {
        const layerConfig = getLayerConfig(req.params.layer)
        if (!layerConfig) {
            throw createHttpError(
                404,
                "LAYER_NOT_FOUND",
                "Layer not found"
            )
        }

        const {
            page,
            limit,
            bbox,
            filters
        } = req.featureQuery

        const {
            features,
            totalFeatures
        } = await getFeaturesFromDatabase(layerConfig, {
            page,
            limit,
            bbox,
            filters: req.featureFilters
        })

        res.status(200).json({
            success: true,
            message: "Features retrieved successfully",
            data: {
                type: "FeatureCollection",
                features
            },
            metadata: {
                layer: req.params.layer,
                totalFeatures,
                returnedFeatures: features.length,
                page,
                limit,
                totalPages: Math.ceil(totalFeatures / limit),
                bbox,
                bboxSrid: bbox ? 4326 : null,
                filters: Object.fromEntries(
                    req.featureFilters.map(({ field, value }) => [field, value])
                )
            }
        })
    } catch (error) {
        next(error)
    }
}

export const getFeatureById = async (req, res, next) => {
    try {
        const layerConfig = getLayerConfig(req.params.layer)
        if (!layerConfig) {
            throw createHttpError(
                404,
                "LAYER_NOT_FOUND",
                "Layer not found"
            )
        }

        const feature = await getFeatureByIdFromDatabase(
            layerConfig,
            req.featureId
        )

        if (!feature) {
            throw createHttpError(
                404,
                "FEATURE_NOT_FOUND",
                "Feature not found"
            )
        }

        res.status(200).json({
            success: true,
            message: "Feature retrieved successfully",
            data: feature,
            metadata: {
                layer: req.params.layer
            }
        })
    } catch (error) {
        next(error)
    }
}
