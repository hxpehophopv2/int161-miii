# ตรวจ zod-built-in-validation.md

ตรวจกับ Zod 4.6.7 ซึ่งเป็นเวอร์ชันใน lock file ของ starter โดยรันโค้ดจริง และดู `@deprecated` ใน type definition ของ library ไฟล์ของคุณไม่ได้ถูกแก้

## ผิด: เรียกแล้วพัง

| บรรทัด | ในคู่มือ         | ผลจริง                                 | ใช้แทน                               |
| ------ | ---------------- | -------------------------------------- | ------------------------------------ |
| 68     | `.ip()`          | `z.string(...).ip is not a function`   | `z.ipv4()`, `z.ipv6()`               |
| 69     | `.cidr()`        | `z.string(...).cidr is not a function` | `z.cidrv4()`, `z.cidrv6()`           |
| 141    | `.deepPartial()` | ไม่มี method นี้แล้ว                   | ทำ `.partial()` ที่ object ชั้นในเอง |

## ผิดสำหรับโปรเจกต์นี้

| บรรทัด | ในคู่มือ                                | ปัญหา                                                                         | ใช้แทน                                     |
| ------ | --------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------ |
| 125    | `import { Role } from '@prisma/client'` | starter generate client ไว้ที่ `src/generated/prisma` ไม่ใช่ `@prisma/client` | import จาก `../generated/prisma/client.ts` |
| 160    | `.nonempty()` ได้ type `[T, ...T[]]`    | Zod 4 ได้ type เป็น `T[]` เหมือน `.min(1)`                                    | ตัดส่วนเรื่อง type ออก                     |

## ยังใช้ได้ แต่ deprecated หรือไม่จำเป็นแล้ว

| บรรทัด        | ในคู่มือ                                           | ใช้แทน                                                                 |
| ------------- | -------------------------------------------------- | ---------------------------------------------------------------------- |
| 61, 62        | `.email()`, `.url()`                               | `z.email()`, `z.url()`                                                 |
| 63, 65 ถึง 67 | `.uuid()`, `.cuid2()`, `.ulid()`, `.nanoid()`      | `z.uuid()` และชื่อเดียวกันแบบ top level                                |
| 70 ถึง 73     | `.datetime()`, `.date()`, `.time()`, `.duration()` | `z.iso.datetime()`, `z.iso.date()`, `z.iso.time()`, `z.iso.duration()` |
| 74 ถึง 77     | `.base64()`, `.base64url()`, `.jwt()`, `.emoji()`  | `z.base64()`, `z.base64url()`, `z.jwt()`, `z.emoji()`                  |
| 102           | `.step(n)`                                         | `.multipleOf(n)`                                                       |
| 103           | `.finite()`                                        | ไม่ต้องใช้ `z.number()` ไม่รับ `Infinity` อยู่แล้ว                     |
| 104           | `.safe()`                                          | `.int()` รับเฉพาะช่วง safe integer อยู่แล้ว                            |
| 125           | `z.nativeEnum()`                                   | `z.enum()`                                                             |
| 136           | `.strict()`                                        | library แนะนำ `z.strictObject()` (starter ใช้แบบนี้)                   |
| 137           | `.passthrough()`                                   | `z.looseObject()` หรือ `.loose()`                                      |
| 146           | `.merge()`                                         | `A.extend(B.shape)`                                                    |

## ถูก แต่มีกับดักที่ควรเขียนเพิ่ม

| บรรทัด | เรื่อง               | ผลที่รันได้                                                                                                      |
| ------ | -------------------- | ---------------------------------------------------------------------------------------------------------------- |
| 35     | `z.coerce.string()`  | `undefined` กลายเป็นข้อความ `"undefined"` และผ่าน                                                                |
| 36     | `z.coerce.number()`  | `""` และ `null` กลายเป็น `0`                                                                                     |
| 37     | `z.coerce.boolean()` | `"false"` ได้ `true` (คู่มือเตือนไว้ถูกแล้ว) starter ใช้ `booleanQuery` แทน                                      |
| 49     | `.min(1)` กันค่าว่าง | `.min(1).trim()` ยังรับช่องว่างล้วน ต้องเขียน `.trim().min(1)`                                                   |
| 70     | `datetime`           | ค่าเริ่มต้นรับ `Z` แต่ไม่รับ offset เช่น `+07:00`                                                                |
| 139    | `.partial()`         | ใช้กับ object ที่มี `.refine()` แล้วจะ throw ให้ `.partial()` ก่อนค่อย `.refine()`                               |
| 143    | `.pick()`            | เงื่อนไขเดียวกับ `.partial()`                                                                                    |
| 206    | async `.refine()`    | ต้องใช้ `parseAsync` หรือ `safeParseAsync` ถ้าใช้ `parse` จะ throw (`validate` ของ starter ใช้ `safeParseAsync`) |

## สิ่งที่คู่มือยังไม่มีและใช้ใน starter

- `z.strictObject({...})` ปฏิเสธ key ที่ไม่รู้จัก ต่างจาก `z.object` ที่ตัดทิ้งเงียบ ๆ อาจารย์บอกว่าความต่างนี้อาจออกสอบ
- `z.iso.date()` ใช้ใน `dateSchema`
- helper ใน `common-schema.js`: `idSchema`, `text(max, min)`, `priceSchema`, `paginationFields`, `booleanQuery`, `nonEmptyPatch`

## ที่ตรวจด้วยโค้ดไม่ได้

- บรรทัด 180: "`discriminatedUnion` เร็วกว่า `z.union` มาก" ไม่ได้วัดความเร็ว
- คำอธิบายฝั่ง TypeScript type อื่น ๆ เช่น `.brand<>()` เพราะโปรเจกต์เป็น JavaScript

ส่วนที่ไม่ได้ระบุในไฟล์นี้: method ที่คู่มือเอ่ยถึงมีอยู่จริงใน 4.6.7
