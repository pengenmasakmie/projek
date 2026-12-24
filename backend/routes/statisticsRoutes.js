import express from "express"
import {
    getStatistics,
    getLayerCounts,
    getLayerStatistics,
    getLayerAreaStatistics
} from "../controllers/statisticsController.js"

const router = express.Router()

router.get("/", getStatistics)
router.get("/layers", getLayerCounts)
router.get("/:layer/area", getLayerAreaStatistics)
router.get("/:layer", getLayerStatistics)

export default router
