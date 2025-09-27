import express, { Request, Response, NextFunction } from 'express'
import expressAsyncHandler from 'express-async-handler'
import { SupplierModel } from '../models/SupplierModel'


const supplierRouter = express.Router()

supplierRouter.post(
  '/',
  expressAsyncHandler(async (req, res) => {
    const posData = req.body

    const justPos = await SupplierModel.create(posData)
    res.status(201).json(justPos)
  })
)


supplierRouter.get(
  '/',
  expressAsyncHandler(async (req, res) => {
    try {
      const akunBanks = await SupplierModel.find()
      res.json(akunBanks)
    } catch (error) {
      console.error('Server Error:', error)
      res.status(500).json({ message: 'Internal Server Error' })
    }
  })
)


export default supplierRouter
