# Module III Lab Exam

## The Exam at a Glance

### Multiple choice

- 55 questions, one answer each.
- 1 hour, closed book. Plan your time.
- Prisma pagination, filtering and relations.
- Authentication and authorization.
- Input validation.

### Practical

- Prisma pagination, filtering and relations.
- Input validation and the exception handler.
- No authentication or authorization in the listed topics.
- 2 hours, with downloads in the first 15 minutes. Both come from class 15, and the announcement does not repeat them.

> This page follows the lecturer's exam announcement, answers and starter project. The Module II pages in the sidebar are an earlier lab exam with a raw SQL template.

## What You Get and What You Do

### You get

- A starter project, handed out in the exam room, with Express, a MySQL adapter, Prisma and Zod in package.json.
- The database int161_exam_db.
- A spec inside the exam paper.
- The real scoring tests, about 55 cases. The number may be reduced.
- Your own materials, as last time. We read that answer as the practical, because the multiple choice is closed book.

### You do

- Keep the project structure you are given.
- Use the provided code or rewrite it yourself.
- Add or remove modules if you need to.
- Write the schema, services, routes, validation and error handling the spec asks for.

### Not allowed or unknown

- Another repo or project structure is not allowed.
- The project carries a built-in engine that checks how the code is written.
- Unknown: the tables inside int161_exam_db and the network rules.
- Ask questions only in the General channel of the course.

## How It Is Graded

- The tests in the room give the real score. There is no separate mock test.
- There are about 55 detailed cases, and the number is still being decided.
- The expected behaviour is written in the spec inside the exam paper.
- In class 15 the lecturer said the checking mostly reads the response body, and some message text must match exactly.

| Topic | Multiple choice | Practical |
| --- | --- | --- |
| Prisma: pagination, filtering, relations | Yes | Yes |
| Input validation | Yes | Yes |
| Exception handler | Not listed | Yes |
| Authentication, authorization | Yes | Not listed |

## Before Exam Day

- Practise on the starter structure until the order below feels automatic.
- 55 questions in 60 minutes is about 65 seconds each. Skip a hard one and come back.
- The multiple choice is closed book, so revise the ideas, including z.object against z.strictObject and 401 against 403.
- Prepare the materials you will bring: your own working schemas, services and routes.

Class 12, Class 13, Class 14, Class 15

## Step by Step

### 1. Read the spec

Note every route, the query fields, the response shape, the status codes and the message text. The spec beats the sample code and this page.

### 2. Open the starter and install

Keep its folders and check you opened the one that holds package.json. Run npm ci once, inside the first 15 minutes: it installs exactly what the lock file lists. Never run it after that window, because it deletes node_modules first. With no lock file, run npm install with no package name. Naming prisma without @7 installs version 8.

```bash
npm ci
```

### 3. Fill in .env

Set DATABASE_URL for the Prisma CLI and the DB_ values for the client. Both must point at int161_exam_db.

### 4. Pull the tables and generate

db pull writes the models. Add camelCase names with @map if the spec uses them, then generate.

```bash
npx prisma db pull
npx prisma generate
```

Details in Class 12

### 5. Mount the router and the error handler

Add them to the app file, then run it. The error handler goes after every router.

```bash
node src/app-for-YOUR_ID.js
```

Details in Class 7

### 6. Write the schemas

Build them from common-schema.js. GET list validates query, GET and DELETE by id validate params, POST validates body, PUT validates params and body.

Details in Class 14

### 7. Write the services

Build where from an empty object, add include or select for relations, and sort with orderBy.

Details in Class 15

### 8. Add pagination

skip and take for the rows, count with the same where for the total.

Details in Class 15

### 9. Handle the errors

Throw new AppError(404, message) when a row is missing. Express 5 passes an error from an async handler to errorHandler for you. P2002 and P2003 become 409 and P2025 becomes 404.

### 10. Run the tests and fix

These tests give the real score. Compare the body field by field and copy message strings exactly.

