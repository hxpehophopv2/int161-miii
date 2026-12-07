# Module III Lab Exam

## The Exam at a Glance

### ปรนัย

- 55 ข้อ เลือกคำตอบเดียว
- 1 ชั่วโมง close book ต้องวางแผนให้ดี
- Prisma: pagination, data filtering และ relation
- authentication และ authorization
- input validation

### ภาคปฏิบัติ

- Prisma: pagination, data filtering และ relation
- input validation และ exception handler
- หัวข้อที่ประกาศไม่มี authentication และ authorization
- 2 ชั่วโมง และดาวน์โหลดได้ใน 15 นาทีแรก ทั้งสองข้อมาจากคลาส 15 ประกาศไม่ได้พูดซ้ำ

> หน้านี้ยึดตามประกาศสอบ คำตอบ และ starter project ของอาจารย์ หน้า Module II ในแถบข้างเป็นการสอบปฏิบัติครั้งก่อนที่ใช้ template แบบเขียน SQL เอง

## What You Get and What You Do

### สิ่งที่ได้

- starter project แจกในห้องสอบ มี Express, adapter ของ MySQL, Prisma และ Zod ใน package.json
- ฐานข้อมูล int161_exam_db
- spec อยู่ในข้อสอบ
- test ที่ให้คะแนนจริง ประมาณ 55 case และอาจลดลง
- นำ material เข้าได้แบบรอบก่อน เราตีความว่าหมายถึงภาคปฏิบัติ เพราะปรนัยเป็น close book

### สิ่งที่ต้องทำ

- ใช้โครงสร้าง project ตามที่ให้
- จะใช้โค้ดที่ให้มาหรือเขียนใหม่เองก็ได้
- เพิ่มหรือลด module ได้
- เขียน schema, service, route, validation และการจัดการ error ตาม spec

### ที่ห้ามและที่ยังไม่รู้

- ใช้ repo หรือโครง project อื่นไม่ได้
- ใน project ฝัง engine ไว้ตรวจพฤติกรรมการเขียน code
- ยังไม่รู้: ตารางใน int161_exam_db และกติกาเรื่อง network
- มีคำถามให้ถามใน Channel General ของรายวิชาเท่านั้น

## How It Is Graded

- test ในห้องสอบให้คะแนนจริง ไม่มี mock test แยก
- มี case ละเอียดประมาณ 55 case และอาจารย์ยังพิจารณาจำนวนอยู่
- พฤติกรรมที่คาดหวังเขียนอยู่ใน spec ในข้อสอบ
- ในคลาส 15 อาจารย์บอกว่าตัวตรวจดู response body เป็นหลัก และบางข้อความต้องตรงเป๊ะ

| หัวข้อ | ปรนัย | ปฏิบัติ |
| --- | --- | --- |
| Prisma: pagination, filtering, relations | ออก | ออก |
| Input validation | ออก | ออก |
| Exception handler | ไม่อยู่ในประกาศ | ออก |
| Authentication, authorization | ออก | ไม่อยู่ในประกาศ |

## Before Exam Day

- ฝึกกับโครงสร้างของ starter จนทำตามลำดับด้านล่างได้โดยไม่ต้องคิด
- 55 ข้อใน 60 นาที เฉลี่ยข้อละประมาณ 65 วินาที ข้อยากให้ข้ามแล้วกลับมาทำ
- ปรนัยเป็น close book จึงต้องจำแนวคิดให้ได้ รวมถึง z.object เทียบกับ z.strictObject และ 401 เทียบกับ 403
- เตรียม material ที่จะนำเข้า: schema, service และ route ที่เคยเขียนแล้วใช้ได้จริง

คลาส 12, คลาส 13, คลาส 14, คลาส 15

## Step by Step

### 1. อ่าน spec

จด route ทุกตัว, field ใน query, รูปแบบ response, status code และข้อความ spec สำคัญกว่าโค้ดตัวอย่างและหน้านี้

### 2. เปิด starter และติดตั้ง

