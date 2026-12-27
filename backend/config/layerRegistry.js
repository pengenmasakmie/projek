export const LAYER_REGISTRY = Object.freeze({
    area_terbuka: Object.freeze({
        table: "area terbuka",
        primaryKey: "gid",
        geometryColumn: "geom",
        geometryType: "MULTIPOLYGON",
        srid: 32749,
        attributes: ["kelas area", "sumber dat"],
        categoryField: "kelas area"
    }),
    bangunan: Object.freeze({
        table: "bangunan",
        primaryKey: "gid",
        geometryColumn: "geom",
        geometryType: "MULTIPOLYGON",
        srid: 32749,
        attributes: ["sumber dat", "tipe", "nama"],
        categoryField: "tipe"
    }),
    jalan: Object.freeze({
        table: "jalan",
        primaryKey: "gid",
        geometryColumn: "geom",
        geometryType: "MULTIPOLYGON",
        srid: 32749,
        attributes: ["sumber dat", "nama jalan", "fungsi", "status"],
        categoryField: "fungsi"
    }),
    perairan: Object.freeze({
        table: "perairan",
        primaryKey: "gid",
        geometryColumn: "geom",
        geometryType: "MULTIPOLYGON",
        srid: 32749,
        attributes: ["kelas area", "sumber dat", "nama area"],
        categoryField: "kelas area"
    }),
    pertanian_peternakan: Object.freeze({
        table: "pertanian dan peternakan",
        primaryKey: "gid",
        geometryColumn: "geom",
        geometryType: "MULTIPOLYGON",
        srid: 32749,
        attributes: ["sumber dat", "kelas"],
        categoryField: "kelas"
    }),
    perkebunan: Object.freeze({
        table: "perkebunan",
        primaryKey: "gid",
        geometryColumn: "geom",
        geometryType: "MULTIPOLYGON",
        srid: 32749,
        storageSrid: 0,
        attributes: ["sumber dat", "kelas laha"],
        categoryField: "kelas laha"
    })
})

export const getLayerConfig = (layer) => LAYER_REGISTRY[layer] ?? null

export const quoteIdentifier = (identifier) =>
    `"${identifier.replaceAll("\"", "\"\"")}"`

export const getQualifiedTableName = ({ table }) =>
    `public.${quoteIdentifier(table)}`

export const getGeometryExpression = ({ geometryColumn, srid, storageSrid }) => {
    const geometry = quoteIdentifier(geometryColumn)

    return storageSrid === 0
        ? `ST_SetSRID(${geometry}, ${srid})`
        : geometry
}