- [ ] 1. Read the whole spec (10 min)
- [ ] 2. Open the starter and npm ci (5 min)
- [ ] 3. Fill in .env for int161_exam_db (5 min)
- [ ] 4. db pull, @map, generate (15 min)
- [ ] 5. Mount the router and errorHandler (5 min)
- [ ] 6. Zod schemas and validate (15 min)
- [ ] 7. Services: filtering and relations (20 min)
- [ ] 8. Pagination with count (15 min)
- [ ] 9. Error cases: 400, 404, 409 (15 min)
- [ ] 10. Run the tests and fix (15 min)

The minutes are our suggested split of a 2 hour practical. The lecturer did not set them.

## The Starter Project

This describes the sample starter the lecturer shared. The one handed out in the room may differ, so read it before you type.

| File | What it gives you |
| --- | --- |
| `src/app-for-YOUR_ID.js` | Express with express.json, the BigInt JSON replacer, a request log and port 3000. The router line is a comment for you to fill in. |
| `src/configs/prisma-client.js` | The Prisma client with the MariaDB adapter, reading the DB_ values. |
| `src/middlewares/error-handler.js` | AppError(status, message) and errorHandler, which also maps Prisma errors. |
| `src/middlewares/validate.js` | validate({ body, params, query }) and requireJson (415). |
| `src/routes/api-response.js` | apiResponse(res, data, pagination, status) for the success shape. |
| `src/routes/sample-route.js` | The five route stubs: list, get, create, update, delete. |
| `src/services/example-service.js` | Empty service functions for the same five. |
| `src/schemas/common-schema.js` | Ready pieces: idSchema, text, priceSchema, dateSchema, paginationFields, nonEmptyPatch. |
| `src/schemas/sample-zod-schema.js` | A product create, update and filter schema to copy from. |
| `prisma/schema.prisma, prisma7.config.ts` | The generator and datasource only. There are no models until you run db pull. The Prisma CLI loads this config by itself. |

### Traps in the sample

- errorHandler is not mounted. Without app.use(errorHandler), an error comes back as an HTML page.
- The client reads DB_HOST, DB_USER, DB_PASSWORD and DB_NAME. The sample .env sets only DATABASE_URL, and for another database.
- The sample productQuerySchema is strict and has no paginationFields, so ?page=2 is rejected as an unknown key.
- The page rules differ from Class 14: limit defaults to 10 and stops at 50.
- apiResponse takes { page, size, totalItems }. Pass your limit as size, and get totalItems from count({ where }). The recordings did not cover count.
- hasNextPage is written as page >= totalPages. Page 1 of 3 answers false, which looks inverted. Follow the spec.
- priceSchema accepts only a string. A JSON number such as 100 fails.
- validate answers 400 with success, code and errors[], not the 422 shape from the slides.

### Lines you will write

Model and field names depend on what db pull gives you. The paginated route is our example and was not run against a database.

`.env`

```dotenv
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/int161_exam_db"
DB_HOST="localhost"
DB_PORT="3306"
DB_USER="USER"
DB_PASSWORD="PASSWORD"
DB_NAME="int161_exam_db"
```

`src/app-for-YOUR_ID.js, before app.listen`

```js
import productRouter from './routes/product-route.js';
import { errorHandler } from './middlewares/error-handler.js';

app.use('/api/products', productRouter); // use the path in the spec
app.use(errorHandler); // after every router
```

`paginated list, split into your schema, service and route files`

```js
// schema: the page fields go inside strictObject, before any .refine
export const productQuerySchema = z.strictObject({
  name: text(50, 4).optional(),
  ...paginationFields,
});

// service
export async function getAll({ page, limit, name }) {
  const where = name ? { name: { contains: name } } : {};
  const [rows, totalItems] = await Promise.all([
    prisma.products.findMany({ where, skip: (page - 1) * limit, take: limit }),
    prisma.products.count({ where }),
  ]);
  return { rows, totalItems };
}

// route
router.get('/', validate({ query: productQuerySchema }), async (req, res) => {
  const { page, limit } = res.locals.input.query;
  const { rows, totalItems } = await getAll(res.locals.input.query);
  return apiResponse(res, rows, { page, size: limit, totalItems });
});
```

