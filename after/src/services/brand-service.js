// ADDED: whole file. Prisma queries for brands: filters, count, paging, products relation
// CHANGED: nothing
// REMOVED: nothing
import {prisma} from '../configs/prisma-client.js'
import {AppError} from '../middlewares/error-handler.js'

export async function getAllBrands({page, limit, name, country}) {
    const where = {}
    if (name !== undefined) where.name = {contains: name}
    if (country !== undefined) where.countryOfOrigin = {contains: country}

    const [rows, totalItems] = await Promise.all([
        prisma.brands.findMany({
            where, orderBy: {id: 'asc'},
            skip: (page - 1) * limit, take: limit,
        }),
        prisma.brands.count({where}),
    ])
    return {rows, totalItems}
}

export async function getBrand(id) {
    const row = await prisma.brands.findUnique({
        where: {id},
        include: {
            products: {
                select: {id: true, sku: true, name: true, price: true},
                orderBy: [{price: 'desc'}, {name: 'asc'}],
            },
        },
    })
    if (row === null) throw new AppError(404, `No brand found with id ${id}`)
    return row
}

export async function createBrand(data) {
    return prisma.brands.create({data})
}

export async function updateBrand(id, data) {
    await getBrand(id)
    return prisma.brands.update({where: {id}, data})
}

// A brand that still has products is refused by the database: P2003, so 409.
export async function removeBrand(id) {
    await getBrand(id)
    await prisma.brands.delete({where: {id}})
}
