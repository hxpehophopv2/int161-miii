# Practical exam spec (assumed)

> This is not the lecturer's spec. I wrote it to practise with. The real tables, routes, field rules and messages are unknown, and the spec printed in the exam paper replaces everything here.

Time: 120 minutes. The lecturer said this in class 15; the exam announcement does not repeat it.

Where each rule comes from is marked like this:

- **[starter]** it is in the code the lecturer handed out
- **[lecture]** it was shown or said in class 12 to 15
- **[guess]** I made it up to have something concrete

## 0. Setup

- Start from `before/` and keep its folder structure. **[starter]** You may add or remove modules.
- Database: `mobile_distributor`, standing in for `int161_exam_db`. **[guess]** Tables: `brands` and `products`, one brand has many products.
- Port 3000. **[starter]**
- Put your ID in `STUDENT_ID` in the app file. **[starter]**
- Base path: `/api`. **[guess]** The real one is probably in the exam paper.
- Prisma 7 with `db pull`. Use camelCase names in the API (`brandId`, `ramGb`). **[lecture]**

## 1. Response formats

Success **[starter]**: `{ "success": true, "data": ... }`. A list also has `pagination` and `timestamp`.

`pagination` is `{ page, size, total, totalPages, hasNextPage, hasPrevPage }`. `hasNextPage` is true while `page < totalPages`. **[guess]** The starter ships `page >= totalPages`.

`id` values come back as strings (BigInt) **[starter]**. `price` comes back as a string such as `"48900"` (Prisma Decimal), and `releaseDate` as an ISO timestamp.

## 2. Errors

| Case | Status | Code | Source |
|---|---|---|---|
| Body, query or params break the schema | 400 | `VALIDATION_FAILED` | [starter] |
| Malformed JSON | 400 | `BAD_REQUEST` | [guess] |
| Row or route does not exist | 404 | `NOT_FOUND` | [starter] |
| Duplicate unique value (P2002) | 409 | `UNIQUE_CONFLICT` | [starter] |
| Broken relation (P2003) | 409 | `RELATION_CONFLICT` | [starter] |
| POST or PUT without `application/json` | 415 | `UNSUPPORTED_MEDIA_TYPE` | [starter] |
| Anything unexpected | 500 | `INTERNAL_SERVER_ERROR` | [starter] |

**Validation failure**

```
GET /api/products?limit=51
```

Response `400`:

```json
{
  "success": false,
  "code": "VALIDATION_FAILED",
  "errors": [
    {
      "field": "query.limit",
      "message": "Too big: expected number to be <=50"
    }
  ]
}
```

**Malformed JSON**

```
POST /api/products
```

Request body:

```json
{"sku":
```

Response `400`:

```json
{
  "success": false,
  "error": {
    "code": "BAD_REQUEST",
    "message": "Unexpected end of JSON input"
  },
  "timestamp": "2026-12-07T15:08:53.952Z"
}
```

**Wrong media type**

```
POST /api/products
```

Request body:

```json
x
```

Response `415` (this one has a different envelope in the starter):

```json
{
  "error": {
    "code": "UNSUPPORTED_MEDIA_TYPE"
  }
}
```

**Unknown route**

```
GET /api/nothing
```

Response `404`:

```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "No route GET /api/nothing"
  },
  "timestamp": "2026-12-07T15:08:53.965Z"
}
```

## 3. Pagination (every list)

| Query | Rule | Source |
|---|---|---|
| `page` | whole number from 1 to 1000000, default 1 | [starter] |
| `limit` | whole number from 1 to 50, default 10 | [starter] |

A page past the end answers 200 with an empty `data` array. Unknown query keys are rejected. Lists are sorted by `id` ascending. **[lecture]**

## 4. Products

### 4.1 GET /api/products

| Query | Rule | Source |
|---|---|---|
| `brandId` | positive integer, exact match | [starter] |
| `name` | 4 to 50 characters, contains | [starter] |
| `color` | 1 to 30 characters, contains | [starter] |
| `minPrice`, `maxPrice` | send both or neither; swapped if min is above max | [starter] |

Text matching ignores case (MySQL collation). Each item has the brand's name as a plain string in `brand`. **[lecture]**

**First page**

```
GET /api/products?limit=2
```

Response `200`:

