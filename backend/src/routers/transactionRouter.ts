import express, { Request, Response } from 'express'
import asyncHandler from 'express-async-handler'

import { TransactionModel } from '../models/transactionModel'
import { v4 as uuidv4 } from 'uuid'

export const transactionRouter = express.Router()
import dayjs from 'dayjs'
import { WarehousesGetDb } from '../models/warehousesDb'

transactionRouter.get(
  '/next-ref-number/:outlet_id',
  asyncHandler(async (req: any, res: any) => {
    const outlet_id = parseInt(req.params.outlet_id, 10)

    if (!outlet_id) {
      return res.status(400).json({ message: 'outlet_id is required' })
    }

    // cari gudang/outlet singkatan
    const gudang = await WarehousesGetDb.findOne({ id: outlet_id }).lean()
    if (!gudang) {
      return res
        .status(404)
        .json({ message: 'Gudang not found for this outlet_id' })
    }

    const singkatan = gudang.singkatan

    // Cari transaksi terakhir khusus outlet ini
    const lastTransaction = await TransactionModel.findOne({
      id_outlet: outlet_id.toString(),
      ref_number: { $regex: `^IBO-${singkatan}-\\d+$` }, // hanya ref_number outlet ini
    })
      .sort({ _id: -1 }) // pakai _id paling baru, lebih aman
      .lean()

    let nextRefNumber = `IBO-${singkatan}-1`

    if (lastTransaction?.ref_number) {
      const parts = lastTransaction.ref_number.split('-')
      const lastIncrement = parseInt(parts[2], 10) || 0
      const newIncrement = lastIncrement + 1
      nextRefNumber = `IBO-${singkatan}-${newIncrement}`
    }

    res.json({ ref_number: nextRefNumber })
  })
)

transactionRouter.get(
  '/last',
  asyncHandler(async (req, res) => {
    const lastTransaction = await TransactionModel.findOne()
      .sort({ id: -1 })
      .lean()
    res.json({ lastId: lastTransaction ? lastTransaction.id : 61084 })
  })
)

transactionRouter.get(
  '/toko',
  asyncHandler(async (req: Request, res: Response) => {
    const { start, end, outletId } = req.query

    const startDate = new Date(start as string)
    const endDate = new Date(end as string)

    const regexToko = /(ud|tb|toko bangunan)/i

    const matchStage: any = {
      trans_date: {
        $gte: startDate.toISOString(),
        $lte: endDate.toISOString(),
      },
    }

    if (outletId) {
      matchStage.warehouse_id = Number(outletId)
    }

    const result = await TransactionModel.aggregate([
      { $match: matchStage },

      {
        $lookup: {
          from: 'contacts',
          localField: 'contact_id',
          foreignField: 'id',
          as: 'contact',
        },
      },
      { $unwind: '$contact' },
      { $match: { 'contact.name': { $regex: regexToko } } },
      { $unwind: '$items' },
      { $match: { reason_id: 'unvoid' } },

      {
        $lookup: {
          from: 'barangs',
          localField: 'items.finance_account_id',
          foreignField: 'id',
          as: 'barang',
        },
      },
      { $unwind: '$barang' },
      {
        $group: {
          _id: '$barang.pos_product_category_id',
          total_nominal: {
            $sum: { $multiply: ['$items.qty', '$items.price'] },
          },
        },
      },
    ])

    res.json(result)
  })
)