ใช้โฟลเดอร์ตามที่ให้ และตรวจว่าเปิดโฟลเดอร์ที่มี package.json รัน npm ci ครั้งเดียวภายใน 15 นาทีแรก มันติดตั้งตาม lock file เป๊ะ ห้ามรันหลังหมดช่วงนั้น เพราะมันลบ node_modules ก่อน ถ้าไม่มี lock file ให้รัน npm install โดยไม่ใส่ชื่อ package ถ้าพิมพ์ชื่อ prisma โดยไม่มี @7 จะได้เวอร์ชัน 8

```bash
npm ci
```

### 3. กรอก .env

ตั้ง DATABASE_URL สำหรับ Prisma CLI และค่า DB_ สำหรับ client ทั้งสองต้องชี้ไปที่ int161_exam_db

### 4. ดึงตารางและ generate

db pull เขียน model ให้ ถ้า spec ใช้ชื่อ camelCase ให้เพิ่ม @map แล้ว generate

```bash
npx prisma db pull
npx prisma generate
```

รายละเอียดในคลาส 12

### 5. mount router และ error handler

เพิ่มในไฟล์ app แล้วรัน error handler ต้องอยู่หลัง router ทุกตัว

```bash
node src/app-for-YOUR_ID.js
```

รายละเอียดในคลาส 7

### 6. เขียน schema

สร้างจาก common-schema.js โดย GET แบบ list ตรวจ query, GET และ DELETE ตาม id ตรวจ params, POST ตรวจ body และ PUT ตรวจ params กับ body

รายละเอียดในคลาส 14

### 7. เขียน service

สร้าง where จาก object ว่าง ใส่ include หรือ select สำหรับ relation และเรียงด้วย orderBy

รายละเอียดในคลาส 15

### 8. เพิ่ม pagination

ใช้ skip และ take สำหรับแถว และ count ด้วย where เดียวกันสำหรับจำนวนรวม

รายละเอียดในคลาส 15

### 9. จัดการ error

throw new AppError(404, message) เมื่อไม่พบแถว Express 5 ส่ง error จาก async handler ไปที่ errorHandler ให้เอง P2002 และ P2003 กลายเป็น 409 ส่วน P2025 กลายเป็น 404

### 10. รัน test แล้วแก้

test ชุดนี้ให้คะแนนจริง เทียบ body ทีละ field และคัดลอกข้อความให้ตรงเป๊ะ

- [ ] 1. อ่าน spec ให้ครบ (10 นาที)
- [ ] 2. เปิด starter และ npm ci (5 นาที)
- [ ] 3. กรอก .env สำหรับ int161_exam_db (5 นาที)
- [ ] 4. db pull, @map, generate (15 นาที)
- [ ] 5. mount router และ errorHandler (5 นาที)
- [ ] 6. Zod schema และ validate (15 นาที)
- [ ] 7. service: filtering และ relation (20 นาที)
- [ ] 8. pagination พร้อม count (15 นาที)
- [ ] 9. กรณี error: 400, 404, 409 (15 นาที)
- [ ] 10. รัน test แล้วแก้ (15 นาที)

จำนวนนาทีเป็นการแบ่งเวลาภาคปฏิบัติ 2 ชั่วโมงที่เราแนะนำ อาจารย์ไม่ได้กำหนด

## The Starter Project

ส่วนนี้อธิบาย starter ตัวอย่างที่อาจารย์แชร์ ตัวที่แจกในห้องสอบอาจต่างออกไป จึงควรอ่านก่อนพิมพ์

| ไฟล์ | ให้อะไร |
| --- | --- |
| `src/app-for-YOUR_ID.js` | Express พร้อม express.json, JSON replacer สำหรับ BigInt, log ของ request และ port 3000 บรรทัด router เป็น comment ให้เติมเอง |
| `src/configs/prisma-client.js` | Prisma client พร้อม adapter ของ MariaDB อ่านค่า DB_ |
| `src/middlewares/error-handler.js` | AppError(status, message) และ errorHandler ซึ่งแปลง error ของ Prisma ให้ด้วย |
| `src/middlewares/validate.js` | validate({ body, params, query }) และ requireJson (415) |
| `src/routes/api-response.js` | apiResponse(res, data, pagination, status) สำหรับรูปแบบ response เมื่อสำเร็จ |
| `src/routes/sample-route.js` | โครง route ห้าตัว: list, get, create, update, delete |
| `src/services/example-service.js` | ฟังก์ชัน service ว่างสำหรับห้าตัวเดียวกัน |
| `src/schemas/common-schema.js` | ชิ้นส่วนพร้อมใช้: idSchema, text, priceSchema, dateSchema, paginationFields, nonEmptyPatch |
| `src/schemas/sample-zod-schema.js` | schema ของ product สำหรับ create, update และ filter ไว้ดูเป็นแบบ |
| `prisma/schema.prisma, prisma7.config.ts` | มีแค่ generator และ datasource ยังไม่มี model จนกว่าจะรัน db pull ส่วน Prisma CLI โหลด config นี้ให้เอง |