```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "sku": "APL-IP15PM-256-NT",
      "name": "iPhone 15 Pro Max",
      "category": "FLAGSHIP",
      "price": "48900",
      "ramGb": 8,
      "storageGb": 256,
      "color": "Natural Titanium",
      "stockQuantity": 15,
      "status": "AVAILABLE",
      "releaseDate": "2023-09-22T00:00:00.000Z",
      "brand": "Apple"
    }
  ],
  "pagination": {
    "page": 1,
    "size": 2,
    "total": 75,
    "totalPages": 38,
    "hasNextPage": true,
    "hasPrevPage": false
  },
  "timestamp": "2026-12-07T15:08:53.829Z"
}
```

**Only one price**

```
GET /api/products?minPrice=1
```

Response `400`:

```json
{
  "success": false,
  "code": "VALIDATION_FAILED",
  "errors": [
    {
      "field": "query.minPrice",
      "message": "Provide both minPrice and maxPrice, or neither"
    }
  ]
}
```

**Unknown query key**

```
GET /api/products?category=x
```

Response `400`:

```json
{
  "success": false,
  "code": "VALIDATION_FAILED",
  "errors": [
    {
      "field": "query",
      "message": "Unrecognized key: \"category\""
    }
  ]
}
```

### 4.2 GET /api/products/{id}

Returns every column, plus `brand` as an object with `id`, `name` and `countryOfOrigin`. **[lecture]**

**Found**

```
GET /api/products/1
```

Response `200`:

```json
{
  "success": true,
  "data": {
    "id": "1",
    "sku": "APL-IP15PM-256-NT",
    "name": "iPhone 15 Pro Max",
    "brandId": "1",
    "category": "FLAGSHIP",
    "price": "48900",
    "ramGb": 8,
    "storageGb": 256,
    "color": "Natural Titanium",
    "stockQuantity": 15,
    "status": "AVAILABLE",
    "releaseDate": "2023-09-22T00:00:00.000Z",
    "createdAt": "2024-01-10T10:00:00.000Z",
    "updatedAt": "2024-01-10T10:00:00.000Z",
    "brand": {
      "id": "1",
      "name": "Apple",
      "countryOfOrigin": "United States"
    }
  }
}
```

**Not found**

```
GET /api/products/9999
```

Response `404`:

```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "No product found with id 9999"
  },
  "timestamp": "2026-12-07T15:08:53.884Z"
}
```

### 4.3 POST /api/products

| Field | Rule |
|---|---|
| `sku` | required, 1 to 50 characters, unique |
| `name` | required, 1 to 150 |
| `brandId` | required, an existing brand |
| `category`, `color` | required, 1 to 50 |
| `price` | required, 0 to 99999999.99, at most 2 decimals, number or string |
| `ramGb`, `storageGb` | required whole numbers, 0 or more |
| `stockQuantity` | optional, default 0 |
| `status` | optional, up to 30, default `AVAILABLE` |
| `releaseDate` | optional or null, `YYYY-MM-DD`, year 2000 to this year |

Unknown fields are rejected. The fields come from the starter's sample schema. Accepting a number for `price` is **[guess]**: the starter takes only a string.

**Created**

```
POST /api/products
```

Request body:

```json
{
  "sku": "TEST-001",
  "name": "Test Phone",
  "brandId": 1,
  "category": "BUDGET",
  "price": 9999.5,
  "ramGb": 8,
  "storageGb": 128,
  "color": "Black",
  "releaseDate": "2024-05-01"
}
```

Response `201`:

```json
{
  "success": true,
  "data": {
    "id": "76",
    "sku": "TEST-001",
    "name": "Test Phone",
    "category": "BUDGET",
    "price": "9999.5",
    "ramGb": 8,
    "storageGb": 128,
    "color": "Black",
    "stockQuantity": 0,
    "status": "AVAILABLE",
    "releaseDate": "2024-05-01T00:00:00.000Z",
    "brand": "Apple"
  }
}
```

**Same sku again**

```
POST /api/products
```

Request body:

```json
{
  "sku": "TEST-001",
  "name": "Test Phone",
  "brandId": 1,
  "category": "BUDGET",
  "price": 9999.5,
  "ramGb": 8,
  "storageGb": 128,
  "color": "Black",
  "releaseDate": "2024-05-01"
}
```

Response `409`:

