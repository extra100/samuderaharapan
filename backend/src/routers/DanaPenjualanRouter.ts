import express, { Request, Response } from 'express'
import asyncHandler from 'express-async-handler'

import { DanaPenjualanModel } from '../models/DanaPenjualanModel'

export const danaPenjualanRouter = express.Router()
import dayjs from 'dayjs'
danaPenjualanRouter.get(
  '/discount-summary',
  asyncHandler(async (req: Request, res: Response) => {
    const { start_date, end_date } = req.query

    const matchStage: any = {
      reason_id: 'unvoid', // ✅ Filter reason_id langsung dari transaksi
    }

    if (start_date && end_date) {
      matchStage.trans_date = {
        $gte: start_date,
        $lte: end_date,
      }
    }

    const discountSummary = await DanaPenjualanModel.aggregate([
      { $match: matchStage }, // ✅ Filter hanya transaksi dengan reason_id "unvoid"
      { $unwind: '$items' }, // Membuka array items
      {
        $group: {
          _id: {
            warehouse_id: '$warehouse_id',
            discount_percent: '$items.discount_percent',
          },
          total_discount_amount: { $sum: '$items.discount_amount' },
          invoice_ids: { $addToSet: '$_id' }, // Mengumpulkan transaksi unik (nota)
        },
      },
      {
        $project: {
          _id: 0,
          warehouse_id: '$_id.warehouse_id',
          discount_percent: '$_id.discount_percent',
          total_discount_amount: 1,
          invoice_count: { $size: '$invoice_ids' }, // Menghitung jumlah nota unik
        },
      },
      { $sort: { warehouse_id: 1, discount_percent: 1 } },
    ])

    res.json(discountSummary)
  })
)

danaPenjualanRouter.get(
  '/qty-summary',
  asyncHandler(async (req: Request, res: Response) => {
    const { start_date, end_date } = req.query

    const matchStage: any = {
      reason_id: 'unvoid', // ✅ Filter reason_id langsung dari transaksi
    }

    if (start_date && end_date) {
      matchStage.trans_date = {
        $gte: start_date,
        $lte: end_date,
      }
    }

    const discountSummary = await DanaPenjualanModel.aggregate([
      { $match: matchStage }, // ✅ Filter hanya transaksi dengan reason_id "unvoid"
      { $unwind: '$items' }, // Membuka array items
      {
        $group: {
          _id: {
            warehouse_id: '$warehouse_id',
            finance_account_id: '$items.finance_account_id',
          },
          total_qty: { $sum: '$items.qty' },
          invoice_ids: { $addToSet: '$_id' }, // Mengumpulkan transaksi unik (nota)
        },
      },
      {
        $project: {
          _id: 0,
          warehouse_id: '$_id.warehouse_id',
          qty: '$_id.qty',
          finance_account_id: '$_id.finance_account_id',
          total_qty: 1,
        },
      },
      { $sort: { warehouse_id: 1, qty: 1 } },
    ])

    res.json(discountSummary)
  })
)

danaPenjualanRouter.get(
  '/void-danapenjualans',
  asyncHandler(async (req: any, res: any) => {
    try {
      const { warehouseId, startDate, endDate } = req.query

      if (!warehouseId || isNaN(Number(warehouseId))) {
        return res.status(400).json({ message: 'Invalid warehouseId' })
      }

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

      const dateFilter = {
        trans_date: {
          $gte: formattedStartDate,
          $lte: formattedEndDate,
        },
      }

      const baseFilter: any = {
        reason_id: 'void', // filter hanya yang void
        ...dateFilter,
      }

      const finalFilter =
        numericWarehouseId === 2
          ? baseFilter
          : {
              warehouse_id: numericWarehouseId,
              ...baseFilter,
            }

      const danapenjualans = await DanaPenjualanModel.find(finalFilter)
      res.json(danapenjualans)
    } catch (error) {
      console.error('Error fetching void danapenjualans:', error)
      res.status(500).json({ message: 'Server error occurred.' })
    }
  })
)

