# ทบทวนปรนัย: คลาส 12 ถึง 15

ข้อสอบจริง 55 ข้อ เลือกคำตอบเดียว 1 ชั่วโมง close book หัวข้อที่ประกาศคือ Prisma (pagination, filtering, relation), authentication กับ authorization และ input validation คำถามฝึกในไฟล์นี้เขียนขึ้นเองจากเนื้อหาในคลาส ไม่ใช่ข้อสอบจริง

## สรุป

### Prisma (คลาส 12, 15)

- ORM แปลงระหว่าง object ในโค้ดกับ row ในตาราง Prisma เข้ามาแทนชั้น repository
- สามส่วน: Client (โค้ด query ที่ generate มา), Studio (หน้าเว็บดูและแก้ข้อมูล), Migrate (เปลี่ยนฐานข้อมูลจาก schema อาจทำข้อมูลหาย)
- `db pull` ไปทางตรงข้าม: ฐานข้อมูลเป็น schema
- แก้ schema แล้วต้อง `npx prisma generate`
- `@map` ผูกชื่อ field แบบ camelCase กับ column แบบ snake_case
- `findUnique` ไม่พบได้ `null` ส่วน `update` และ `delete` ไม่พบจะ throw
- `BIGINT` ได้ `BigInt` ซึ่ง `JSON` แปลงไม่ได้ ต้องใส่ replacer
- หลาย field ใน `where` คือ AND, `OR` รับ array
- `skip = (page - 1) * limit`, `take = limit`
- `include` กับ `select` อยู่ระดับเดียวกันไม่ได้
- `orderBy` แบบ array: key ถัดไปใช้ตอน key แรกเท่ากัน

### Authentication และ authorization (คลาส 13)

- Authentication ถามว่าคุณเป็นใคร, authorization ถามว่าทำอะไรได้ และมาทีหลังเสมอ
- JWT มี header, payload, signature คั่นด้วยจุด (RFC 7519)
- signing กันการแก้ข้อมูล ไม่ได้ซ่อนข้อมูล payload เป็นแค่ base64url ใครก็อ่านได้
- RS256: auth server เซ็นด้วย private key ฝั่ง API ตรวจด้วย public key จาก JWKS โดยเลือก key ตาม `kid`
- HS256: ใช้ secret เดียวกันทั้งสองฝั่ง
- claim มาตรฐาน: `iss` ผู้ออก, `sub` ผู้ใช้, `aud` แอปที่ใช้ได้, `exp` หมดอายุ, `nbf` เริ่มใช้ได้, `iat` ออกเมื่อ, `jti` id ของ token
- access token ส่งทุก request ใน `Authorization: Bearer <token>` ส่วน refresh token ใช้ขอ access token ใหม่
- revoke แล้ว access token ที่ออกไปแล้วยังใช้ได้จนถึง `exp`
- 401 ยืนยันตัวตนไม่ผ่าน, 403 ตัวตนผ่านแต่ไม่มีสิทธิ์
- RBAC ใช้ role, PBAC ใช้ permission รายตัว, ABAC ใช้ policy จาก attribute
- `authenticate` ต้องมาก่อน `authorize`, มี role ตรงกันอย่างน้อยหนึ่งก็ผ่าน

### Input validation (คลาส 14)

- ตรวจ body, query, params (header ก็ตรวจได้)
- ฝั่ง front end ตรวจเพื่อ feedback เร็ว ฝั่ง back end ตรวจเพื่อความปลอดภัย
- type ของ TypeScript หายตอน runtime จึงต้อง validate
- business rule อยู่ใน service ไม่ใช่ validation
- `parse` throw เมื่อไม่ผ่าน, `safeParse` คืน `{ success, data }` หรือ `{ success, error }`
- `z.object` ตัด key แปลกปลอมทิ้ง, `z.strictObject` ปฏิเสธ
- `optional` รับ `undefined`, `nullable` รับ `null`, `nullish` รับทั้งคู่
- query และ params เป็น string เสมอ ต้องแปลงด้วย `z.coerce` หรือ transform
- `refine` ใช้เขียนกฎที่ validator สำเร็จรูปทำไม่ได้
- ค่าที่ตรวจแล้วเก็บใน `res.locals.input` ไม่เขียนทับ `req.body`
- validation ช่วยกัน SQL injection อีกชั้น แต่ตัวหลักคือ parameterized query ซึ่ง Prisma ใช้อยู่แล้ว

