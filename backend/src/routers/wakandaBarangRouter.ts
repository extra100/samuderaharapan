import express, { Request, Response, NextFunction } from 'express'
import axios from 'axios'
import NodeCache from 'node-cache'
import { HOST } from '../config'
import expressAsyncHandler from 'express-async-handler'

import TOKEN from '../token'
import asyncHandler from 'express-async-handler'
import { WakandaBarangModel } from '../models/WakandaBarangModel'
export interface Unit {
  id: number
  name: string
}

export interface WakandaBarang {
  id: number
  name: string
  id_outlet: number
  qty: number
  price: number
 
  unit?: Unit
  pos_product_category_id: number
}
const wakandaBarangRouter = express.Router()

wakandaBarangRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    try {
      const wakandabarangs = await WakandaBarangModel.find()
      res.json(wakandabarangs)
    } catch (error) {
      console.error('Server Error:', error)
      res.status(500).json({ message: 'Internal Server Error' })
    }
  })
)

wakandaBarangRouter.get(
    '/outlet/:id_outlet',
    asyncHandler(async (req: any, res: any) => {
      try {
        const id_outlet = Number(req.params.id_outlet)
  
        if (isNaN(id_outlet)) {
          return res.status(400).json({ message: 'id_outlet harus berupa angka' })
        }
  
        const wakandabarangs = await WakandaBarangModel.find({ id_outlet })
        res.json(wakandabarangs)
      } catch (error) {
        console.error('Server Error:', error)
        res.status(500).json({ message: 'Internal Server Error' })
      }
    })
  )
    //PARAM ID OUTLET DENGAN QTY YANG LEBIH BESAR DARI 0

wakandaBarangRouter.get(
    '/outlet/:id_outlet/qty',
    asyncHandler(async (req: any, res: any) => {
      try {
        const id_outlet = Number(req.params.id_outlet)
  
        if (isNaN(id_outlet)) {
          return res.status(400).json({ message: 'id_outlet harus berupa angka' })
        }
  
        // Fetch data dengan qty > 0
        const wakandabarangs = await WakandaBarangModel.find({ 
          id_outlet,
          stok: { $gt: 0 } // hanya barang yang qty > 0
        })
  
        res.json(wakandabarangs)
      } catch (error) {
        console.error('Server Error:', error)
        res.status(500).json({ message: 'Internal Server Error' })
      }
    })
  )
// Tambahkan parameter id (id barang)
wakandaBarangRouter.get(
  '/outlet/:id_outlet/qty/:id',
  asyncHandler(async (req: any, res: any) => {
    try {
      const id_outlet = Number(req.params.id_outlet)
      const id_barang = req.params.id.split(',').map(Number)

      if (isNaN(id_outlet)) {
        return res.status(400).json({ message: 'id_outlet harus berupa angka' })
      }

      // Filter berdasarkan id_outlet dan id (array) + stok > 0
      const wakandabarangs = await WakandaBarangModel.find({
        id_outlet,
        id: { $in: id_barang },
        qty: { $gt: 0 },
      })

      res.json(wakandabarangs)
    } catch (error) {
      console.error('Server Error:', error)
      res.status(500).json({ message: 'Internal Server Error' })
    }
  })
)


  
const cache = new NodeCache({ stdTTL: 10000000000000000 })

const fetchBarangs = async (page: number, perPage: number) => {
  try {
    const response = await axios.get(
      `${HOST}/finance/products?page=${page}&per_page=${perPage}`,
      {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
        },
      }
    )

    if (response.status !== 200) {
      throw new Error('Failed to fetch wakandabarangs')
    }

    const rawData = response.data.data.data
    const filteredData: WakandaBarang[] = rawData.map((item: any) => ({
      id: item.id,
      id_outlet: item.id_outlet,
      qty: item.qty,
      name: item.name,
      price: item.price,
      pos_product_category_id: item.pos_product_category_id,
      unit: item.unit
        ? {
            id: item.unit.id,
            name: item.unit.name,
          }
        : { id: 0, name: 'Unknown' },
    }))
    return {
      data: filteredData,
      total: response.data.data.total,
    }
  } catch (error) {
    console.error('Error fetching wakandabarangs by page:', error)
    throw new Error('Failed to fetch wakandabarangs by page')
  }
}

const fetchAllBarangs = async (perPage: number): Promise<WakandaBarang[]> => {
  const cachedData = cache.get<WakandaBarang[]>('allwakandabarangs')
  if (cachedData) {
    console.log('Fetching data from cache...')
    return cachedData
  }

  let allwakandabarangs: WakandaBarang[] = []
  const page = 1

  const firstPageData = await fetchBarangs(page, perPage)
  const totalBarangs = firstPageData.total
  allwakandabarangs = firstPageData.data
  const totalPages = Math.ceil(totalBarangs / perPage)

  const batchSize = 5
  for (let i = 2; i <= totalPages; i += batchSize) {
    const requests = []
    for (let j = i; j < i + batchSize && j <= totalPages; j++) {
      requests.push(fetchBarangs(j, perPage))
    }

    const results = await Promise.all(requests)
    results.forEach((result) => {
      allwakandabarangs = allwakandabarangs.concat(result.data)
    })
  }

  cache.set('allwakandabarangs', allwakandabarangs)
  console.log('Data cached successfully.')

  return allwakandabarangs
}
wakandaBarangRouter.post(
  '/',
  expressAsyncHandler(async (req, res) => {
    const posData = req.body

    const justPos = await WakandaBarangModel.create(posData)
    res.status(201).json(justPos)
  })
)

wakandaBarangRouter.get(
  '/wakandabarangs',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const perPage = parseInt(req.query.per_page as string) || 15

      const allwakandabarangs = await fetchAllBarangs(perPage)

      res.json({
        success: true,
        data: allwakandabarangs,
        meta: {
          total: allwakandabarangs.length,
        },
      })
    } catch (error) {
      console.error('Error fetching all wakandabarangs:', error)
      res.status(500).json({ error: 'Internal Server Error' })
    }
  }
)
wakandaBarangRouter.put(
    '/:id', // hanya pakai _id MongoDB
    asyncHandler(async (req: any, res: any) => {
      try {
        const _id = req.params.id
        const updateData = req.body
  
        const updated = await WakandaBarangModel.findByIdAndUpdate(
          _id,
          { $set: updateData },
          { new: true }
        )
  
        if (!updated) {
          return res.status(404).json({ message: 'Data tidak ditemukan' })
        }
  
        res.json(updated)
      } catch (error) {
        console.error('Server Error:', error)
        res.status(500).json({ message: 'Internal Server Error' })
      }
    })
  )
  
  
export default wakandaBarangRouter
