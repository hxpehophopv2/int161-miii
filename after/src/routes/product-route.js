// ADDED: whole file. list, get, create, update and delete routes for products
// CHANGED: nothing
// REMOVED: nothing
import express from 'express'
import {apiResponse} from './api-response.js'
import {validate, requireJson} from '../middlewares/validate.js'
import {idParamsSchema} from '../schemas/common-schema.js'
import {productCreateSchema, productUpdateSchema, productQuerySchema} from '../schemas/product-schema.js'
import * as service from '../services/product-service.js'

const router = express.Router()

// Express 5 sends errors from async handlers to errorHandler, so no try/catch here.
router.get('/', validate({query: productQuerySchema}), async (req, res) => {
    const {query} = res.locals.input
    const {rows, totalItems} = await service.getAllProducts(query)
    return apiResponse(res, rows, {page: query.page, size: query.limit, totalItems})
})

router.get('/:id', validate({params: idParamsSchema}), async (req, res) => {
    return apiResponse(res, await service.getProduct(res.locals.input.params.id))
})

router.post('/', requireJson, validate({body: productCreateSchema}), async (req, res) => {
    return apiResponse(res, await service.createProduct(res.locals.input.body), null, 201)
})

router.put('/:id', requireJson, validate({params: idParamsSchema, body: productUpdateSchema}), async (req, res) => {
    const {params, body} = res.locals.input
    return apiResponse(res, await service.updateProduct(params.id, body))
})

router.delete('/:id', validate({params: idParamsSchema}), async (req, res) => {
    await service.removeProduct(res.locals.input.params.id)
    return res.status(204).end()
})

export default router
