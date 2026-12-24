import { getLayerConfig } from "../config/layerRegistry.js"
import {
    searchAllLayers,
    searchLayer as searchLayerFromDatabase
} from "../services/searchService.js"
import { createHttpError } from "../utils/httpError.js"

export const searchAll = async (req, res, next) => {
    try {
        const {
            q,
            page,
            limit
        } = req.searchQuery

        const {
            features,
            totalFeatures
        } = await searchAllLayers({
            q,
            page,
            limit
        })

        res.status(200).json({
            success: true,
            message: "Search completed successfully",
            data: {
                type: "FeatureCollection",
                features
            },
            metadata: {
                q,
                totalFeatures,
                returnedFeatures: features.length,
                page,
                limit,
                totalPages: Math.ceil(totalFeatures / limit)
            }
        })
    } catch (error) {
        next(error)
    }
}

export const searchLayer = async (req, res, next) => {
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
            q,
            page,
            limit
        } = req.searchQuery

        const {
            features,
            totalFeatures
        } = await searchLayerFromDatabase(
            req.params.layer,
            layerConfig,
            {
                q,
                page,
                limit
            }
        )

        res.status(200).json({
            success: true,
            message: "Search completed successfully",
            data: {
                type: "FeatureCollection",
                features
            },
            metadata: {
                layer: req.params.layer,
                q,
                totalFeatures,
                returnedFeatures: features.length,
                page,
                limit,
                totalPages: Math.ceil(totalFeatures / limit)
            }
        })
    } catch (error) {
        next(error)
    }
}
