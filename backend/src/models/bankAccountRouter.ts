import express, { Request, Response, NextFunction } from 'express'
import expressAsyncHandler from 'express-async-handler'
import { BankAccountSuggestionModel } from './BankAccountSuggestionModel'


const bankAccountRouter = express.Router()

bankAccountRouter.post(
  '/',
  expressAsyncHandler(async (req, res) => {
    const posData = req.body

    const justPos = await BankAccountSuggestionModel.create(posData)
    res.status(201).json(justPos)
  })
)


bankAccountRouter.get(
  '/',
  expressAsyncHandler(async (req, res) => {
    try {
      const akunBanks = await BankAccountSuggestionModel.find()
      res.json(akunBanks)
    } catch (error) {
      console.error('Server Error:', error)
      res.status(500).json({ message: 'Internal Server Error' })
    }
  })
)


export default bankAccountRouter
