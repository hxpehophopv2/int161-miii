// ADDED: whole file. Prisma queries for products: filters, count, paging, brand relation
// CHANGED: nothing
// REMOVED: nothing
import {prisma} from '../configs/prisma-client.js'
import {AppError} from '../middlewares/error-handler.js'

const productSelect = {
    id: true, sku: true, name: true, category: true, price: true,
    ramGb: true, storageGb: true, color: true, stockQuantity: true,
    status: true, releaseDate: true,
    brand: {select: {name: true}},
}
const flatten = ({brand, ...product}) => ({...product, brand: brand.name})

export async function getAllProducts({page, limit, brandId, name, color, minPrice, maxPrice}) {
    const where = {}
    if (brandId !== undefined) where.brandId = brandId
    if (name !== undefined) where.name = {contains: name}
    if (color !== undefined) where.color = {contains: color}
    if (minPrice !== undefined) where.price = {gte: minPrice, lte: maxPrice}

    const [rows, totalItems] = await Promise.all([
        prisma.products.findMany({
            where, select: productSelect, orderBy: {id: 'asc'},
            skip: (page - 1) * limit, take: limit,
        }),
        prisma.products.count({where}),
    ])
    return {rows: rows.map(flatten), totalItems}
}

export async function getProduct(id) {
    const row = await prisma.products.findUnique({
        where: {id},
        include: {brand: {select: {id: true, name: true, countryOfOrigin: true}}},
    })
    if (row === null) throw new AppError(404, `No product found with id ${id}`)
    return row
}

export async function createProduct(data) {
    return flatten(await prisma.products.create({data, select: productSelect}))
}

export async function updateProduct(id, data) {
    await getProduct(id) // same 404 message as GET
    return flatten(await prisma.products.update({where: {id}, data, select: productSelect}))
}

export async function removeProduct(id) {
    await getProduct(id)
    await prisma.products.delete({where: {id}})
}