transactionRouter.get(
  '/retail',
  asyncHandler(async (req: Request, res: Response) => {
    const { start, end, outletId } = req.query

    const startDate = new Date(start as string)
    const endDate = new Date(end as string)

    const regexToko = /(ritail|ritel|retail)/i

    const matchStage: any = {
      trans_date: {
        $gte: startDate.toISOString(),
        $lte: endDate.toISOString(),
      },
    }

    if (outletId) {
      matchStage.warehouse_id = Number(outletId)
    }

    const result = await TransactionModel.aggregate([
      { $match: matchStage },

      {
        $lookup: {
          from: 'contacts',
          localField: 'contact_id',
          foreignField: 'id',
          as: 'contact',
        },
      },
      { $unwind: '$contact' },
      { $match: { 'contact.name': { $regex: regexToko } } },
      { $unwind: '$items' },
      { $match: { reason_id: 'unvoid' } },

      {
        $lookup: {
          from: 'barangs',
          localField: 'items.finance_account_id',
          foreignField: 'id',
          as: 'barang',
        },
      },
      { $unwind: '$barang' },
      {
        $group: {
          _id: '$barang.pos_product_category_id',
          total_nominal: {
            $sum: { $multiply: ['$items.qty', '$items.price'] },
          },
        },
      },
    ])

    res.json(result)
  })
)
transactionRouter.get(
  '/detailnotatoko',
  asyncHandler(async (req: Request, res: Response) => {
    const { start, end, outletId } = req.query

    const startDate = new Date(start as string)
    const endDate = new Date(end as string)

    const regexToko = /(ud|tb|toko bangunan)/i

    const matchStage: any = {
      trans_date: {
        $gte: startDate.toISOString(),
        $lte: endDate.toISOString(),
      },
    }

    if (outletId !== undefined && outletId !== null) {
      matchStage.warehouse_id = Number(outletId)
    }

    const result = await TransactionModel.aggregate([
      { $match: matchStage },

      {
        $lookup: {
          from: 'contacts',
          localField: 'contact_id',
          foreignField: 'id',
          as: 'contact',
        },
      },
      { $unwind: { path: '$contact', preserveNullAndEmptyArrays: true } },
      { $match: { 'contact.name': { $regex: regexToko } } },

      { $unwind: { path: '$items', preserveNullAndEmptyArrays: true } },

      {
        $lookup: {
          from: 'barangs',
          localField: 'items.finance_account_id',
          foreignField: 'id',
          as: 'barang',
        },
      },
      { $unwind: { path: '$barang', preserveNullAndEmptyArrays: true } },
      { $match: { reason_id: 'unvoid' } },

      {
        $group: {
          _id: '$barang.pos_product_category_id',
          total_nominal: {
            $sum: {
              $multiply: [
                { $ifNull: ['$items.qty', 0] },
                { $ifNull: ['$items.price', 0] },
              ],
            },
          },
          details: {
            $push: {
              contact_id: { $ifNull: ['$contact_id', null] },
              warehouse_id: { $ifNull: ['$warehouse_id', null] },
              contact_name: { $ifNull: ['$contact.name', ''] },
              ref_number: { $ifNull: ['$ref_number', ''] },
              trans_date: { $ifNull: ['$trans_date', null] },
              item_id: { $ifNull: ['$items.finance_account_id', null] },
              item_name: { $ifNull: ['$items.name', ''] },
              qty: { $ifNull: ['$items.qty', 0] },
              price: { $ifNull: ['$items.price', 0] },
              amount: { $ifNull: ['$items.amount', 0] },
              discount_percent: { $ifNull: ['$items.discount_percent', 0] },
              discount_amount: { $ifNull: ['$items.discount_amount', 0] },
            },
          },
        },
      },
    ])

    res.json(result)
  })
)

