import express, { Request, Response } from 'express'
import asyncHandler from 'express-async-handler'
import dayjs from 'dayjs'
import { ReturnPembelianModel } from '../models/ReturnPembelianModel'

export const returPembelianRouter = express.Router()
returPembelianRouter.get(
  '/',
  asyncHandler(async (req: any, res: any) => {
    const { warehouseId, startDate, endDate } = req.query

    if (!warehouseId || isNaN(Number(warehouseId))) {
      return res.status(400).json({ message: 'Invalid warehouseId' })
    }

    try {
      const numericWarehouseId = Number(warehouseId)

      // Format tanggal
      const todayDate = dayjs().format('YYYY-MM-DD')
      const formattedStartDate = startDate
        ? dayjs(startDate).format('YYYY-MM-DD')
        : todayDate
      const formattedEndDate = endDate
        ? dayjs(endDate).format('YYYY-MM-DD')
        : todayDate

      // Validasi range tanggal
      if (formattedStartDate > formattedEndDate) {
        return res.status(400).json({ message: 'Invalid date range' })
      }

      // Query berdasarkan rentang tanggal
      let transactions
      const dateFilter = {
        trans_date: {
          $gte: formattedStartDate,
          $lte: formattedEndDate,
        },
      }

      if (numericWarehouseId === 2) {
        transactions = await ReturnPembelianModel.find(dateFilter)
      } else {
        transactions = await ReturnPembelianModel.find({
          warehouse_id: numericWarehouseId,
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
returPembelianRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const posData = req.body

    const justPos = await ReturnPembelianModel.create(posData)
    res.status(201).json(justPos)
  })
)
returPembelianRouter.get(
  '/',
  asyncHandler(async (req: Request, res: Response) => {
    const bebas = await ReturnPembelianModel.find({})
    res.json(bebas)
  })
)
returPembelianRouter.get(
  '/by-returpembelian-date', // Ubah dari /by-returanddate ke /by-returpembelian-date
  asyncHandler(async (req: any, res: any) => {
    const { warehouseId, startDate, endDate, type } = req.query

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
        transactions = await ReturnPembelianModel.find(dateFilter)
      } else {
        transactions = await ReturnPembelianModel.find({
          warehouse_id: numericWarehouseId,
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

returPembelianRouter.get(
  '/:memo',
  asyncHandler(async (req: any, res: any) => {
    try {
      console.log('Received memo:', req.params.memo)

      const posData = await ReturnPembelianModel.find({
        memo: req.params.memo,
      })

      if (posData && posData.length > 0) {
        return res.json(posData)
      } else {
        res.status(404).json({ message: 'Return not found' })
      }
    } catch (err) {
      console.error('Error processing the request:', err)
      res.status(500).json({ message: 'Internal Server Error' })
    }
  })
)

returPembelianRouter.put(
  '/by-id/:id',
  asyncHandler(async (req: any, res: any) => {
    const mutation = await ReturnPembelianModel.findOne({ id: req.params.id })
    if (!mutation) {
      console.log('Data tidak ditemukan!')
      return res.status(404).json({ message: 'Mutasi Tak Ditemukan' })
    }

    mutation.id = req.body.id
    const updatedMutation = await mutation.save()
    res.json(updatedMutation)
  })
)
returPembelianRouter.put(
  '/by-id/:memo',
  asyncHandler(async (req: any, res: any) => {
    // Cari mutasi berdasarkan `memo`
    const mutation = await ReturnPembelianModel.findOne({
      memo: req.params.memo,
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
returPembelianRouter.put(
  '/full-update/:ref_transaksi',
  asyncHandler(async (req: any, res: any) => {
    const { ref_transaksi } = req.params
    const { witholding_percent, ...restData } = req.body

    // Pastikan return dengan ref_transaksi ini ada
    const existingReturn = await ReturnPembelianModel.findOne({ ref_transaksi })
    if (!existingReturn) {
      return res
        .status(404)
        .json({ success: false, message: 'Return not found' })
    }

    // Update datanya
    existingReturn.witholding_percent =
      witholding_percent ?? existingReturn.witholding_percent

    // Kalau ada data tambahan di body, update juga
    Object.assign(existingReturn, restData)

    await existingReturn.save()

    res.json({
      success: true,
      message: 'Return Pembelian updated successfully',
      data: existingReturn,
    })
  })
)

export default returPembelianRouter
