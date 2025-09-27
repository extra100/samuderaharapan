import cors from 'cors'
import dotenv from 'dotenv'
import express, { Request, Response } from 'express'
import mongoose from 'mongoose'
import path from 'path'
import AmbilDetailBarangDariKledoRouter from './src/routers/AmbilDetailBarangDariKledoRouter'

import akunBankRouter from './src/routers/akunBankRouter'
import { barangRouter } from './src/routers/barangRouter'
import barangTerjualRouter from './src/routers/barangTerjualRouter'
// import barangRouter from './routers/barangRouter'

import { contactRouter } from './src/routers/contactRouter'

import { keyRouter } from './src/routers/keyRouter'
import { orderRouter } from './src/routers/orderRouter'
import outletRouter from './src/routers/outletRouter'
import perhitunganRouter from './src/routers/perthitunganRouter'
import warehouseTransferRouter from './src/routers/pindahRouter'
import ppRouter from './src/routers/PpRouter'
import productRouter from './src/routers/productRouter'
import returnRouter from './src/routers/returnRouter'
import soldBarangRouter from './src/routers/soldBarangRouter'
import tagRouter from './src/routers/tagRouter'
import transactionRouter from './src/routers/transactionRouter'
import transaksiPolosanRouter from './src/routers/transaksiPolosanRouter'
import { userRouter } from './src/routers/userRouter'
import warehouseRouter from './src/routers/warehousesRouter'
import AmbilDetailBarangDariGoretRouter from './src/routers/AmbilDetailBarangDariGoretRouter'
import barangTetukRouter from './src/routers/barangTetukRouter'
import pelangganRouter from './src/routers/pelangganRouter'
import { controlRouter } from './src/routers/controlRouter'
import wakandaBarangRouter from './src/routers/wakandaBarangRouter'
import supplierRouter from './src/routers/SupplierRouter'
import bankAccountRouter from './src/models/bankAccountRouter'
import pembellianRouter from './src/routers/pembelianRouter'
import returPembelianRouter from './src/routers/returPembelianRouter'
import pembiayaanRouter from './src/routers/pembiayaanRouter'
import akunBanLengkapkRouter from './src/routers/AkunBanLengkapkRouter'
import pesoRouter from './src/routers/pesoRouter'
import danaPenjualanRouter from './src/routers/DanaPenjualanRouter'
import warehouseTtransferRouterSupplier from './src/routers/warehouseTtransferRouterSupplierRouter'
import TypeKontakRouter from './src/routers/typeKontakRouter'
import cron from 'node-cron'
import { syncPendingInvoices } from './src/worker/syncInvoices'
dotenv.config()
const MONGODB_URI = process.env.MONGODB_URI || ''

mongoose.set('strictQuery', true)
mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB:', MONGODB_URI)

    // 🔹 Cron job setiap 10 detik setelah DB siap
    cron.schedule('*/10 * * * * *', async () => {
      try {
        await syncPendingInvoices()
      } catch (err) {
        console.error('❌ Error di cron syncPendingInvoices:', err)
      }
    })
  })
  .catch((err) => console.error('❌ Error connecting to MongoDB:', err))

const app = express()

app.use(express.json({ limit: '200mb' }))
app.use(express.urlencoded({ extended: true, limit: '200mb' }))

app.use('/api/products', productRouter)
app.use('/api/warehouses', warehouseRouter)
app.use('/api/tags', tagRouter)
app.use('/api/barangs', barangTetukRouter)
app.use('/api/akunbanks', akunBankRouter)
app.use('/api/contacts', contactRouter)
app.use('/api/pelanggans', contactRouter)
app.use('/api/pelanggans', pelangganRouter)
app.use('/api/barangs', barangRouter)
app.use('/api/transactions', transactionRouter)
app.use('/api/pps', ppRouter)

app.use('/api/returns', returnRouter)
app.use('/api/pindah', warehouseTransferRouter)

app.use('/api/transaksipolosans', transaksiPolosanRouter)

app.use('/api/sold-barang', soldBarangRouter)

app.use('/api/users', userRouter)
app.use('/api/outlets', outletRouter)
app.use('/api/orders', orderRouter)
app.use('/api/controls', controlRouter)

app.use('/api/keys', keyRouter)
// app.use('/api/pindah', warehouseTransferRouter)
app.use('/api/barters', barangTerjualRouter)
app.use('/api/perhitungans', perhitunganRouter)
app.use('/api/ambidetailbarangdarikledos', AmbilDetailBarangDariKledoRouter)
app.use('/api/ambidetailbarangdarigorets', AmbilDetailBarangDariGoretRouter)

//wakanda
app.use('/api/wakandabarangs', wakandaBarangRouter)
app.use('/api/suppliers', supplierRouter)
app.use('/api/bankaccountsuggestion', bankAccountRouter)
app.use('/api/pembelians', pembellianRouter)
app.use('/api/returnpembelians', returPembelianRouter)
app.use('/api/pembiayaans', pembiayaanRouter)
app.use('/api/biayas', akunBanLengkapkRouter)
app.use('/api/pesos', pesoRouter)
app.use('/api/danapenjualans', danaPenjualanRouter)
app.use('/api/pindahsuppliers', warehouseTtransferRouterSupplier)
app.use('/api/typekontaks', TypeKontakRouter)

console.log(path.join(__dirname, 'frontend/dist'))

// app.use(express.static(path.join(__dirname, '../../frontend/dist')))
// app.get('*', (req: Request, res: Response) =>
//   res.sendFile(path.join(__dirname, '../../frontend/index.html'))
// )

app.use(express.static(path.join(__dirname, '../../frontend/dist')))

app.get('*', (req: Request, res: Response) =>
  res.sendFile(path.join(__dirname, '../../frontend/dist/index.html'))
)

const PORT: number = parseInt((process.env.PORT || '4002') as string, 10)

app.listen(PORT, () => {
  console.log(`server started at http://localhost:${PORT}`)
})
console.log('Hello, TypeScript!')
console.log('MONGODB_URI:', MONGODB_URI)
console.log('PORT:', PORT)
