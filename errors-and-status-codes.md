# Error handling และ status code

อ้างอิงจากไฟล์ของ starter response ตัวอย่างทั้งหมดได้จากการรัน `after/` กับ `mobile_distributor` โค้ดใน `after/` ต่างจาก starter บางจุด (ดูท้ายไฟล์) ถ้า spec ในข้อสอบเขียนต่างจากนี้ ให้ทำตาม spec

## Status code ที่ใช้

| Status | ใช้เมื่อ | ใครส่ง |
| --- | --- | --- |
| 200 | อ่านหรือแก้สำเร็จ | `apiResponse` |
| 201 | สร้างสำเร็จ | `apiResponse(res, data, null, 201)` |
| 204 | ลบสำเร็จ ไม่มี body | `res.status(204).end()` |
| 400 | input ไม่ผ่าน schema หรือ JSON พัง | `validate`, `express.json` |
| 404 | ไม่พบ record หรือ route | `AppError(404)`, `P2025` |
| 409 | ค่าซ้ำ หรือผิด foreign key | `P2002`, `P2003` |
| 415 | `Content-Type` ไม่ใช่ `application/json` | `requireJson` |
| 500 | error ที่ไม่ได้จัดการ | `errorHandler` |

สไลด์ใช้ 422 สำหรับ schema ไม่ผ่าน แต่ `validate` ของ starter ตอบ 400

## AppError และ errorHandler

```js
// src/middlewares/error-handler.js
throw new AppError(404, `No product found with id ${id}`);
```

`AppError` ตั้ง `errorCode` จากชื่อ status ให้เอง เช่น 404 เป็น `NOT_FOUND` ส่วน `errorHandler` ต้อง mount หลัง router ทุกตัว

```js
app.use('/api/products', productRouter);
app.use(errorHandler);
```

ใน starter ยังไม่ได้ mount ถ้าลืม error จะออกมาเป็นหน้า HTML ของ Express

Express 5 ส่ง error จาก `async` handler ไปที่ `errorHandler` เอง จึงไม่ต้องครอบ `try/catch`

## Prisma error ที่ starter แปลงให้

| Prisma code | Status | `error.code` |
| --- | --- | --- |
| `P2002` | 409 | `UNIQUE_CONFLICT` |
| `P2003` | 409 | `RELATION_CONFLICT` |
| `P2025` | 404 | `NOT_FOUND` |

`message` คือบรรทัดสุดท้ายของข้อความจาก Prisma

## รูปแบบ response

มีสามรูปแบบที่ไม่เหมือนกัน ตอนเทียบกับ spec ให้ดูทีละ field

### จาก errorHandler

```json
{
  "success": false,
  "error": { "code": "NOT_FOUND", "message": "No product found with id 999999" },
  "timestamp": "2026-12-07T15:40:39.389Z"
}
```

| กรณี | Status | `error.code` | `error.message` |
| --- | --- | --- | --- |
| ไม่มี route | 404 | `NOT_FOUND` | `No route GET /api/nothing` |
| JSON พัง | 400 | `BAD_REQUEST` | `Unexpected end of JSON input` |
| ชื่อ brand ซ้ำ | 409 | `UNIQUE_CONFLICT` | ``Unique constraint failed on the constraint: `name` `` |
| ลบ brand ที่ยังมี product | 409 | `RELATION_CONFLICT` | ``Foreign key constraint violated on the fields: (`brand_id`)`` |
| สร้าง product ด้วย `brandId` ที่ไม่มี | 409 | `RELATION_CONFLICT` | ข้อความเดียวกับแถวบน |

### จาก validate

ไม่มี `error` และไม่มี `timestamp`

```json
{
  "success": false,
  "code": "VALIDATION_FAILED",
  "errors": [
    { "field": "body.name", "message": "Invalid input: expected string, received undefined" },
    { "field": "body.countryOfOrigin", "message": "Invalid input: expected string, received undefined" }
  ]
}
```

| Request | `field` | `message` |
| --- | --- | --- |
| `?limit=500` | `query.limit` | `Too big: expected number to be <=50` |
| `?foo=1` | `query` | `Unrecognized key: "foo"` |
| `/products/abc` | `params.id` | `Invalid string: must match pattern /^[1-9]\d*$/` |
| `PUT` ด้วย `{}` | `body` | `At least one field is required` |

### จาก requireJson

```json
{ "error": { "code": "UNSUPPORTED_MEDIA_TYPE" } }
```

### เมื่อสำเร็จ

```json
{
  "success": true,
  "data": [],
  "pagination": { "page": 1, "size": 2, "total": 75, "totalPages": 38, "hasNextPage": true, "hasPrevPage": false },
  "timestamp": "2026-12-07T15:40:39.359Z"
}
```

response ที่ไม่มี pagination มีแค่ `success` กับ `data`

## ลำดับ middleware ใน route

```js
router.put('/:id', requireJson, validate({ params: idParamsSchema, body: productUpdateSchema }), handler);
```

อ่านค่าที่ตรวจแล้วจาก `res.locals.input` ไม่ใช่ `req.body`

## Authentication (ออกเฉพาะปรนัย)

| Status | เมื่อไหร่ |
| --- | --- |
| 401 | ไม่มี token, header ผิดรูป, token ผิดหรือหมดอายุ, ใช้ refresh token แทน access token |
| 403 | token ถูก แต่ role ไม่ได้รับอนุญาต |
| 503 | ดึง public key มาตรวจไม่ได้ |

## จุดที่ after/ ต่างจาก starter

| เรื่อง | starter | after/ |
| --- | --- | --- |
| `hasNextPage` | `page >= totalPages` | `page < totalPages` |
| JSON พัง | 400 พร้อม `INTERNAL_SERVER_ERROR` | 400 พร้อม `BAD_REQUEST` |
| ราคาเป็น number ใน JSON | ไม่ผ่าน | ผ่าน |
| `?page=2` | 400 | ใช้ได้ |
| route ที่ไม่มี | หน้า HTML | 404 JSON |

500 ของทั้งสองแบบส่งข้อความ error จริงกลับไปให้ client
