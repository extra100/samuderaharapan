import express, { Request, Response, NextFunction } from 'express'

import NodeCache from 'node-cache'
import expressAsyncHandler from 'express-async-handler'
import asyncHandler from 'express-async-handler'
import { BiayaModel } from '../models/BiayaModel'

const akunBanLengkapkRouter = express.Router()

akunBanLengkapkRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    try {
      const biayas = await BiayaModel.find()
      res.json(biayas)
    } catch (error) {
      console.error('Server Error:', error)
      res.status(500).json({ message: 'Internal Server Error' })
    }
  })
)
akunBanLengkapkRouter.get(
  '/by-bank/:id',
  asyncHandler(async (req: any, res: any) => {
    const id = parseInt(req.params.id, 10)
    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid id' })
    }

    const result = await BiayaModel.find({ id }) // pakai model sesuai collection

    if (!result || result.length === 0) {
      return res.status(404).json({ message: 'Data tidak ditemukan' })
    }

    res.json(result)
  })
)

akunBanLengkapkRouter.get(
  '/finance-category/14',
  asyncHandler(async (req, res) => {
    try {
      const biayas = await BiayaModel.find({ finance_account_category_id: 14 })
      res.json(biayas)
    } catch (error) {
      console.error('Server Error:', error)
      res.status(500).json({ message: 'Internal Server Error' })
    }
  })
)
akunBanLengkapkRouter.get(
  '/finance-category/1',
  asyncHandler(async (req, res) => {
    try {
      const biayas = await BiayaModel.find({ finance_account_category_id: 1 })
      res.json(biayas)
    } catch (error) {
      console.error('Server Error:', error)
      res.status(500).json({ message: 'Internal Server Error' })
    }
  })
)

const cache = new NodeCache({ stdTTL: 10000000000000000 })

akunBanLengkapkRouter.post(
  '/',
  expressAsyncHandler(async (req, res) => {
    const posData = req.body

    const justPos = await BiayaModel.create(posData)
    res.status(201).json(justPos)
  })
)

export default akunBanLengkapkRouter
