import express, { Request, Response } from 'express'
import asyncHandler from 'express-async-handler'
import { TypeKontakModel } from '../models/typeKontakModel'

export const TypeKontakRouter = express.Router()

TypeKontakRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    try {
      const tags = await TypeKontakModel.find()
      res.json(tags)
    } catch (error) {
      console.error('Server Error:', error)
      res.status(500).json({ message: 'Internal Server Error' })
    }
  })
)
TypeKontakRouter.get(
  '/:die',
  asyncHandler(async (req: Request, res: Response) => {
    const angene = await TypeKontakModel.findById(req.params.die)
    if (angene) {
      res.json(angene)
    } else {
      res.status(404).json({ message: 'Satuan not found' })
    }
  })
)

TypeKontakRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const beudoang = req.body
    delete beudoang._id
    const justSatuan = await TypeKontakModel.create(beudoang)
    res.status(201).json(justSatuan)
  })
)

TypeKontakRouter.put(
  '/:eid',
  asyncHandler(async (req: Request, res: Response) => {
    const { id, type_kontak } = req.body

    const onlyHereSsatuan = await TypeKontakModel.findById(req.params.eid)

    if (onlyHereSsatuan) {
      onlyHereSsatuan.id = id || onlyHereSsatuan.id
      onlyHereSsatuan.type_kontak = type_kontak || onlyHereSsatuan.type_kontak

      const updatedSatuan = await onlyHereSsatuan.save()
      res.json(updatedSatuan)
    } else {
      res.status(404).json({ message: 'Satuan not found' })
    }
  })
)

TypeKontakRouter.delete(
  '/:idol',
  asyncHandler(async (req, res) => {
    const teneDwang = await TypeKontakModel.findByIdAndDelete(req.params.idol)
    if (teneDwang) {
      res.json({ message: 'Satuan deleted successfully' })
    } else {
      res.status(404).json({ message: 'Satuan Not Found' })
    }
  })
)

export default TypeKontakRouter