danaPenjualanRouter.get(
  '/by-contact/:contact_id',
  asyncHandler(async (req: any, res: any) => {
    const contact_id = parseInt(req.params.contact_id, 10)
    if (isNaN(contact_id)) {
      return res.status(400).json({ message: 'Invalid contact_id' })
    }

    const posData = await DanaPenjualanModel.find({ contact_id: contact_id })

    if (posData && posData.length > 0) {
      res.json(posData)
    } else {
      res.status(404).json({ message: 'DanaPenjualans not found' })
    }
  })
)

danaPenjualanRouter.get(
  '/by-name/:name',
  asyncHandler(async (req: any, res: any) => {
    const name = decodeURIComponent(req.params.name)
    console.log('Received name:', name)

    if (!name) {
      return res.status(400).json({ message: 'Invalid name' })
    }

    try {
      const posData = await DanaPenjualanModel.find({
        'items.name': name,
      })

      console.log('Query result:', posData)

      if (posData && posData.length > 0) {
        res.json(posData)
      } else {
        res.status(404).json({ message: 'DanaPenjualans not found' })
      }
    } catch (error) {
      console.error('Error querying database:', error)
      res.status(500).json({ message: 'Server error' })
    }
  })
)

danaPenjualanRouter.post(
  '/',
  asyncHandler(async (req: any, res: any) => {
    const posData = req.body

    // Cek apakah sudah ada transaksi dengan memo yang sama
    const existingDanaPenjualan = await DanaPenjualanModel.findOne({
      memo: posData.memo,
    })

    if (existingDanaPenjualan) {
      return res
        .status(400)
        .json({ message: 'Transaksi dengan memo yang sama sudah ada!' })
    }

    const justPos = await DanaPenjualanModel.create(posData)
    res.status(201).json(justPos)
  })
)

danaPenjualanRouter.get(
  '/:ref_number',
  asyncHandler(async (req: Request, res: Response) => {
    const posData = await DanaPenjualanModel.find({
      ref_number: req.params.ref_number,
    })
    if (posData && posData.length > 0) {
      res.json(posData)
    } else {
      const posById = await DanaPenjualanModel.findById(req.params.ref_number)
      if (posById) {
        res.json(posById)
      } else {
        res.status(404).json({ message: 'Pos not found' })
      }
    }
  })
)

danaPenjualanRouter.get(
  '/',
  asyncHandler(async (req: any, res: any) => {
    const { to_bank_account_id, startDate, endDate } = req.query

    const numericToBankAccountId = to_bank_account_id
      ? Number(to_bank_account_id)
      : null

    if (to_bank_account_id && isNaN(numericToBankAccountId as any)) {
      return res.status(400).json({ message: 'Invalid to_bank_account_id' })
    }

    const today = dayjs().format('YYYY-MM-DD')
    const formattedStart = startDate
      ? dayjs(startDate).format('YYYY-MM-DD')
      : today
    const formattedEnd = endDate ? dayjs(endDate).format('YYYY-MM-DD') : today

    if (formattedStart > formattedEnd) {
      return res.status(400).json({ message: 'Invalid date range' })
    }

    const baseFilter: any = {
      trans_date: {
        $gte: formattedStart,
        $lte: formattedEnd,
      },
    }
    console.log('FILTER TO:', baseFilter)

    if (numericToBankAccountId !== null) {
      baseFilter.to_bank_account_id = numericToBankAccountId
    }

    const data = await DanaPenjualanModel.find(baseFilter)
    res.json(data)
  })
)

danaPenjualanRouter.get(
  '/',
  asyncHandler(async (req: any, res: any) => {
    const { from_bank_account_id, startDate, endDate, filterBy } = req.query

    // Validasi from_bank_account_id jika ada
    if (from_bank_account_id && isNaN(Number(from_bank_account_id))) {
      return res.status(400).json({ message: 'Invalid from_bank_account_id' })
    }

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

    let danapenjualans
    const numericFromBankAccountId = from_bank_account_id
      ? Number(from_bank_account_id)
      : null

    try {
      let dateFilter = {}

      if (filterBy === 'witholdings') {
        dateFilter = {
          witholdings: {
            $elemMatch: {
              trans_date: {
                $gte: formattedStartDate,
                $lte: formattedEndDate,
              },
            },
          },
        }
      } else {
        dateFilter = {
          trans_date: {
            $gte: formattedStartDate,
            $lte: formattedEndDate,
          },
        }
      }

      if (numericFromBankAccountId !== null) {
        danapenjualans = await DanaPenjualanModel.find({
          from_bank_account_id: numericFromBankAccountId,
          ...dateFilter,
        })
      } else {
        danapenjualans = await DanaPenjualanModel.find(dateFilter)
      }

      res.json(danapenjualans)
    } catch (error) {
      console.error('Error querying danapenjualans:', error)
      res.status(500).json({ message: 'Server error occurred.' })
    }
  })
)

