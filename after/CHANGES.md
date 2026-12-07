# What I changed from the starter

`before/` is the starter as handed out. `after/` is my finished version. Every new or edited source file also starts with its own ADDED, CHANGED and REMOVED note. The exam spec beats everything here.

## ADDED

| File | What |
|---|---|
| `src/routes/brand-route.js`, `product-route.js` | list, get, create, update and delete |
| `src/services/brand-service.js`, `product-service.js` | the Prisma queries, with filters, paging and relations |
| `src/schemas/brand-schema.js`, `product-schema.js` | brand schemas; the product one re-exports the sample |
| `src/app-for-STUDENT_ID.js` | both routers, a JSON 404 for unknown routes, and the error handler (it was written but never mounted) |
| `src/schemas/sample-zod-schema.js` | `...paginationFields`, because `?page=2` got a 400 |
| `prisma/schema.prisma` | the `brands` and `products` models |
| `package.json` | an `npm start` script. Rename the file in it when you rename the app file |
| `spec.md` | an assumed spec to practise against |
| `CHANGES.md` | this file |

## CHANGED

| File | What | Undo if the spec disagrees |
|---|---|---|
| `src/routes/api-response.js` | `hasNextPage` is `page < totalPages`. It was `page >= totalPages`, so page 1 of 38 said there was no next page | put the old line back |
| `src/schemas/common-schema.js` | `priceSchema` takes a number or a string. A JSON `"price": 100` used to fail | copy `priceSchema` from `before/` |
| `src/schemas/common-schema.js` | the price message says "0 to" where it had a dash | copy the old message if a test compares it |
| `src/middlewares/error-handler.js` | broken JSON answers `BAD_REQUEST`. It used to answer 400 with `INTERNAL_SERVER_ERROR` | restore the old `errorCode` line |
| `package-lock.json` | updated after removing `"7"` | not needed |

## REMOVED

| File | What |
|---|---|
| `package.json` | the dependency `"7"`, which looks like a slip while typing an install command |
| `package.json` | the placeholder `test` script, replaced by `start` |
| `src/app-for-STUDENT_ID.js` | the placeholder comment `// appForId.use("/api/???",yourRoute)` |
| `src/schemas/common-schema.js` | `.max(11)` on `priceSchema`; the regex already limits the length |

`package.json` cannot hold comments, so its notes are only here.

## Left alone on purpose

- `validate.js`, `prisma-client.js`, `sample-route.js`, `example-service.js`, `prisma7.config.ts` and `.env.example` are untouched.
- The 415 response has a different shape from the other errors.
- A success response without pagination has no `timestamp`.
- A 500 sends the raw error message to the client. Fine for practice, not something to ship.

## Running it

1. Copy `.env.example` to `.env` and fill in your database user and password. For practice, put `mobile_distributor` in `DATABASE_URL` and `DB_NAME` instead of `int161_exam_db`.
2. `npm ci` (installs exactly what the lock file lists; it deletes `node_modules` first, so run it only while you have network)
3. `npx prisma generate`
4. `npm start`

## On exam day

The tables will be different, so the routes and services will not drop in as they are.

1. Run `npx prisma db pull`. It replaces my two models with the tables of the new database, in their original snake_case names.
2. Add `@map` names if the spec uses camelCase, then `npx prisma generate`. Pulling the same database again keeps your renames.
3. Copy `product-service.js` and `product-route.js` as your pattern and change the model, fields and filters.
4. Set the paths in the app file to what the spec says.

The files you can most likely reuse without edits: `error-handler.js`, `validate.js`, `api-response.js`, `common-schema.js` and `prisma-client.js`.
