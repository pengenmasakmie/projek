import { getLayerConfig } from "../config/layerRegistry.js"
import {
    getOverallStatistics,
    getLayerStatistics as getLayerStatisticsFromDatabase,
    getLayerAreaStatistics as getLayerAreaStatisticsFromDatabase
} from "../services/statisticsService.js"
import { createHttpError } from "../utils/httpError.js"

export const getStatistics = async (req, res, next) => {
    try {
        const statistics = await getOverallStatistics()

        res.status(200).json({
            success: true,
            message: "Statistics retrieved successfully",
            data: statistics
        })
    } catch (error) {
        next(error)
    }
}

export const getLayerCounts = async (req, res, next) => {
    try {
        const statistics = await getOverallStatistics()

        res.status(200).json({
            success: true,
            message: "Layer statistics retrieved successfully",
            data: statistics.layers
        })
    } catch (error) {
        next(error)
    }
}

export const getLayerStatistics = async (req, res, next) => {
    try {
        const layerConfig = getLayerConfig(req.params.layer)
        if (!layerConfig) {
            throw createHttpError(
                404,
                "LAYER_NOT_FOUND",
                "Layer not found"
            )
        }

        const statistics = await getLayerStatisticsFromDatabase(layerConfig)

        res.status(200).json({
            success: true,
            message: "Layer statistics retrieved successfully",
            data: {
                layer: req.params.layer,
                ...statistics
            }
        })
    } catch (error) {
        next(error)
    }
}

export const getLayerAreaStatistics = async (req, res, next) => {
    try {
        const layerConfig = getLayerConfig(req.params.layer)
        if (!layerConfig) {
            throw createHttpError(
                404,
                "LAYER_NOT_FOUND",
                "Layer not found"
            )
        }

        if (
            layerConfig.geometryType !== "POLYGON" &&
            layerConfig.geometryType !== "MULTIPOLYGON"
        ) {
            throw createHttpError(
                400,
                "AREA_NOT_SUPPORTED",
                "Area statistics require polygon geometry"
            )
        }

        const statistics = await getLayerAreaStatisticsFromDatabase(layerConfig)

        res.status(200).json({
            success: true,
            message: "Area statistics retrieved successfully",
            data: {
                layer: req.params.layer,
                ...statistics
            }
        })
    } catch (error) {
        next(error)
    }
}
