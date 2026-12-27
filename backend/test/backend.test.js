import test, {
    after,
    before
} from "node:test"
import assert from "node:assert/strict"
import { once } from "node:events"

import app from "../app.js"
import { pool } from "../config/database.js"

let server
let baseUrl

before(async () => {
    server = app.listen(0, "127.0.0.1")
    await once(server, "listening")

    const address = server.address()
    baseUrl = `http://127.0.0.1:${address.port}`
})

after(async () => {
    await new Promise((resolve, reject) => {
        server.close((error) => {
            if (error) {
                reject(error)
            } else {
                resolve()
            }
        })
    })

    await pool.end()
})

test("GET /api/health returns database and PostGIS information", async () => {
    const response = await fetch(`${baseUrl}/api/health`)
    const body = await response.json()

    assert.equal(response.status, 200)
    assert.equal(body.status, "success")
    assert.equal(body.data.database, "villaged_webgis")
    assert.match(body.data.postgis, /POSTGIS/)
})

test("GET /api/features/:layer returns a GeoJSON FeatureCollection", async () => {
    const response = await fetch(
        `${baseUrl}/api/features/bangunan?limit=2`
    )
    const body = await response.json()

    assert.equal(response.status, 200)
    assert.equal(body.success, true)
    assert.equal(body.data.type, "FeatureCollection")
    assert.equal(body.data.features.length, 2)
    assert.equal(body.data.features[0].type, "Feature")
    assert.equal(body.metadata.layer, "bangunan")
    assert.equal(body.metadata.limit, 2)
})

test("GET /api/features/:layer validates limit", async () => {
    const response = await fetch(
        `${baseUrl}/api/features/bangunan?limit=0`
    )
    const body = await response.json()

    assert.equal(response.status, 400)
    assert.equal(body.success, false)
    assert.equal(body.error.code, "INVALID_QUERY_PARAMETER")
})

test("GET /api/features/:layer rejects an unknown layer", async () => {
    const response = await fetch(
        `${baseUrl}/api/features/unknown`
    )
    const body = await response.json()

    assert.equal(response.status, 404)
    assert.equal(body.success, false)
    assert.equal(body.error.code, "LAYER_NOT_FOUND")
})

test("GET /api/features/perkebunan returns PostGIS data with SRID 0", async () => {
    const response = await fetch(
        `${baseUrl}/api/features/perkebunan?limit=1`
    )
    const body = await response.json()

    assert.equal(response.status, 200)
    assert.equal(body.data.features.length, 1)
    assert.equal(body.data.features[0].geometry.type, "MultiPolygon")
    assert.equal(body.data.features[0].properties["kelas laha"], "Perkebunan Kelapa")
})

test("GET /api/search returns matching GeoJSON features", async () => {
    const response = await fetch(
        `${baseUrl}/api/search?q=Rumah&limit=1`
    )
    const body = await response.json()

    assert.equal(response.status, 200)
    assert.equal(body.data.type, "FeatureCollection")
    assert.equal(body.data.features.length, 1)
    assert.equal(body.data.features[0].layer, "bangunan")
    assert.ok(body.metadata.totalFeatures > 0)
})

test("GET /api/statistics returns totals for six layers", async () => {
    const response = await fetch(`${baseUrl}/api/statistics`)
    const body = await response.json()

    assert.equal(response.status, 200)
    assert.equal(body.data.layerCount, 6)
    assert.equal(body.data.totalFeatures, 6386)
})

test("Unknown routes return consistent JSON 404", async () => {
    const response = await fetch(`${baseUrl}/api/not-found`)
    const body = await response.json()

    assert.equal(response.status, 404)
    assert.equal(body.success, false)
    assert.equal(body.error.code, "ROUTE_NOT_FOUND")
})
