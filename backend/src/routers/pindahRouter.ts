import asyncHandler from 'express-async-handler'
import { WarehouseTransferModel } from '../models/pindahModel'
import express, { Request, Response } from 'express'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'
import { WarehousesGetDb } from '../models/warehousesDb'
export const warehouseTransferRouter = express.Router()
// extend plugin dayjs
dayjs.extend(utc)
dayjs.extend(timezone)

warehouseTransferRouter.get(
  '/next-ref-number/:outlet_id',
  asyncHandler(async (req: any, res: any) => {
    const outlet_id = parseInt(req.params.outlet_id, 10)

    if (!outlet_id) {
      return res.status(400).json({ message: 'outlet_id is required' })
    }

    const gudang = await WarehousesGetDb.findOne({ id: outlet_id }).lean()
    if (!gudang) {
      return res
        .status(404)
        .json({ message: 'Gudang not found for this outlet_id' })
    }

    const singkatan = gudang.singkatan

    const lastTransaction = await WarehouseTransferModel.findOne({
      id_outlet: outlet_id.toString(),
      ref_number: { $regex: `^IPO-${singkatan}-\\d+$` },
    })
      .sort({ _id: -1 })
      .lean()

    let nextRefNumber = `IPO-${singkatan}-1`

    if (lastTransaction?.ref_number) {
      const parts = lastTransaction.ref_number.split('-')
      const lastIncrement = parseInt(parts[2], 10) || 0
      const newIncrement = lastIncrement + 1
      nextRefNumber = `IPO-${singkatan}-${newIncrement}`
    }

    res.json({ ref_number: nextRefNumber })
  })
)

warehouseTransferRouter.get(
  '/',
  asyncHandler(async (req: Request, res: Response) => {
    const { date_from, date_to, warehouse_id } = req.query

    const conditions: any = {}

    if (date_from && date_to) {
      conditions.trans_date = date_from
      console.log('Date conditionsssss:', conditions.trans_date)
    }

    if (warehouse_id) {
      conditions.warehouse_id = Number(warehouse_id)
      console.log('Warehouse conditioneee:', conditions.warehouse_id)
    }

    const transactions = await WarehouseTransferModel.find(conditions)

    res.json(transactions)
  })
)

warehouseTransferRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    try {
      const transferData = req.body
      transferData.trans_date = dayjs(transferData.trans_date).format(
        'YYYY-MM-DD'
      )

      const addTransfer = await WarehouseTransferModel.findOneAndUpdate(
        { ref_number: transferData.ref_number },
        transferData,
        { new: true, upsert: true }
      )

      res.status(200).json(addTransfer)
    } catch (error) {
      console.error('Error saat membuat transfer:', error)
      res.status(500).json({ message: 'Terjadi kesalahan pada server' })
    }
  })
)

warehouseTransferRouter.get(
  '/by-warehouseanddate',
  asyncHandler(async (req: any, res: any) => {
    const { warehouseId, startDate, endDate } = req.query

    if (!warehouseId || isNaN(Number(warehouseId))) {
      return res.status(400).json({ message: 'Invalid warehouseId' })
    }

    try {
      const numericWarehouseId = Number(warehouseId)
      const todayDate = dayjs().format('YYYY-MM-DD')
      const formattedStartDate = startDate
        ? dayjs(startDate).format('YYYY-MM-DD')
        : todayDate
      const formattedEndDate = endDate
        ? dayjs(endDate).format('YYYY-MM-DD')
        : todayDate

      if (formattedStartDate > formattedEndDate) {
        return res.status(400).json({ message: 'Invalid date range' })
      }

      let transactions
      const dateFilter = {
        trans_date: {
          $gte: formattedStartDate,
          $lte: formattedEndDate,
        },
      }

      if (numericWarehouseId === 2) {
        transactions = await WarehouseTransferModel.find(dateFilter)
      } else {
        transactions = await WarehouseTransferModel.find({
          from_warehouse_id: numericWarehouseId,
          ...dateFilter,
        })
      }

      res.json(transactions)
    } catch (error) {
      console.error('Error querying transactions:', error)
      res.status(500).json({ message: 'Server error occurred.' })
    }
  })
)

warehouseTransferRouter.get(
  '/',
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const transfers = await WarehouseTransferModel.find()
      res.status(200).json(transfers)
    } catch (error) {
      console.error('Error saat mengambil transfer:', error)
      res.status(500).json({ message: 'Terjadi kesalahan pada server' })
    }
  })
)