transactionRouter.get(
  '/detailnotaretail',
  asyncHandler(async (req: Request, res: Response) => {
    const { start, end, outletId } = req.query

    const startDate = new Date(start as string)
    const endDate = new Date(end as string)

    const regexToko = /(ritail|ritel|retail)/i

    const matchStage: any = {
      trans_date: {
        $gte: startDate.toISOString(),
        $lte: endDate.toISOString(),
      },
    }
    if (outletId !== undefined && outletId !== null) {
      matchStage.warehouse_id = Number(outletId)
    }

    const result = await TransactionModel.aggregate([
      { $match: matchStage },

      {
        $lookup: {
          from: 'contacts',
          localField: 'contact_id',
          foreignField: 'id',
          as: 'contact',
        },
      },
      { $unwind: { path: '$contact', preserveNullAndEmptyArrays: true } },
      { $match: { 'contact.name': { $regex: regexToko } } },

      { $unwind: { path: '$items', preserveNullAndEmptyArrays: true } },

      {
        $lookup: {
          from: 'barangs',
          localField: 'items.finance_account_id',
          foreignField: 'id',
          as: 'barang',
        },
      },
      { $unwind: { path: '$barang', preserveNullAndEmptyArrays: true } },

      { $match: { reason_id: 'unvoid' } },

      {
        $group: {
          _id: '$barang.pos_product_category_id',
          total_nominal: {
            $sum: {
              $multiply: [
                { $ifNull: ['$items.qty', 0] },
                { $ifNull: ['$items.price', 0] },
              ],
            },
          },
          details: {
            $push: {
              contact_id: { $ifNull: ['$contact_id', null] },
              warehouse_id: { $ifNull: ['$warehouse_id', null] },
              contact_name: { $ifNull: ['$contact.name', ''] },
              ref_number: { $ifNull: ['$ref_number', ''] },
              trans_date: { $ifNull: ['$trans_date', null] },
              item_id: { $ifNull: ['$items.finance_account_id', null] },
              item_name: { $ifNull: ['$items.name', ''] },
              qty: { $ifNull: ['$items.qty', 0] },
              price: { $ifNull: ['$items.price', 0] },
              amount: { $ifNull: ['$items.amount', 0] },
              discount_percent: { $ifNull: ['$items.discount_percent', 0] },
              discount_amount: { $ifNull: ['$items.discount_amount', 0] },
            },
          },
        },
      },
    ])

    res.json(result)
  })
)