### กับดักใน starter ตัวอย่าง

- errorHandler ยังไม่ได้ mount ถ้าไม่มี app.use(errorHandler) error จะกลับมาเป็นหน้า HTML
- client อ่าน DB_HOST, DB_USER, DB_PASSWORD และ DB_NAME แต่ .env ตัวอย่างตั้งแค่ DATABASE_URL และชี้ไปฐานข้อมูลอื่น
- productQuerySchema ตัวอย่างเป็น strict และไม่มี paginationFields ?page=2 จึงถูกปฏิเสธว่าเป็น key ที่ไม่รู้จัก
- กติกาหน้าต่างจากคลาส 14: limit มี default เป็น 10 และสูงสุด 50
- apiResponse รับ { page, size, totalItems } ส่ง limit เป็น size และหา totalItems ด้วย count({ where }) ซึ่งในบันทึกการสอนไม่ได้พูดถึง count
- hasNextPage เขียนเป็น page >= totalPages หน้า 1 จาก 3 จึงได้ false ซึ่งดูกลับด้าน ให้ทำตาม spec
- priceSchema รับเฉพาะ string ตัวเลข JSON อย่าง 100 จะไม่ผ่าน
- validate ตอบ 400 พร้อม success, code และ errors[] ไม่ใช่รูปแบบ 422 จากสไลด์

### บรรทัดที่ต้องเขียนเอง

ชื่อ model และ field ขึ้นกับผลของ db pull ส่วน route แบบแบ่งหน้าเป็นตัวอย่างของเรา ยังไม่ได้รันกับฐานข้อมูลจริง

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

| อาการ | วิธีแก้ |
| --- | --- |
| access denied หรือไม่รู้จักฐานข้อมูล | ขาดค่า DB_ client จึงใช้ค่าสมมติที่เขียนไว้ในโค้ด |
| error ออกมาเป็นหน้า HTML | เพิ่ม app.use(errorHandler) หลัง router |
| ?page=2 ได้ 400 | ใส่ ...paginationFields ใน query schema |
| totalPages เป็น null | ส่งชื่อ limit ไป แต่ apiResponse ต้องการชื่อ size |
| ราคาที่ถูกต้องไม่ผ่าน | priceSchema ต้องการ string ตรวจว่า spec ส่งอะไร |
| field ใหม่หายไป | รัน npx prisma generate หลังแก้ schema ทุกครั้ง |
| เปิดทิ้งไว้แล้ว Prisma เชื่อมต่อไม่ได้ | npx prisma generate แล้วรันใหม่ |
| ได้ object ว่างกลับมา | ลืม await หน้าการเรียก Prisma |

## อภิธานศัพท์