warehouseTransferRouter.get(
  '/:ref_number',
  asyncHandler(async (req: Request, res: Response) => {
    const posData = await WarehouseTransferModel.find({
      ref_number: req.params.ref_number,
    })
    if (posData && posData.length > 0) {
      res.json(posData)
    } else {
      const posById = await WarehouseTransferModel.findById(
        req.params.ref_number
      )
      if (posById) {
        res.json(posById)
      } else {
        res.status(404).json({ message: 'Pos not found' })
      }
    }
  })
)

warehouseTransferRouter.get(
  '/by-idGudang/:idGudang',
  asyncHandler(async (req: any, res: any) => {
    const idGudang = parseInt(req.params.idGudang)

    if (isNaN(idGudang)) {
      return res.status(400).json({ message: 'Invalid idGudang' })
    }

    // Gunakan timezone Asia/Jakarta
    const today = dayjs().tz('Asia/Jakarta').format('YYYY-MM-DD')
    const fiveDaysAgo = dayjs()
      .tz('Asia/Jakarta')
      .subtract(5, 'days')
      .format('YYYY-MM-DD')

    const posData = await WarehouseTransferModel.find({
      $or: [
        { to_warehouse_id: idGudang },
        { to_warehouse_id: 22 }, // contoh tambahan static id
      ],
      trans_date: { $gte: fiveDaysAgo, $lte: today },
    })

    if (posData.length > 0) {
      res.json(posData)
    } else {
      res.status(404).json({ message: 'No recent transfers found' })
    }
  })
)

warehouseTransferRouter.get(
  '/by-warehouseanddate',
  asyncHandler(async (req: any, res: any) => {
    console.log('Handler executed') // Log tambahan

    const { warehouseId, startDate, endDate } = req.query

    if (!warehouseId || isNaN(Number(warehouseId))) {
      console.log('Invalid warehouseId:', warehouseId) // Log tambahan
      return res.status(400).json({ message: 'Invalid warehouseId' })
    }

    try {
      const numericWarehouseId = Number(warehouseId)

      // Use today's date if no startDate or endDate are provided
      const todayDate = dayjs().format('YYYY-MM-DD')
      const formattedStartDate = startDate
        ? dayjs(startDate).format('YYYY-MM-DD')
        : todayDate
      const formattedEndDate = endDate
        ? dayjs(endDate).format('YYYY-MM-DD')
        : todayDate

      // Ensure valid date range
      if (formattedStartDate > formattedEndDate) {
        console.log('Invalid date range') // Log tambahan
        return res.status(400).json({ message: 'Invalid date range' })
      }

      // Set up the date range filter for the query
      const dateFilter = {
        trans_date: {
          $gte: formattedStartDate,
          $lte: formattedEndDate,
        },
      }

      let pindah
      // If the warehouseId is 2, get the first matching record (you can modify if needed)
      if (numericWarehouseId === 2) {
        pindah = await WarehouseTransferModel.find(dateFilter)
      } else {
        // If not, find records where the `to_warehouse_id` matches and the date filter applies
        pindah = await WarehouseTransferModel.find({
          from_warehouse_id: numericWarehouseId,
          ...dateFilter,
        })
      }

      console.log('Fetched data:', pindah) // Log data that is fetched

      // Send the data as response
      res.json(pindah)
    } catch (error) {
      console.error('Error querying pindah:', error) // Log error
      res.status(500).json({ message: 'Server error occurred.' })
    }
  })
)
//thats update main id and id on items
warehouseTransferRouter.put(
  '/by-id/:ref_number',
  asyncHandler(async (req: any, res: any) => {
    const mutation = await WarehouseTransferModel.findOne({
      ref_number: req.params.ref_number,
    })

    if (!mutation) {
      return res.status(404).json({ message: 'Mutasi Tak Ditemukan' })
    }

    // Update ID utama
    if (req.body.id !== undefined) {
      mutation.id = req.body.id
    }

    // Update ID items (kalau ada)
    if (Array.isArray(req.body.items) && req.body.items.length > 0) {
      mutation.items = mutation.items.map((item) => {
        const updatedItem = req.body.items.find(
          (i: any) => i.finance_account_id === item.finance_account_id
        )
        return updatedItem ? { ...item, id: updatedItem.id } : item
      })
    }

    // Simpan dua-duanya dalam satu save()
    const updatedMutation = await mutation.save()

    res.json(updatedMutation)
  })
)