transactionRouter.get(
  '/discount-summary',
  asyncHandler(async (req: Request, res: Response) => {
    const { start_date, end_date } = req.query

    const matchStage: any = {
      reason_id: 'unvoid',
    }

    if (start_date && end_date) {
      matchStage.trans_date = {
        $gte: start_date,
        $lte: end_date,
      }
    }

    const discountSummary = await TransactionModel.aggregate([
      { $match: matchStage },
      { $unwind: '$items' },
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

transactionRouter.get(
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

    const discountSummary = await TransactionModel.aggregate([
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

transactionRouter.get(
  '/void-transactions',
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

      const transactions = await TransactionModel.find(finalFilter)
      res.json(transactions)
    } catch (error) {
      console.error('Error fetching void transactions:', error)
      res.status(500).json({ message: 'Server error occurred.' })
    }
  })
)

transactionRouter.get(
  '/by-contact/:contact_id',
  asyncHandler(async (req: any, res: any) => {
    const contact_id = parseInt(req.params.contact_id, 10)
    if (isNaN(contact_id)) {
      return res.status(400).json({ message: 'Invalid contact_id' })
    }

    const posData = await TransactionModel.find({ contact_id: contact_id })

    if (posData && posData.length > 0) {
      res.json(posData)
    } else {
      res.status(404).json({ message: 'Transactions not found' })
    }
  })
)

transactionRouter.get(
  '/by-name/:name',
  asyncHandler(async (req: any, res: any) => {
    const name = decodeURIComponent(req.params.name)
    // console.log('Received name:', name)

    if (!name) {
      return res.status(400).json({ message: 'Invalid name' })
    }

    try {
      const posData = await TransactionModel.find({
        'items.name': name,
      })

      // console.log('Query result:', posData)

      if (posData && posData.length > 0) {
        res.json(posData)
      } else {
        res.status(404).json({ message: 'Transactions not found' })
      }
    } catch (error) {
      console.error('Error querying database:', error)
      res.status(500).json({ message: 'Server error' })
    }
  })
)

// transactionRouter.get(
//   '/filter',
//   asyncHandler(async (req: Request, res: Response) => {
//     const { trans_date, warehouse_id, contact_id } = req.query;

//     const filter: any = {};

//     if (trans_date) {
//       filter.trans_date = trans_date;
//     }
//     if (warehouse_id) {
//       filter.warehouse_id = Number(warehouse_id);
//     }
//     if (contact_id) {
//       filter.contact_id = Number(contact_id);
//     }

//     const transactions = await TransactionModel.find(filter);
//     res.json(transactions);
//   })
// );

transactionRouter.get(
  '/:ref_number',
  asyncHandler(async (req: Request, res: Response) => {
    const posData = await TransactionModel.find({
      ref_number: req.params.ref_number,
    })
    if (posData && posData.length > 0) {
      res.json(posData)
    } else {
      const posById = await TransactionModel.findById(req.params.ref_number)
      if (posById) {
        res.json(posById)
      } else {
        res.status(404).json({ message: 'Pos not found' })
      }
    }
  })
)

transactionRouter.post(
  '/',
  asyncHandler(async (req: any, res: any) => {
    const posData = req.body
    const idempotencyKey =
      req.headers['idempotency-key']?.toString() || uuidv4()

    try {
      // 1️⃣ Cek duplikasi di internal (pakai memo manual check)
      const existingTransaction = await TransactionModel.findOne({
        memo: posData.memo,
      })

      if (existingTransaction) {
        return res.status(400).json({
          success: false,
          message: 'Transaksi dengan memo ini sudah ada di internal',
          data: existingTransaction,
        })
      }

      // 2️⃣ Simpan ke internal dengan status pending
      const newTrans = await TransactionModel.create({
        ...posData,
        sync_status: 'pending',
        idempotency_key: idempotencyKey,
      })

      // 3️⃣ Response sukses
      return res.status(201).json({
        success: true,
        message:
          'Transaksi berhasil disimpan (internal). Worker akan sync ke eksternal',
        data: newTrans,
      })
    } catch (err: any) {
      console.error('[transactionRouter] gagal simpan internal:', err)

      // 🔹 Handle duplikat key error (Mongo error code 11000)
      if (err.code === 11000) {
        return res.status(400).json({
          success: false,
          message: `Transaksi dengan ${Object.keys(
            err.keyValue
          )} = ${Object.values(err.keyValue)} sudah ada`,
        })
      }

      return res.status(500).json({
        success: false,
        message: err?.message || 'Terjadi error saat simpan transaksi',
      })
    }
  })
)

transactionRouter.get(
  '/',
  asyncHandler(async (req: any, res: any) => {
    const { warehouseId, startDate, endDate, filterBy } = req.query

    // Validasi warehouseId jika ada
    if (warehouseId && isNaN(Number(warehouseId))) {
      return res.status(400).json({ message: 'Invalid warehouseId' })
    }

    const today = dayjs().format('YYYY-MM-DD')
    const formattedStartDate = startDate
      ? dayjs(startDate).format('YYYY-MM-DD')
      : today
    const formattedEndDate = endDate
      ? dayjs(endDate).format('YYYY-MM-DD')
      : today

    if (formattedStartDate > formattedEndDate) {
      return res.status(400).json({ message: 'Invalid date range' })
    }

    const numericWarehouseId = warehouseId ? Number(warehouseId) : null
    let transactions = []

    try {
      // Jika filter khusus witholdings
      if (filterBy === 'witholdings') {
        // Query awal: hanya ambil transaksi yang punya witholdings dalam range
        const baseFilter = {
          ...(numericWarehouseId && { warehouse_id: numericWarehouseId }),
          witholdings: {
            $elemMatch: {
              trans_date: {
                $gte: formattedStartDate,
                $lte: formattedEndDate,
              },
            },
          },
        }

        const allTransactions = await TransactionModel.find(baseFilter)

        // Filter manual: hanya ambil witholdings yg cocok
        transactions = allTransactions
          .map((trx) => {
            const filteredWitholdings = trx.witholdings?.filter((item: any) => {
              return (
                item.trans_date >= formattedStartDate &&
                item.trans_date <= formattedEndDate
              )
            })

            if (filteredWitholdings?.length > 0) {
              return {
                ...trx.toObject(),
                witholdings: filteredWitholdings,
              }
            }

            return null
          })
          .filter(Boolean) // hapus transaksi yang tidak punya witholdings valid
      } else {
        // Default: filter langsung pakai trans_date utama
        const baseFilter = {
          ...(numericWarehouseId && { warehouse_id: numericWarehouseId }),
          trans_date: {
            $gte: formattedStartDate,
            $lte: formattedEndDate,
          },
        }

        transactions = await TransactionModel.find(baseFilter)
      }

      res.json(transactions)
    } catch (error) {
      console.error('Error querying transactions:', error)
      res.status(500).json({ message: 'Server error occurred.' })
    }
  })
)

transactionRouter.get(
  '/witholdings',
  asyncHandler(async (req: any, res: any) => {
    const { warehouseId, startDate, endDate } = req.query

    const today = dayjs().format('YYYY-MM-DD')
    const formattedStartDate = startDate
      ? dayjs(startDate).startOf('day')
      : dayjs(today).startOf('day')
    const formattedEndDate = endDate
      ? dayjs(endDate).endOf('day')
      : dayjs(today).endOf('day')

    if (formattedStartDate.isAfter(formattedEndDate)) {
      return res.status(400).json({ message: 'Invalid date range' })
    }

    try {
      const numericWarehouseId = warehouseId ? Number(warehouseId) : null

      const match: any = {}
      if (numericWarehouseId && numericWarehouseId !== 2) {
        match['warehouses.warehouse_id'] = numericWarehouseId
      }

      const transactions = await TransactionModel.find(match).lean()

      const allWitholdings = transactions.flatMap((tx) => {
        return (tx.witholdings || []).map((w) => ({
          ...w,
          ref_number: tx.ref_number,
          transaction_id: tx._id,
          warehouse_id: tx.warehouses?.[0]?.warehouse_id ?? null,
          reason_id: tx.reason_id,
        }))
      })

      const filtered = allWitholdings.filter((w) => {
        const transDate = dayjs(w.trans_date)
        return (
          !transDate.isBefore(formattedStartDate) &&
          !transDate.isAfter(formattedEndDate)
        )
      })

      res.json(filtered)
    } catch (error: any) {
      console.error('💥 Error querying transactions:', error)
      res
        .status(500)
        .json({ message: error.message || 'Server error occurred' })
    }
  })
)

//ORIGINAL ROUTER OG PATH /
// transactionRouter.get('/', asyncHandler(async (req: any, res: any) => {
//   const { warehouseId, startDate, endDate } = req.query;

//   const todayDate = dayjs().format('YYYY-MM-DD');
//   const formattedStartDate = startDate
//     ? dayjs(startDate).format('YYYY-MM-DD')
//     : todayDate;
//   const formattedEndDate = endDate
//     ? dayjs(endDate).format('YYYY-MM-DD')
//     : todayDate;

//   if (formattedStartDate > formattedEndDate) {
//     return res.status(400).json({ message: 'Invalid date range' });
//   }

//   const witholdingsDateFilter = {
//     witholdings: {
//       $elemMatch: {
//         trans_date: {
//           $gte: formattedStartDate,
//           $lte: formattedEndDate,
//         },
//       },
//     },
//   };

//   let transactions;

//   if (warehouseId && !isNaN(Number(warehouseId))) {
//     const numericWarehouseId = Number(warehouseId);

//     if (numericWarehouseId === 2) {
//       transactions = await TransactionModel.find(witholdingsDateFilter);
//     } else {
//       transactions = await TransactionModel.find({
//         warehouse_id: numericWarehouseId,
//         ...witholdingsDateFilter,
//       });
//     }
//   } else {
//     transactions = await TransactionModel.find(witholdingsDateFilter);
//   }

//   res.json(transactions);
// }));

transactionRouter.put(
  '/by-id/:ref_number',
  asyncHandler(async (req: any, res: any) => {
    const transaction = await TransactionModel.findOne({
      ref_number: req.params.ref_number,
    })

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' })
    }

    if (req.body.id) {
      transaction.id = req.body.id
    }

    if (Array.isArray(req.body.items) && req.body.items.length > 0) {
      transaction.items = transaction.items.map((item) => {
        // cocokan payload kence database
        const updatedItem = req.body.items.find(
          (i: any) => i.finance_account_id === item.finance_account_id
        )

        if (updatedItem) {
          // update isi items isik data bru
          return { ...item, id: updatedItem.id }
        }

        return item
      })

      // Simpan jok database
      const updatedTransaction = await transaction.save()

      res.json(updatedTransaction)
    }
  })
)
type Witholding = {
  _id: string // Properti _id harus ada
  down_payment: number
  status: number
  witholding_account_id?: number
  witholding_amount?: number
  witholding_percent?: number
  trans_date?: string
  name?: string
  via?: string
}
transactionRouter.put(
  '/by-memo/:memo',
  asyncHandler(async (req: any, res: any) => {
    // Cari transaksi berdasarkan memo
    const transaction = await TransactionModel.findOne({
      memo: req.params.memo,
    })

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' })
    }

    // Perbarui ID transaksi jika tersedia dalam body request
    if (req.body.id) {
      // console.log('Updating ID:', req.body.id)
      transaction.id = req.body.id
    }
    if (req.body.amount) {
      // console.log('Updating amount:', req.body.amount)
      transaction.amount = req.body.amount
    }

    // Perbarui due jika ada
    if (req.body.due) {
      // console.log('Updating due:', req.body.due);
      transaction.due = req.body.due
    }

    // Perbarui item jika ada
    if (Array.isArray(req.body.items) && req.body.items.length > 0) {
      transaction.items = transaction.items.map((item) => {
        const updatedItem = req.body.items.find(
          (i: any) => i.finance_account_id === item.finance_account_id
        )

        if (updatedItem) {
          return {
            ...item,
            id: updatedItem.id,
            price: updatedItem.price,
            amount: updatedItem.amount,
            discount_amount: updatedItem.discount_amount,
          }
        }

        return item
      })
    }

    if (
      Array.isArray(req.body.witholdings) &&
      req.body.witholdings.length > 0
    ) {
      req.body.witholdings.forEach((updateWitholding: any) => {
        if (updateWitholding._id) {
          // Cari elemen berdasarkan _id
          const targetWitholding = transaction.witholdings.find(
            (witholding: any) =>
              witholding._id.toString() === updateWitholding._id
          )

          if (targetWitholding) {
            Object.assign(targetWitholding, {
              status: updateWitholding.status,
              witholding_account_id: updateWitholding.witholding_account_id,
              witholding_amount: updateWitholding.witholding_amount,
              witholding_percent: updateWitholding.witholding_percent,
              trans_date: updateWitholding.trans_date,
              name: updateWitholding.name,
              id: updateWitholding.id,
            })
          } else {
            console.log(
              `Skipping update: Witholding with _id ${updateWitholding._id} not found in transaction.`
            )
          }
        } else {
          console.log(
            'Skipping witholding update due to missing _id:',
            updateWitholding
          )
        }
      })
    } else {
      console.log('No witholding data received or witholdings array is empty.')
    }

    // Simpan perubahan ke database
    try {
      const updatedTransaction = await transaction.save()
      console.log('Transaction Updated:', updatedTransaction)

      // Kembalikan respon JSON
      res.json(updatedTransaction)
    } catch (err) {
      console.error('Error while saving updated transaction:', err)
      res.status(500).json({ message: 'Failed to update transaction.' })
    }
  })
)

transactionRouter.put(
  '/by-contact_id/:ref_number',
  asyncHandler(async (req: any, res: any) => {
    console.log('Ref Number in Request:', req.params.ref_number)

    const transaction = await TransactionModel.findOne({
      ref_number: req.params.ref_number,
    })

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' })
    }

    if (req.body.contact_id) transaction.contact_id = req.body.contact_id
    if (req.body.term_id) transaction.term_id = req.body.term_id
    if (req.body.trans_date) transaction.trans_date = req.body.trans_date
    if (req.body.due_date) transaction.due_date = req.body.due_date
    if (req.body.id) transaction.id = req.body.id

    if (Array.isArray(req.body.contacts) && req.body.contacts.length > 0) {
      transaction.contacts = req.body.contacts
    }
    if (Array.isArray(req.body.tages) && req.body.tages.length > 0) {
      transaction.tages = req.body.tages
    }
    const updatedTransaction = await transaction.save()
    return res.json(updatedTransaction)
  })
)
transactionRouter.put(
  '/full-update/:ref_number',
  asyncHandler(async (req: any, res: any) => {
    const transaction = await TransactionModel.findOne({
      ref_number: decodeURIComponent(req.params.ref_number), // aman untuk ref_number yang ada '/'
    })

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' })
    }

    // update witholdings jika ada
    if (req.body.witholdings && Array.isArray(req.body.witholdings)) {
      transaction.witholdings = req.body.witholdings
    }

    // update reason_id jika ada
    if (req.body.reason_id) {
      transaction.reason_id = req.body.reason_id
    }

    // **update due jika ada**
    if (typeof req.body.due !== 'undefined') {
      transaction.due = req.body.due
    }

    const updatedTransaction = await transaction.save()

    res.json(updatedTransaction)
  })
)

transactionRouter.delete(
  '/:ref_number/witholdings/:witholdingId',
  asyncHandler(async (req: Request, res: Response) => {
    console.log('Request params:', req.params)

    const { ref_number, witholdingId } = req.params
    const transaction = await TransactionModel.findOne({ ref_number })

    if (transaction) {
      console.log('Transaction found:', transaction)

      transaction.witholdings = transaction.witholdings.filter(
        (witholding: any) => witholding._id.toString() !== witholdingId
      )

      await transaction.save()
      console.log('Witholding removed successfully')
      res.json({ message: 'Witholding removed successfully' })
    } else {
      console.error('Transaction not found')
      res.status(404).json({ message: 'Transaction not found' })
    }
  })
)

transactionRouter.patch(
  '/:ref_number/witholding/:witholdingId',
  asyncHandler(async (req: any, res: any) => {
    const { ref_number, witholdingId } = req.params
    const { status } = req.body

    const transaction = await TransactionModel.findOne({
      ref_number,
      'witholdings._id': witholdingId,
    })

    if (!transaction) {
      return res
        .status(404)
        .json({ message: 'Transaction or witholding not found' })
    }

    const withholding = transaction.witholdings.find(
      (witholding: any) => witholding._id.toString() === witholdingId
    )

    if (!withholding) {
      return res.status(404).json({ message: 'Withholding not found' })
    }

    withholding.status = status // Update the percent

    await transaction.save()
    res.status(200).json({ message: 'Withholding updated successfully' })
  })
)

transactionRouter.get(
  '/by-warehouse/:warehouse_id',
  asyncHandler(async (req: any, res: any) => {
    const warehouse_id = parseInt(req.params.warehouse_id, 10)
    if (isNaN(warehouse_id)) {
      return res.status(400).json({ message: 'Invalid warehouse_id' })
    }

    const transactions = await TransactionModel.find({ warehouse_id })

    const result = transactions.map((trans: any) => {
      const totalPaid = trans.witholdings?.reduce(
        (sum: number, w: any) => sum + (w.down_payment || 0),
        0
      )
      const piutang = trans.amount - totalPaid
      return { ...trans.toObject(), piutang }
    })

    // filter piutang > 0
    const filtered = result.filter((trans: any) => trans.piutang > 0)

    // selalu return array, walau kosong
    res.json(filtered)
  })
)
transactionRouter.put(
  '/:ref_number/witholdings/:witholdingId',
  asyncHandler(async (req: any, res: any) => {
    const { ref_number, witholdingId } = req.params
    const { trans_date, down_payment, via } = req.body

    // Cek apakah ref_number dan witholdingId ada
    if (!ref_number || !witholdingId) {
      return res
        .status(400)
        .json({ message: 'Missing ref_number or witholdingId' })
    }

    // Cari transaksi berdasarkan ref_number
    const transaction = await TransactionModel.findOne({ ref_number })
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' })
    }

    // Cari witholding yang sesuai dengan witholdingId
    const witholding = transaction.witholdings.find(
      (item: any) => item._id.toString() === witholdingId
    )

    if (!witholding) {
      return res.status(404).json({ message: 'Witholding not found' })
    }

    // Update fields with new values
    witholding.trans_date = trans_date || witholding.trans_date
    witholding.down_payment = down_payment || witholding.down_payment
    witholding.via = via || witholding.via

    // Simpan transaksi yang sudah diperbarui
    await transaction.save()

    // Kirim kembali data transaksi yang sudah diperbarui
    res.json(transaction)
  })
)

