# Prisma 7 cheatsheet

ใช้กับ Express + MySQL/MariaDB ตัวอย่างใช้ model `brands` และ `products` จากฐานข้อมูล `mobile_distributor` โดยตั้งชื่อ field เป็น camelCase ด้วย `@map` แล้ว ชื่อ model และ field ในห้องสอบขึ้นกับผลของ `db pull`

## Setup

```bash
npm ci                    # ตาม lock file ของ starter (รันตอนที่ยังดาวน์โหลดได้เท่านั้น)
npx prisma db pull        # อ่านตารางจากฐานข้อมูลมาเขียนเป็น model
npx prisma generate       # สร้าง client ต้องรันใหม่ทุกครั้งที่แก้ schema
```

ถ้าต้องติดตั้งทีละตัว ให้ใส่ `@7` เช่น `npm install prisma@7` ถ้าไม่ใส่จะได้เวอร์ชัน 8

`prisma7.config.ts` อ่าน `DATABASE_URL` สำหรับ CLI ส่วน `src/configs/prisma-client.js` ของ starter อ่าน `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`

### @map

```prisma
model brands {
  countryOfOrigin String @map("country_of_origin") @db.VarChar(100)
}
```

## อ่านข้อมูล

| Method                  | ได้อะไร                           | ไม่พบ  |
| ----------------------- | --------------------------------- | ------ |
| `findMany(args)`        | array                             | `[]`   |
| `findUnique({ where })` | หนึ่ง record ตาม field ที่ unique | `null` |
| `findFirst({ where })`  | record แรกที่ตรงเงื่อนไข          | `null` |
| `count({ where })`      | จำนวน record                      | `0`    |

```js
const all = await prisma.brands.findMany();
const one = await prisma.brands.findUnique({ where: { id: 1n } });
if (one === null) throw new AppError(404, "No brand found with id 1");
const first = await prisma.products.findFirst({
  where: { color: { contains: "Black" } },
});
const total = await prisma.products.count();
```

`id` เป็น `BigInt` จึงเขียน `1n` (หรือใช้ค่าที่ `idSchema` แปลงมาให้แล้ว) ตอนส่ง JSON ต้องมี BigInt replacer ซึ่ง starter มีให้ในไฟล์ app

## where

| Operator                 | ความหมาย                      | ตัวอย่าง                                |
| ------------------------ | ----------------------------- | --------------------------------------- |
| `equals`                 | เท่ากับ (เขียนค่าตรง ๆ ก็ได้) | `{ status: 'AVAILABLE' }`               |
| `contains`               | มีข้อความนี้ ไม่ต้องใส่ `%`   | `{ name: { contains: 'Pro' } }`         |
| `startsWith`, `endsWith` | ขึ้นต้น, ลงท้าย               | `{ sku: { startsWith: 'AP' } }`         |
| `gt`, `gte`, `lt`, `lte` | มากกว่า, น้อยกว่า             | `{ price: { gte: 10000, lte: 20000 } }` |
| `in`, `notIn`            | อยู่หรือไม่อยู่ใน array       | `{ color: { in: ['Black', 'White'] } }` |
| `not`                    | ไม่เท่ากับ                    | `{ status: { not: 'AVAILABLE' } }`      |

```js
await prisma.products.findMany({
  where: {
    status: { equals: "AVAILABLE" },
    name: { contains: "Pro" },
    price: { gte: 10000, lte: 50000 },
    color: { notIn: ["Gold"] },
    sku: { not: "NOPE" },
  },
});
await prisma.brands.findMany({ where: { name: { startsWith: "S" } } });
await prisma.brands.findMany({ where: { name: { endsWith: "a" } } });
await prisma.products.findMany({ where: { ramGb: { in: [8, 12] } } });
```

บน MySQL collation ปกติ `contains` ไม่สนตัวพิมพ์เล็กใหญ่ และอย่าใส่ `mode: 'insensitive'` เพราะ MySQL ไม่รองรับ จะ error

### AND, OR, NOT

หลาย field ใน object เดียวกันคือ AND อยู่แล้ว ส่วน `OR` รับ array

```js
await prisma.brands.findMany({
  where: {
    OR: [
      { countryOfOrigin: { contains: "United" } },
      { countryOfOrigin: { contains: "China" } },
    ],
    NOT: { name: { startsWith: "X" } },
  },
});
await prisma.products.findMany({
  where: { AND: [{ price: { gte: 5000 } }, { price: { lte: 30000 } }] },
});
```

### สร้าง where จาก query ที่ validate แล้ว

```js
const query = { color: "Black", minPrice: 10000, maxPrice: 50000 }; // มาจาก res.locals.input.query
const where = {};
if (query.brandId !== undefined) where.brandId = query.brandId;
if (query.color !== undefined) where.color = { contains: query.color };
if (query.minPrice !== undefined)
  where.price = { gte: query.minPrice, lte: query.maxPrice };
await prisma.products.findMany({ where });
```

### กรองข้าม relation

```js
// many-to-one: เงื่อนไขของ brand
await prisma.products.findMany({
  where: { brand: { name: { contains: "Sam" } } },
});
// one-to-many: some, every, none
await prisma.brands.findMany({
  where: { products: { some: { price: { gte: 40000 } } } },
});
await prisma.brands.findMany({ where: { products: { none: {} } } });
```

## orderBy

