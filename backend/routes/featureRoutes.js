import express from "express"
import {
    getFeatures,
    getFeatureById
} from "../controllers/featureController.js"
import { validateFeatureId } from "../middleware/validateFeatureId.js"
import { validateFeatureFilter } from "../middleware/validateFeatureFilter.js"
import { validateFeatureQuery } from "../middleware/validateFeatureQuery.js"

const router = express.Router()

router.get(
    "/:layer",
    validateFeatureQuery,
    validateFeatureFilter,
    getFeatures
)
router.get("/:layer/:id", validateFeatureId, getFeatureById)

export default router