## คำถามฝึก

**1.** Prisma เข้ามาแทนชั้นไหนใน layered architecture
ก. router ข. controller ค. service ง. repository

**2.** เครื่องมือใดอ่านฐานข้อมูลที่มีอยู่มาเขียนเป็น model
ก. `prisma generate` ข. `prisma db pull` ค. `prisma migrate` ง. `prisma studio`

**3.** เพิ่ม field ใน schema แล้ว query ไม่เห็น field ใหม่ ควรทำอะไร
ก. `prisma generate` ข. `prisma studio` ค. ลบ `.env` ง. เปลี่ยน port

**4.** `findUnique` หา id ที่ไม่มี จะได้อะไร
ก. throw `P2025` ข. `[]` ค. `null` ง. `undefined` พร้อม 404

**5.** `GET /brands` ตอบ 500 ว่า serialize BigInt ไม่ได้ เพราะอะไร
ก. JSON ไม่มีชนิด BigInt ข. column เป็น `VARCHAR` ค. ลืม `await` ง. ไม่ได้ใช้ `include`

**6.** `@map("country_of_origin")` ทำอะไร
ก. เปลี่ยนชื่อ column ในฐานข้อมูล ข. สร้าง index ค. ผูกชื่อ field ในโค้ดกับ column ง. สร้าง relation

**7.** หน้า 4 โดย `limit` เป็น 15 ค่า `skip` คือเท่าไร
ก. 15 ข. 45 ค. 60 ง. 4

**8.** ข้อใดเขียนไม่ได้
ก. `include` แล้วมี `select` ข้างใน ข. `select` อย่างเดียว ค. `include` กับ `select` ระดับเดียวกัน ง. `where` กับ `orderBy`

**9.** `where: { color: 'Black', price: { lt: 100 } }` หมายถึง
ก. สีดำ และราคาต่ำกว่า 100 ข. สีดำ หรือราคาต่ำกว่า 100 ค. ราคาต่ำกว่า 100 เท่านั้น ง. error

**10.** `orderBy: [{ price: 'desc' }, { name: 'asc' }]`
ก. เรียงชื่อก่อน ข. เรียงราคาจากมากไปน้อย ราคาเท่ากันจึงเรียงชื่อ ค. สุ่ม ง. ใช้แค่ key สุดท้าย

**11.** หา brand ชื่อ Apple หรือ Nokia
ก. `name: { in: ['Apple', 'Nokia'] }` ข. `name: ['Apple', 'Nokia']` ค. `name: { contains: ['Apple', 'Nokia'] }` ง. `name: { equals: 'Apple, Nokia' }`

**12.** ขอหน้าที่เกินหน้าสุดท้าย ผลของ `findMany` คือ
ก. error ข. หน้าสุดท้าย ค. array ว่าง ง. `null`

**13.** ส่วนใดของ JWT ใช้ตรวจว่าข้อมูลถูกแก้หรือไม่
ก. header ข. payload ค. signature ง. `jti`

**14.** ข้อใดถูกเกี่ยวกับ payload ของ JWT ที่เซ็นแล้ว
ก. เข้ารหัส อ่านไม่ได้ ข. ใครมี token ก็อ่านได้ ค. อ่านได้เฉพาะ auth server ง. เก็บ password ได้อย่างปลอดภัย

**15.** กับ RS256 ฝั่ง API ใช้อะไรตรวจ token
ก. private key ข. refresh token ค. password ของผู้ใช้ ง. public key

**16.** claim ใดบอกว่า token ออกให้แอปไหน
ก. `iss` ข. `sub` ค. `aud` ง. `nbf`

**17.** access token หมดอายุ client ควรทำอะไร
ก. ใช้ refresh token ขอตัวใหม่ ข. ส่ง password ไปที่ API ค. แก้ค่า `exp` ง. ส่ง refresh token แทนที่ API

