// ADDED:
//   - imports for brandRouter, productRouter, AppError and errorHandler
//   - app.use('/api/brands') and app.use('/api/products')
//   - a catch-all that answers a JSON 404 for unknown routes
//   - app.use(errorHandler), mounted last
// CHANGED: nothing
// REMOVED: the placeholder comment // appForId.use("/api/???",yourRoute)
import express from 'express'
import brandRouter from './routes/brand-route.js'
import productRouter from './routes/product-route.js'
import {AppError, errorHandler} from './middlewares/error-handler.js'
const STUDENT_ID = 'YOUR_STUDENT_ID'

const app = express()
app.use(express.json())

app.set("json replacer", (key, value) =>
    typeof value === "bigint" ? value.toString() : value
);
app.use((req, res, next) => {
    res.on("close", () => {
        console.log('REQUEST METHOD:', req.method)
        console.log('REQUEST PATH:', req.path)
    });
    next()
})

// ใช้ path ตามที่ spec กำหนด
app.use('/api/brands', brandRouter)
app.use('/api/products', productRouter)

app.use((req, res, next) => next(new AppError(404, `No route ${req.method} ${req.originalUrl}`)))
// errorHandler ต้องอยู่หลังสุด
app.use(errorHandler)

app.listen(3000, () => {
    console.log(`Final Exam API for ${STUDENT_ID} listening on port 3000`)
    console.log('Server is already in use. ...');
    console.log('----------------------------------------------');
})