## When It Breaks

| What you see | Fix |
| --- | --- |
| Access denied or unknown database | The DB_ values are missing, so the client falls back to the dummy values in its code. |
| An error shows up as an HTML page | Add app.use(errorHandler) after the routers. |
| 400 for ?page=2 | Spread paginationFields inside the query schema. |
| totalPages is null | You passed limit. apiResponse wants it as size. |
| A valid price is rejected | priceSchema wants a string. Check what the spec sends. |
| A new field is missing | Run npx prisma generate after every schema change. |
| Prisma will not connect after sitting idle | npx prisma generate, then restart. |
| An empty object comes back | An await is missing before the Prisma call. |

## Glossary

- **.env**: A text file of name=value settings that change per machine, such as the database URL. Keep it out of the code and out of git.
- **422**: The status for JSON that is well formed but breaks the rules of the input.
- **adapter**: The small package that lets Prisma Client talk to one kind of database. MySQL uses @prisma/adapter-mariadb.
- **async**: Start a slow job, keep working, and get called back when it finishes, instead of waiting.
- **Authentication**: Proving who you are, for example with a login. It answers "who are you?"
- **authorization**: Deciding what an identified user may do. It comes after authentication and answers "what are you allowed to do?"
- **await**: Pause this async function until a Promise finishes. Only allowed inside an async function.
- **BigInt**: A whole number too big for a normal JavaScript number. JSON has no BigInt, so res.json fails on it.
- **body**: The data a request carries after the headers. For an API it is usually JSON.
- **camelCase**: Words joined with capitals, like userName. The convention for JavaScript variables.
- **client**: The side that asks. Usually a browser, but it can be any program or device.
- **DATABASE_URL**: The .env value Prisma reads to connect, like mysql://user:password@localhost:3306/database.
- **db pull**: Read an existing database and write its tables as models into the schema. The opposite direction of migrate.
- **error handling**: Catching errors so the program survives and the client gets a useful answer.
- **exception**: An event that breaks the normal flow of a program. It is thrown as an object holding the details.
- **Express**: A small web framework for Node.js. It adds routing and middleware on top of the built-in http module.
- **Input validation**: Checking that the data sent to the API is complete, well formed and in range before the app uses it.
- **JSON**: JavaScript Object Notation: a plain text format for data that both humans and programs can read.
- **limit**: How many records one page holds. The client sends it as limit, and the server caps it.
- **modules**: A file of code you load into another file with import.
- **npm**: Node Package Manager: installs libraries such as express into node_modules.
- **orderBy**: Sorts the result. Pass an array of fields to sort by the first and break ties with the next.
- **pagination**: Returning a big list one page at a time, so responses stay small and fast.
- **port**: A number that says which program on the machine should get the message. Web servers use 80 by default.
- **Prisma**: An ORM for Node.js. You describe the tables in a schema, and it generates the code that queries them.
- **Prisma client**: The query code Prisma generates from your schema. You call it as prisma.brands.findMany().
- **query**: The part of the URL after ?, like page=2&size=10. Used to filter or page a list.
- **request**: What the client sends: method, URL, headers and sometimes a body.
- **response**: What the server sends back: status code, headers and a body.
- **router**: Matching an HTTP method and a URL path to the function that handles it.
- **routes**: Matching an HTTP method and a URL path to the function that handles it.
- **services**: The layer that holds the business rules. It calls repositories and knows nothing about HTTP.
- **status codes**: The number that tells the client how it went: 200 OK, 201 Created, 404 Not Found, 500 Server Error.
- **Throw**: Raise an error. Only Error objects can be thrown.
- **validation**: Checking that the data sent to the API is complete, well formed and in range before the app uses it.
- **z.strictObject**: An object schema that rejects keys it does not know. z.object quietly drops them instead.
- **Zod**: A JavaScript library where you write a schema once and parse data against it. It also infers the TypeScript type.
