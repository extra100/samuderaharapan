import express, { Request, Response, NextFunction } from 'express'
import axios from 'axios'
import NodeCache from 'node-cache'
import { HOST } from '../config'
import expressAsyncHandler from 'express-async-handler'

import TOKEN from '../token'
import asyncHandler from 'express-async-handler'
import { PelangganModel } from '../models/PelangganModel'
import { WarehousesGetDb } from '../models/warehousesDb'

const pelangganRouter = express.Router()

pelangganRouter.get(
  '/',
  asyncHandler(async (req: any, res: any) => {
    const { contactId } = req.query

    // Validasi `contactId`
    if (!contactId || isNaN(Number(contactId))) {
      return res.status(400).json({ message: 'Invalid contactId' })
    }

    try {
      const numericcontactId = Number(contactId)

      // Query transaksi berdasarkan `contactId` saja
      const pelanggans = await PelangganModel.find({
        id: numericcontactId,
      })

      // Mengembalikan hasil
      res.json(pelanggans)
    } catch (error) {
      console.error('Error querying pelanggans:', error)
      res.status(500).json({ message: 'Server error occurred.' })
    }
  })
)

const cache = new NodeCache({ stdTTL: 10000000000000000 })

const fetchPelanggans = async (page: number, perPage: number) => {
  try {
    const response = await axios.get(
      `${HOST}/finance/contacts?page=${page}&per_page=${perPage}`,
      {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
        },
      }
    )

    if (response.status !== 200) {
      throw new Error('Failed to fetch pelanggans')
    }

    const rawData = response.data.data.data
    const filteredData: any[] = rawData.map((item: any) => ({
      id: item.id,
      name: item.name,
      phone: item.phone || '-', // Set a default if missing
      address: item.address || '-', // Set a default if missing
      group_id: item.group_id ?? 0,
      group: item.group
        ? { id: item.group.id, name: item.group.name }
        : undefined,
    }))
    console.log({ filteredData })

    return {
      data: filteredData,
      total: response.data.data.total,
    }
  } catch (error) {
    console.error('Error fetching pelanggans by page:', error)
    throw new Error('Failed to fetch pelanggans by page')
  }
}

const fetchAllPelanggans = async (perPage: number): Promise<any[]> => {
  const cachedData = cache.get<any[]>('allPelangganes')
  if (cachedData) {
    console.log('Fetching data from cache...')
    return cachedData
  }

  let allPelangganes: any[] = []
  const page = 1

  const firstPageData = await fetchPelanggans(page, perPage)
  const totalPelanggans = firstPageData.total
  allPelangganes = firstPageData.data
  const totalPages = Math.ceil(totalPelanggans / perPage)

  const batchSize = 5
  for (let i = 2; i <= totalPages; i += batchSize) {
    const requests = []
    for (let j = i; j < i + batchSize && j <= totalPages; j++) {
      requests.push(fetchPelanggans(j, perPage))
    }

    const results = await Promise.all(requests)
    results.forEach((result) => {
      allPelangganes = allPelangganes.concat(result.data)
    })
  }

  cache.set('allPelangganes', allPelangganes)
  console.log('Data cached successfully.')

  return allPelangganes
}
pelangganRouter.post(
  '/',
  expressAsyncHandler(async (req: any, res: any) => {
    try {
      const outlets = await WarehousesGetDb.find()

      const matchedOutlet = outlets.find((o) => {
        return (
          req.body.group?.name &&
          o.name.trim().toLowerCase() ===
            req.body.group.name.trim().toLowerCase()
        )
      })

      console.log({ matchedOutlet })
      const posData = {
        id: req.body.id,
        name: req.body.name,
        phone: req.body.phone || '-',
        address: req.body.address || '-',
        group_id: req.body.group_id ?? 0,
        type_id: req.body.type_id ?? 0,
        id_outlet: matchedOutlet ? matchedOutlet.id : null,
        outlet_name: matchedOutlet ? matchedOutlet.name : null,
        group: req.body.group
          ? { id: req.body.group.id, name: req.body.group.name }
          : undefined,
      }
      if (!posData.id_outlet || !posData.outlet_name) {
        return res
          .status(400)
          .json({ message: 'Outlet not found or group.name invalid' })
      }

      const justPos = await PelangganModel.create(posData)
      res.status(201).json(justPos)
    } catch (error) {
      console.error('Error creating contact:', error)
      res.status(500).json({ message: 'Error creating contact', error })
    }
  })
)

// pelangganRouter.get(
//   '/pelanggans',
//   async (req: Request, res: Response, next: NextFunction) => {
//     try {
//       const perPage = parseInt(req.query.per_page as string) || 15

//       const allPelangganes = await fetchAllPelanggans(perPage)

//       res.json({
//         success: true,
//         data: allPelangganes,
//         meta: {
//           total: allPelangganes.length,
//         },
//       })
//     } catch (error) {
//       console.error('Error fetching all pelanggans:', error)
//       res.status(500).json({ error: 'Internal Server Error' })
//     }
//   }
// )
pelangganRouter.put(
  '/:edi',
  asyncHandler(async (req: Request, res: Response) => {
    const { _id, id, name, group_id, group, address, phone } = req.body

    const cumaDisiniUsaha = await PelangganModel.findById(req.params.edi)

    if (cumaDisiniUsaha) {
      cumaDisiniUsaha._id = _id || cumaDisiniUsaha._id
      cumaDisiniUsaha.id = id || cumaDisiniUsaha.id
      cumaDisiniUsaha.name = name || cumaDisiniUsaha.name
      cumaDisiniUsaha.group_id = group_id || cumaDisiniUsaha.group_id
      cumaDisiniUsaha.address = address || cumaDisiniUsaha.address
      cumaDisiniUsaha.phone = phone || cumaDisiniUsaha.phone

      // Handle nested group updates
      cumaDisiniUsaha.group = {
        id: group?.id || cumaDisiniUsaha.group?.id,
        name: group?.name || cumaDisiniUsaha.group?.name,
      }

      const updateBarang = await cumaDisiniUsaha.save()
      res.json(updateBarang)
    } else {
      res.status(404).json({ message: 'Pelanggan not found' })
    }
  })
)

export default pelangganRouter