- **.env**: ไฟล์ข้อความของค่า name=value ที่เปลี่ยนตามเครื่อง เช่น URL ของ database ไม่ใส่ใน code และไม่ใส่ใน git
- **422**: status สำหรับ JSON ที่ถูกรูปแบบแต่ผิดกฎของ input
- **adapter**: package เล็กที่ให้ Prisma Client คุยกับ database ชนิดหนึ่ง MySQL ใช้ @prisma/adapter-mariadb
- **async**: เริ่มงานที่ช้า แล้วทำงานอื่นต่อ และถูกเรียกกลับเมื่อเสร็จ แทนที่จะรอ
- **authentication**: การพิสูจน์ตัวตน เช่น ด้วยการ login ตอบคำถามว่า "คุณคือใคร"
- **authorization**: การตัดสินว่าผู้ใช้ที่ระบุตัวตนแล้วทำอะไรได้บ้าง มาหลัง authentication และตอบว่า "คุณทำอะไรได้บ้าง"
- **await**: หยุด async function นี้จนกว่า Promise จะเสร็จ ใช้ได้เฉพาะใน async function
- **BigInt**: จำนวนเต็มที่ใหญ่เกินกว่าตัวเลขปกติของ JavaScript JSON ไม่มี BigInt res.json จึงพังเมื่อเจอ
- **body**: ข้อมูลที่ request พกมาหลัง header สำหรับ API มักเป็น JSON
- **camelCase**: คำต่อกันโดยใช้ตัวใหญ่ เช่น userName เป็นธรรมเนียมของตัวแปร JavaScript
- **client**: ฝั่งที่ร้องขอ มักเป็น browser แต่เป็นโปรแกรมหรืออุปกรณ์อะไรก็ได้
- **DATABASE_URL**: ค่าใน .env ที่ Prisma อ่านเพื่อเชื่อมต่อ เช่น mysql://user:password@localhost:3306/database
- **db pull**: อ่าน database ที่มีอยู่แล้วเขียนตารางเป็น model ลงใน schema ทิศตรงข้ามกับ migrate
- **exception**: เหตุการณ์ที่ขัดขวางลำดับการทำงานปกติของโปรแกรม ถูกโยนออกมาเป็น object ที่เก็บรายละเอียด
- **Express**: web framework ขนาดเล็กของ Node.js เพิ่ม routing และ middleware บน http module ที่มีมาให้
- **input validation**: การตรวจว่าข้อมูลที่ส่งมาที่ API ครบ ถูกรูปแบบ และอยู่ในช่วงก่อนที่แอปจะใช้
- **JSON**: JavaScript Object Notation: รูปแบบข้อมูลที่เป็นข้อความ คนและโปรแกรมอ่านได้
- **limit**: จำนวนรายการต่อหนึ่งหน้า client ส่งมาเป็น limit และ server กำหนดเพดาน
- **module**: ไฟล์ code ที่โหลดเข้าไฟล์อื่นด้วย import
- **npm**: Node Package Manager: ติดตั้ง library เช่น express ลงใน node_modules
- **orderBy**: เรียงผลลัพธ์ ส่ง array ของ field เพื่อเรียงตัวแรกก่อน แล้วใช้ตัวถัดไปตัดสินเมื่อเท่ากัน
- **pagination**: ส่งรายการขนาดใหญ่ทีละหน้า เพื่อให้ response เล็กและเร็ว
- **port**: เลขที่บอกว่าโปรแกรมไหนบนเครื่องควรได้รับข้อความ web server ใช้ 80 เป็นค่าเริ่มต้น
- **Prisma**: ORM สำหรับ Node.js เราอธิบายตารางใน schema แล้วมันสร้างโค้ดที่ query ตารางนั้นให้
- **Prisma client**: โค้ด query ที่ Prisma สร้างจาก schema เรียกใช้เช่น prisma.brands.findMany()
- **query**: ส่วนของ URL หลัง ? เช่น page=2&size=10 ใช้กรองหรือแบ่งหน้ารายการ
- **request**: สิ่งที่ client ส่งมา: method, URL, header และบางครั้งมี body
- **response**: สิ่งที่ server ส่งกลับ: status code, header และ body
- **route**: การจับคู่ HTTP method และ URL path กับฟังก์ชันที่จัดการ
- **router**: การจับคู่ HTTP method และ URL path กับฟังก์ชันที่จัดการ
- **service**: layer ที่เก็บ business rule เรียก repository และไม่รู้เรื่อง HTTP
- **status code**: ตัวเลขที่บอก client ว่าผลเป็นอย่างไร เช่น 200 OK, 201 Created, 404 Not Found, 500 Server Error
- **throw**: โยน error ออกมา โยนได้เฉพาะ object ของ Error
- **validation**: การตรวจว่าข้อมูลที่ส่งมาที่ API ครบ ถูกรูปแบบ และอยู่ในช่วงก่อนที่แอปจะใช้
- **z.strictObject**: object schema ที่ปฏิเสธ key ที่ไม่รู้จัก ส่วน z.object จะตัดทิ้งเงียบๆ
- **Zod**: library ของ JavaScript ที่เขียน schema ครั้งเดียวแล้ว parse ข้อมูลตามมัน และ infer type ของ TypeScript ให้ด้วย