// danaPenjualanRouter.put(
//   '/by-id/:ref_number',
//   asyncHandler(async (req: any, res: any) => {
//     const danaPenjualan = await DanaPenjualanModel.findOne({
//       ref_number: req.params.ref_number,
//     })

//     if (!danaPenjualan) {
//       return res.status(404).json({ message: 'DanaPenjualan not found' })
//     }

//     if (req.body.id) {
//       danaPenjualan.id = req.body.id
//     }

//     if (Array.isArray(req.body.items) && req.body.items.length > 0) {
//       danaPenjualan.items = danaPenjualan.items.map((item) => {
//         // cocokan payload kence database
//         const updatedItem = req.body.items.find(
//           (i: any) => i.finance_account_id === item.finance_account_id
//         )

//         if (updatedItem) {
//           // update isi items isik data bru
//           return { ...item, id: updatedItem.id }
//         }

//         return item
//       })

//       // Simpan jok database
//       const updatedDanaPenjualan = await danaPenjualan.save()

//       res.json(updatedDanaPenjualan)
//     }
//   })
// )
danaPenjualanRouter.put(
  '/by-memo/:memo',
  asyncHandler(async (req: any, res: any) => {
    // cari berdasarkan memo
    const danaPenjualan = await DanaPenjualanModel.findOne({
      memo: req.params.memo,
    })

    if (!danaPenjualan) {
      return res.status(404).json({ message: 'DanaPenjualan not found' })
    }

    // update id saja (kalau hanya id yang dikirim)
    if (req.body.id) {
      danaPenjualan.id = req.body.id
    }

    // simpan perubahan
    try {
      const updatedDanaPenjualan = await danaPenjualan.save()
      console.log('DanaPenjualan Updated:', updatedDanaPenjualan)
      res.json(updatedDanaPenjualan)
    } catch (err) {
      console.error('Error saving:', err)
      res.status(500).json({ message: 'Failed to update danaPenjualan.' })
    }
  })
)

danaPenjualanRouter.put(
  '/by-contact_id/:ref_number',
  asyncHandler(async (req: any, res: any) => {
    console.log('Ref Number in Request:', req.params.ref_number)

    const danaPenjualan = await DanaPenjualanModel.findOne({
      ref_number: req.params.ref_number,
    })

    if (!danaPenjualan) {
      return res.status(404).json({ message: 'DanaPenjualan not found' })
    }

    // if (req.body.contact_id) danaPenjualan.contact_id = req.body.contact_id
    if (req.body.term_id) danaPenjualan.term_id = req.body.term_id
    if (req.body.trans_date) danaPenjualan.trans_date = req.body.trans_date
    if (req.body.due_date) danaPenjualan.due_date = req.body.due_date
    if (req.body.id) danaPenjualan.id = req.body.id

    // if (Array.isArray(req.body.contacts) && req.body.contacts.length > 0) {
    //   danaPenjualan.contacts = req.body.contacts
    // }
    if (Array.isArray(req.body.tages) && req.body.tages.length > 0) {
      danaPenjualan.tages = req.body.tages
    }
    const updatedDanaPenjualan = await danaPenjualan.save()
    return res.json(updatedDanaPenjualan)
  })
)

// danaPenjualanRouter.put(
//   '/full-update/:ref_number',
//   asyncHandler(async (req: any, res: any) => {
//     const danaPenjualan = await DanaPenjualanModel.findOne({
//       ref_number: req.params.ref_number,
//     })

//     if (!danaPenjualan) {
//       return res.status(404).json({ message: 'DanaPenjualan not found' })
//     }