ใช้ array เมื่อมีหลาย key: key แรกเรียงก่อน key ถัดไปใช้ตัดสินตอนค่าเท่ากัน

```js
await prisma.products.findMany({
  orderBy: [{ price: "desc" }, { name: "asc" }],
});
await prisma.products.findMany({ orderBy: { brand: { name: "asc" } } });
```

## Pagination

`skip = (page - 1) * limit` และ `take = limit` ส่วน `count` ต้องใช้ `where` ชุดเดียวกัน

```js
const page = 2,
  limit = 10;
const where = { price: { gte: 1000 } };
const [rows, totalItems] = await Promise.all([
  prisma.products.findMany({
    where,
    skip: (page - 1) * limit,
    take: limit,
    orderBy: { id: "asc" },
  }),
  prisma.products.count({ where }),
]);
const totalPages = Math.ceil(totalItems / limit);
```

หน้าที่เกินหน้าสุดท้ายได้ `[]` ไม่ error ใน starter: `limit` default 10 สูงสุด 50 และ `apiResponse` รับ `{ page, size: limit, totalItems }`

## include และ select

|           | ได้อะไร                                  |
| --------- | ---------------------------------------- |
| `include` | ทุก field ของตัวเอง บวก relation ที่ระบุ |
| `select`  | เฉพาะ field ที่ระบุ                      |

ใช้ `include` กับ `select` ในระดับเดียวกันไม่ได้ แต่ใช้ `select` ซ้อนใน `include` ได้

```js
await prisma.products.findUnique({
  where: { id: 1n },
  include: { brand: { select: { id: true, name: true } } },
});
await prisma.brands.findUnique({
  where: { id: 1n },
  include: {
    products: {
      select: { sku: true, name: true, price: true },
      orderBy: [{ price: "desc" }, { name: "asc" }],
    },
  },
});
const rows = await prisma.products.findMany({
  take: 3,
  select: {
    sku: true,
    name: true,
    price: true,
    brand: { select: { name: true } },
  },
});
// ทำให้ brand เป็นข้อความแบน ๆ
const flat = rows.map(({ brand, ...product }) => ({
  ...product,
  brand: brand.name,
}));
// นับ relation โดยไม่โหลดข้อมูล
await prisma.brands.findMany({
  include: { _count: { select: { products: true } } },
});
```

`price` เป็น `Decimal` ใน JSON จะออกมาเป็นข้อความ เช่น `"39900"` ถ้า spec อยากได้ number ให้แปลงด้วย `Number(row.price)`

## เขียนข้อมูล

| Method                              | หมายเหตุ                                           | ไม่พบ record  |
| ----------------------------------- | -------------------------------------------------- | ------------- |
| `create({ data })`                  | คืน record ที่สร้าง ตอบ 201                        |               |
| `createMany({ data: [] })`          | คืน `{ count }`, `skipDuplicates: true` ข้ามตัวซ้ำ |               |
| `update({ where, data })`           | where ต้องเป็น field unique                        | throw `P2025` |
| `updateMany({ where, data })`       | คืน `{ count }`                                    | `count: 0`    |
| `upsert({ where, update, create })` | มีแล้วแก้ ไม่มีก็สร้าง                             |               |
| `delete({ where })`                 | ตอบ 204                                            | throw `P2025` |
| `deleteMany({ where })`             | คืน `{ count }`                                    | `count: 0`    |

```js
const brand = await prisma.brands.create({
  data: { name: "Cheatsheet Co", countryOfOrigin: "Thailand" },
});
await prisma.brands.update({
  where: { id: brand.id },
  data: { website: "https://example.com" },
});
await prisma.brands.updateMany({
  where: { name: "Cheatsheet Co" },
  data: { isActive: false },
});
await prisma.brands.upsert({
  where: { name: "Cheatsheet Co" },
  update: { countryOfOrigin: "Japan" },
  create: { name: "Cheatsheet Co", countryOfOrigin: "Japan" },
});
await prisma.brands.createMany({
  data: [{ name: "Cheatsheet Two", countryOfOrigin: "Thailand" }],
  skipDuplicates: true,
});
await prisma.brands.delete({ where: { id: brand.id } });
await prisma.brands.deleteMany({
  where: { name: { startsWith: "Cheatsheet" } },
});
```

`undefined` ใน `data` หมายถึงไม่แตะ field นั้น ส่วน `null` หมายถึงล้างค่าเป็น NULL

## Error code ที่เจอบ่อย

| Code    | เกิดเมื่อ                                      | starter ตอบ             |
| ------- | ---------------------------------------------- | ----------------------- |
| `P2002` | ค่าซ้ำใน field unique                          | 409 `UNIQUE_CONFLICT`   |
| `P2003` | ผิด foreign key เช่น ลบ brand ที่ยังมี product | 409 `RELATION_CONFLICT` |
| `P2025` | update หรือ delete record ที่ไม่มี             | 404 `NOT_FOUND`         |

รายละเอียดอยู่ใน `errors-and-status-codes.md`

## พลาดบ่อย

- ลืม `await` แล้วได้ `{}` กลับไป
- แก้ schema แล้วไม่ `generate` field ใหม่จึงไม่มี
- ส่ง `page`, `limit` เป็น string เข้า `skip`, `take`
- `count` ใช้ `where` คนละชุดกับ `findMany`
- `findUnique` ไม่พบแล้วไม่เช็ก `null`