transactionRouter.get(
  '/payments-by-warehouse-contact/:warehouse_id/:contact_id',
  asyncHandler(async (req: any, res: any) => {
    const warehouse_id = parseInt(req.params.warehouse_id, 10)
    const contact_id = parseInt(req.params.contact_id, 10)
    const { start_date, end_date } = req.query

    if (isNaN(warehouse_id) || isNaN(contact_id)) {
      return res
        .status(400)
        .json({ message: 'Invalid warehouse_id or contact_id' })
    }

    // parsing tanggal
    const dateFilter: any = {}
    if (start_date) dateFilter.$gte = start_date
    if (end_date) dateFilter.$lte = end_date

    // query dasar
    const query: any = { warehouse_id, contact_id }

    if (start_date || end_date) {
      query.trans_date = dateFilter
    }

    const transactions = await TransactionModel.find(query)

    // hitung total pembayaran (sum dari semua down_payment di witholdings)
    const totalPembayaran = transactions.reduce((sum: number, trans: any) => {
      const totalPaid = trans.witholdings?.reduce(
        (acc: number, w: any) => acc + (w.down_payment || 0),
        0
      )
      return sum + totalPaid
    }, 0)

    res.json({ totalPembayaran })
  })
)

transactionRouter.get(
  '/listpembayaran-by-warehouse-contact/:warehouse_id/:contact_id',
  asyncHandler(async (req: any, res: any) => {
    const warehouse_id = parseInt(req.params.warehouse_id, 10)
    const contact_id = parseInt(req.params.contact_id, 10)
    const { start_date, end_date } = req.query

    if (isNaN(warehouse_id) || isNaN(contact_id)) {
      return res
        .status(400)
        .json({ message: 'Invalid warehouse_id or contact_id' })
    }

    // parsing tanggal
    const dateFilter: any = {}
    if (start_date) dateFilter.$gte = start_date
    if (end_date) dateFilter.$lte = end_date

    // query dasar
    const query: any = { warehouse_id, contact_id }

    if (start_date || end_date) {
      query.trans_date = dateFilter
    }

    const transactions = await TransactionModel.find(query)

    // Kumpulkan semua pembayaran tanpa dijumlahkan
    const allPayments = transactions.flatMap((trans: any) => {
      return (
        trans.witholdings?.map((w: any) => ({
          transaction_id: trans._id,
          invoice: trans.id_kerja_sama,
          tanggal: trans.trans_date,
          down_payment: w.down_payment,
          metode: w.method,
        })) || []
      )
    })

    res.json(allPayments)
  })
)

export default transactionRouter