//     if (req.body.witholdings && Array.isArray(req.body.witholdings)) {
//       danaPenjualan.witholdings = req.body.witholdings
//     }

//     if (req.body.reason_id) {
//       danaPenjualan.reason_id = req.body.reason_id
//     }

//     const updatedDanaPenjualan = await danaPenjualan.save()

//     res.json(updatedDanaPenjualan)
//   })
// )
danaPenjualanRouter.put(
  '/full-update/:ref_number',
  asyncHandler(async (req: any, res: any) => {
    const danaPenjualan = await DanaPenjualanModel.findOne({
      ref_number: req.params.ref_number,
    })

    if (!danaPenjualan) {
      return res.status(404).json({ message: 'DanaPenjualan not found' })
    }

    Object.entries(req.body).forEach(([key, value]) => {
      if (typeof value !== 'undefined') {
        danaPenjualan.set(key, value)
      }
    })

    await danaPenjualan.save()

    res.status(200).json({ message: 'Update successful', data: danaPenjualan })
  })
)

danaPenjualanRouter.delete(
  '/:ref_number/witholdings/:witholdingId',
  asyncHandler(async (req: Request, res: Response) => {
    console.log('Request params:', req.params)

    const { ref_number, witholdingId } = req.params
    const danaPenjualan = await DanaPenjualanModel.findOne({ ref_number })

    if (danaPenjualan) {
      console.log('DanaPenjualan found:', danaPenjualan)

      // danaPenjualan.witholdings = danaPenjualan.witholdings.filter(
      //   (witholding: any) => witholding._id.toString() !== witholdingId
      // )

      await danaPenjualan.save()
      console.log('Witholding removed successfully')
      res.json({ message: 'Witholding removed successfully' })
    } else {
      console.error('DanaPenjualan not found')
      res.status(404).json({ message: 'DanaPenjualan not found' })
    }
  })
)

danaPenjualanRouter.patch(
  '/:ref_number/witholding/:witholdingId',
  asyncHandler(async (req: any, res: any) => {
    const { ref_number, witholdingId } = req.params
    const { status } = req.body

    const danaPenjualan = await DanaPenjualanModel.findOne({
      ref_number,
      'witholdings._id': witholdingId,
    })

    if (!danaPenjualan) {
      return res
        .status(404)
        .json({ message: 'DanaPenjualan or witholding not found' })
    }

    // const withholding = danaPenjualan.witholdings.find(
    //   (witholding: any) => witholding._id.toString() === witholdingId
    // )

    // if (!withholding) {
    //   return res.status(404).json({ message: 'Withholding not found' })
    // }

    // withholding.status = status // Update the percent

    await danaPenjualan.save()
    res.status(200).json({ message: 'Withholding updated successfully' })
  })
)
// danaPenjualanRouter.put(
//   '/:ref_number/witholdings/:witholdingId',
//   asyncHandler(async (req: any, res: any) => {
//     const { ref_number, witholdingId } = req.params
//     const { trans_date, down_payment, via } = req.body

//     // Cek apakah ref_number dan witholdingId ada
//     if (!ref_number || !witholdingId) {
//       return res
//         .status(400)
//         .json({ message: 'Missing ref_number or witholdingId' })
//     }

//     // Cari transaksi berdasarkan ref_number
//     const danaPenjualan = await DanaPenjualanModel.findOne({ ref_number })
//     if (!danaPenjualan) {
//       return res.status(404).json({ message: 'DanaPenjualan not found' })
//     }

//     // Cari witholding yang sesuai dengan witholdingId
//     const witholding = danaPenjualan.witholdings.find(
//       (item: any) => item._id.toString() === witholdingId
//     )

//     if (!witholding) {
//       return res.status(404).json({ message: 'Witholding not found' })
//     }

//     // Update fields with new values
//     witholding.trans_date = trans_date || witholding.trans_date
//     witholding.down_payment = down_payment || witholding.down_payment
//     witholding.via = via || witholding.via

//     // Simpan transaksi yang sudah diperbarui
//     await danaPenjualan.save()

//     // Kirim kembali data transaksi yang sudah diperbarui
//     res.json(danaPenjualan)
//   })
// )
export default danaPenjualanRouter
