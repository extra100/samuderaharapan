import express, { Request, Response } from 'express'
import asyncHandler from 'express-async-handler'
import { BarangModel } from '../models/barangModel'

export const barangRouter = express.Router()

barangRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    try {
      const barangs = await BarangModel.find()
      res.json(barangs)
    } catch (error) {
      console.error('Server Error:', error)
      res.status(500).json({ message: 'Internal Server Error' })
    }
  })
)

barangRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    try {
      const productData = req.body
      delete productData._id

      const newProduct = await BarangModel.create(productData)
      res.status(201).json(newProduct)
    } catch (error) {
      console.error('Server Error:', error)
      res.status(500).json({ message: 'Internal Server Error' })
    }
  })
)
barangRouter.put(
  '/:edi',
  asyncHandler(async (req: Request, res: Response) => {
    const {
      _id,
      id,
      name,
      code,
      price,
      pos_product_category_id,
      hpp,
      min_qty_sold,
      hpp_wow,
      limit_stok,
      id_outlet,
    } = req.body

    const cumaDisiniUsaha = await BarangModel.findById(req.params.edi)

    if (cumaDisiniUsaha) {
      cumaDisiniUsaha._id = _id || cumaDisiniUsaha._id

      cumaDisiniUsaha.id = id || cumaDisiniUsaha.id
      cumaDisiniUsaha.name = name || cumaDisiniUsaha.name
      cumaDisiniUsaha.code = code || cumaDisiniUsaha.code
      cumaDisiniUsaha.price = price || cumaDisiniUsaha.price
      cumaDisiniUsaha.hpp = hpp || cumaDisiniUsaha.hpp
      cumaDisiniUsaha.min_qty_sold =
        min_qty_sold || cumaDisiniUsaha.min_qty_sold
      // cumaDisiniUsaha.limit_stok = limit_stok || cumaDisiniUsaha.limit_stok
      if (limit_stok !== undefined) cumaDisiniUsaha.limit_stok = limit_stok
      if (id_outlet !== undefined) {
        // Pastikan selalu array
        cumaDisiniUsaha.id_outlet = Array.isArray(id_outlet)
          ? id_outlet
          : [id_outlet]
      }

      cumaDisiniUsaha.pos_product_category_id =
        pos_product_category_id || cumaDisiniUsaha.pos_product_category_id
      cumaDisiniUsaha.hpp_wow = hpp_wow || cumaDisiniUsaha.hpp_wow

      const updateBarang = await cumaDisiniUsaha.save()
      res.json(updateBarang)
    } else {
      res.status(404).json({ message: 'Usaha not found' })
    }
  })
)