warehouseTransferRouter.put(
  '/by-id/:ref_number',
  asyncHandler(async (req: any, res: any) => {
    // Cari mutasi berdasarkan `ref_number`
    const mutation = await WarehouseTransferModel.findOne({
      ref_number: req.params.ref_number,
    })

    if (!mutation) {
      return res.status(404).json({ message: 'Mutasi Tak Ditemukan' })
    }

    // Perbarui hanya `id` jika ada di body request
    if (req.body.id) {
      mutation.id = req.body.id
    } else {
      return res.status(400).json({ message: 'ID tidak ditemukan di payload' })
    }

    // Simpan perubahan ke database
    const updatedMutation = await mutation.save()

    // Kirim respons dengan data yang diperbarui
    res.json(updatedMutation)
  })
)

warehouseTransferRouter.put(
  '/:eid',
  asyncHandler(async (req: Request, res: Response) => {
    try {
      let warehouseTransfer = await WarehouseTransferModel.findOne({
        ref_number: req.params.eid,
      })

      if (!warehouseTransfer) {
        warehouseTransfer = await WarehouseTransferModel.findById(
          req.params.eid
        )
      }

      if (warehouseTransfer) {
        const {
          from_warehouse_id,
          to_warehouse_id,
          from_warehouse_name,
          to_warehouse_name,
          ref_number,
          memo,
          items,
          attachment,
          trans_date,
          eksekusi,
          id,
          code, // Ambil code dari req.body
        } = req.body

        warehouseTransfer.from_warehouse_id =
          from_warehouse_id || warehouseTransfer.from_warehouse_id

        warehouseTransfer.eksekusi = eksekusi || warehouseTransfer.eksekusi
        warehouseTransfer.to_warehouse_id =
          to_warehouse_id || warehouseTransfer.to_warehouse_id
        warehouseTransfer.from_warehouse_name =
          from_warehouse_name || warehouseTransfer.from_warehouse_name
        warehouseTransfer.to_warehouse_name =
          to_warehouse_name || warehouseTransfer.to_warehouse_name
        warehouseTransfer.ref_number =
          ref_number || warehouseTransfer.ref_number
        warehouseTransfer.memo = memo || warehouseTransfer.memo
        warehouseTransfer.items = items || warehouseTransfer.items
        warehouseTransfer.attachment =
          attachment || warehouseTransfer.attachment
        warehouseTransfer.trans_date =
          trans_date || warehouseTransfer.trans_date
        warehouseTransfer.id = id || warehouseTransfer.id

        // Update code
        warehouseTransfer.code = code || warehouseTransfer.code

        const updatedTransfer = await warehouseTransfer.save()

        res.status(200).json(updatedTransfer)
      } else {
        res.status(404).json({ message: 'Warehouse transfer not found' })
      }
    } catch (error) {
      console.error('Error updating warehouse transfer:', error)
      res.status(500).json({ message: 'Server error' })
    }
  })
)
warehouseTransferRouter.delete(
  '/:refNumber', // Use refNumber instead of idin
  asyncHandler(async (req, res) => {
    const { refNumber } = req.params
    const transfer = await WarehouseTransferModel.findOneAndDelete({
      ref_number: refNumber,
    })

    if (transfer) {
      res.json({ message: 'Data deleted successfully' })
    } else {
      res.status(404).json({ message: 'Data not found' })
    }
  })
)
warehouseTransferRouter.put(
  '/:id',
  asyncHandler(async (req: any, res: any) => {
    const { id } = req.params // Ambil ID dari parameter URL
    const { eksekusi } = req.body // Ambil data eksekusi dari body request

    try {
      // Validasi input jika diperlukan
      if (!eksekusi) {
        return res.status(400).json({ message: 'Kolom eksekusi diperlukan' })
      }

      // Cari dokumen berdasarkan ID dan perbarui kolom eksekusi
      const updatedTransfer = await WarehouseTransferModel.findByIdAndUpdate(
        id,
        { $set: { eksekusi } },
        { new: true } // Kembalikan dokumen setelah diperbarui
      )

      if (!updatedTransfer) {
        return res.status(404).json({ message: 'Transfer tidak ditemukan' })
      }

      res.status(200).json(updatedTransfer) // Kirim respons dokumen yang diperbarui
    } catch (error) {
      console.error('Error saat memperbarui transfer:', error)
      res.status(500).json({ message: 'Terjadi kesalahan pada server' })
    }
  })
)

export default warehouseTransferRouter
