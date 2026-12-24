import express from "express"
import {
    searchAll,
    searchLayer
} from "../controllers/searchController.js"
import { validateSearchQuery } from "../middleware/validateSearchQuery.js"

const router = express.Router()

router.get("/", validateSearchQuery, searchAll)
router.get("/:layer", validateSearchQuery, searchLayer)

export default router