**18.** token ถูกต้องแต่ role ไม่ได้รับอนุญาต
ก. 400 ข. 401 ค. 403 ง. 404

**19.** วาง `authorize` ก่อน `authenticate` จะเกิดอะไร
ก. ผ่านทุก request ข. `req.user` ว่าง ทุก request ไม่ผ่าน ค. ช้าลงเฉย ๆ ง. ได้ 403 ทุกครั้ง

**20.** ผู้ใช้ revoke token ที่ auth server แล้ว access token ที่ออกไปก่อนหน้า
ก. ใช้ได้จนถึง `exp` ข. ใช้ไม่ได้ทันที ค. ใช้ได้ตลอดไป ง. กลายเป็น refresh token

**21.** ระบบที่ให้สิทธิ์ผ่าน role เช่น admin, user คือ
ก. ABAC ข. PBAC ค. RBAC ง. JWKS

**22.** ใน `authenticate` ตรวจ `payload.typ === 'Bearer'` เพื่ออะไร
ก. กันใช้ refresh token เป็น access token ข. กัน SQL injection ค. ตรวจ role ง. ตรวจรูปแบบ JSON

**23.** ทำไม schema ของ Prisma จึงไม่พอสำหรับ validate input
ก. Prisma ไม่มี type ข. ช้า ค. Prisma ไม่รองรับ MySQL ง. type หายตอน runtime และ input จาก client เชื่อไม่ได้

**24.** body คือ `{"name":"A","isAdmin":true}` schema เป็น `z.object({ name: z.string() })`
ก. ไม่ผ่าน ข. ผ่าน และ `isAdmin` ถูกตัดทิ้ง ค. ผ่าน และเก็บ `isAdmin` ง. 500

**25.** body เดียวกัน แต่ใช้ `z.strictObject`
ก. ผ่าน ข. ตัด `isAdmin` ค. validation ไม่ผ่าน ง. เปลี่ยน `isAdmin` เป็น `false`

**26.** ข้อใดไม่ throw เมื่อข้อมูลไม่ผ่าน
ก. `parse` ข. `parseAsync` ค. `safeParse` ง. ไม่มี

**27.** `z.string().optional()` รับอะไรได้นอกจาก string
ก. `null` ข. `undefined` ค. ตัวเลข ง. ทั้ง `null` และ `undefined`

**28.** `req.query.limit` มีชนิดอะไรก่อน validate
ก. string ข. number ค. BigInt ง. boolean

**29.** ต้องการกฎว่า `end` ต้องอยู่หลัง `start`
ก. `.min()` ข. `.trim()` ค. `.refine()` ง. `.default()`

**30.** การป้องกันหลักจาก SQL injection คือ
ก. input validation ข. `z.strictObject` ค. JWT ง. parameterized query

## เฉลย

| ข้อ | ตอบ | คลาส | ข้อ | ตอบ | คลาส |
| --- | --- | ---- | --- | --- | ---- |
| 1   | ง   | 12   | 16  | ค   | 13   |
| 2   | ข   | 12   | 17  | ก   | 13   |
| 3   | ก   | 12   | 18  | ค   | 13   |
| 4   | ค   | 12   | 19  | ข   | 13   |
| 5   | ก   | 12   | 20  | ก   | 13   |
| 6   | ค   | 12   | 21  | ค   | 13   |
| 7   | ข   | 15   | 22  | ก   | 13   |
| 8   | ค   | 15   | 23  | ง   | 14   |
| 9   | ก   | 15   | 24  | ข   | 14   |
| 10  | ข   | 15   | 25  | ค   | 14   |
| 11  | ก   | 15   | 26  | ค   | 14   |
| 12  | ค   | 15   | 27  | ข   | 14   |
| 13  | ค   | 13   | 28  | ก   | 14   |
| 14  | ข   | 13   | 29  | ค   | 14   |
| 15  | ง   | 13   | 30  | ง   | 14   |

ข้อ 4, 14 (เรื่อง base64url) และ 30 มาจากพฤติกรรมมาตรฐานของ Prisma, JWT และฐานข้อมูล ค้นคำตรง ๆ ในสไลด์และบันทึกการสอนไม่เจอ