```json
{
  "success": false,
  "error": {
    "code": "UNIQUE_CONFLICT",
    "message": "Unique constraint failed on the constraint: `sku`"
  },
  "timestamp": "2026-12-07T15:08:53.922Z"
}
```

**Brand does not exist**

```
POST /api/products
```

Request body:

```json
{
  "sku": "TEST-002",
  "name": "Test Phone",
  "brandId": "999",
  "category": "BUDGET",
  "price": 9999.5,
  "ramGb": 8,
  "storageGb": 128,
  "color": "Black",
  "releaseDate": "2024-05-01"
}
```

Response `409`:

```json
{
  "success": false,
  "error": {
    "code": "RELATION_CONFLICT",
    "message": "Foreign key constraint violated on the fields: (`brand_id`)"
  },
  "timestamp": "2026-12-07T15:08:53.927Z"
}
```

### 4.4 PUT /api/products/{id}

Any subset of the create fields, at least one. **[starter]** Unsent fields stay as they are.

**Change one field**

```
PUT /api/products/76
```

Request body:

```json
{
  "price": "100.25"
}
```

Response `200`:

```json
{
  "success": true,
  "data": {
    "id": "76",
    "sku": "TEST-001",
    "name": "Test Phone",
    "category": "BUDGET",
    "price": "100.25",
    "ramGb": 8,
    "storageGb": 128,
    "color": "Black",
    "stockQuantity": 0,
    "status": "AVAILABLE",
    "releaseDate": "2024-05-01T00:00:00.000Z",
    "brand": "Apple"
  }
}
```

**Empty body**

```
PUT /api/products/76
```

Request body:

```json
{}
```

Response `400`:

```json
{
  "success": false,
  "code": "VALIDATION_FAILED",
  "errors": [
    {
      "field": "body",
      "message": "At least one field is required"
    }
  ]
}
```

### 4.5 DELETE /api/products/{id}

`204` with no body, `404` if it is already gone. **[lecture]**

**Deleted**

```
DELETE /api/products/76
```

Response `204`:

No body.

## 5. Brands [guess]

The starter has no brand code, so this whole section is my guess.

| Route | Notes |
|---|---|
| `GET /api/brands` | filters `name` and `country` (contains), plus pagination |
| `GET /api/brands/{id}` | includes `products` (`id`, `sku`, `name`, `price`), price high to low, then name |
| `POST /api/brands` | `name` (required, unique), `countryOfOrigin` (required), `website`, `isActive` |
| `PUT /api/brands/{id}` | any subset, at least one field |
| `DELETE /api/brands/{id}` | 204; 409 while the brand still has products |

**Filtered list**

```
GET /api/brands?country=united&limit=2
```

Response `200`:

```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "name": "Apple",
      "countryOfOrigin": "United States",
      "website": "https://www.apple.com",
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "size": 2,
    "total": 4,
    "totalPages": 2,
    "hasNextPage": true,
    "hasPrevPage": false
  },
  "timestamp": "2026-12-07T15:08:53.968Z"
}
```

**One brand with its products**

```
GET /api/brands/1
```

Response `200`:

```json
{
  "success": true,
  "data": {
    "id": "1",
    "name": "Apple",
    "countryOfOrigin": "United States",
    "website": "https://www.apple.com",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "products": [
      {
        "id": "1",
        "sku": "APL-IP15PM-256-NT",
        "name": "iPhone 15 Pro Max",
        "price": "48900"
      }
    ]
  }
}
```

**Delete a brand that has products**

```
DELETE /api/brands/1
```

Response `409`:

```json
{
  "success": false,
  "error": {
    "code": "RELATION_CONFLICT",
    "message": "Foreign key constraint violated on the fields: (`brand_id`)"
  },
  "timestamp": "2026-12-07T15:08:54.013Z"
}
```

## 6. Self check

- [ ] The server starts with no errors
- [ ] `?limit=2` shows `hasNextPage: true`; the last page shows `false`
- [ ] `?page=2` is accepted
- [ ] Filters work alone and together, and the price pair swaps
- [ ] `?limit=51`, `?minPrice=1` and `?foo=1` give 400
- [ ] A missing id gives 404 on GET, PUT and DELETE
- [ ] A repeated sku gives 409
- [ ] Broken JSON gives 400 and `text/plain` gives 415
- [ ] Errors are JSON, never an HTML page
