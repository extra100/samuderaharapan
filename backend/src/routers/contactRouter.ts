import express, { Request, Response } from 'express'
import asyncHandler from 'express-async-handler'
import { ContactModel } from '../models/contactModel'

export const contactRouter = express.Router()

// Get contacts by type_id = 1 (Supplier), optional filter warehouse
contactRouter.get(
  '/type1',
  asyncHandler(async (req, res) => {
    try {
      const warehouseId = req.query.warehouseId
      const query: any = { type_id: 1 }

      if (warehouseId) {
        query.id_outlet = warehouseId // ganti sesuai field di DB
      }

      const contacts = await ContactModel.find(query)
      res.json(contacts)
    } catch (error) {
      console.error('Server Error:', error)
      res.status(500).json({ message: 'Internal Server Error' })
    }
  })
)
// type2
contactRouter.get(
  '/type2',
  asyncHandler(async (req, res) => {
    const warehouseId = req.query.warehouseId
    const query: any = { type_id: 2 }
    if (warehouseId) query.id_outlet = warehouseId
    const contacts = await ContactModel.find(query)
    res.json(contacts)
  })
)

// type3
contactRouter.get(
  '/type3',
  asyncHandler(async (req, res) => {
    const warehouseId = req.query.warehouseId
    const query: any = { type_id: 3 }
    if (warehouseId) query.id_outlet = warehouseId
    const contacts = await ContactModel.find(query)
    res.json(contacts)
  })
)

contactRouter.get(
  '/filter-by-outlet',
  asyncHandler(async (req: any, res: any) => {
    try {
      const { outlet_name } = req.query
      if (!outlet_name) {
        return res
          .status(400)
          .json({ message: 'Parameter outlet_name wajib diberikan.' })
      }

      const filteredContacts = await ContactModel.find({ outlet_name })
      res.json(filteredContacts)
    } catch (error) {
      console.error('Server Error:', error)
      res.status(500).json({ message: 'Internal Server Error' })
    }
  })
)

contactRouter.get(
  '/',
  asyncHandler(async (req: any, res: any) => {
    const { contactId } = req.query

    if (!contactId || isNaN(Number(contactId))) {
      return res.status(400).json({ message: 'Invalid contactId' })
    }

    try {
      const numericcontactId = Number(contactId)
      const pelanggans = await ContactModel.find({ id: numericcontactId })
      res.json(pelanggans)
    } catch (error) {
      console.error('Error querying pelanggans:', error)
      res.status(500).json({ message: 'Server error occurred.' })
    }
  })
)

// GET all contacts
contactRouter.get(
  '/all',
  asyncHandler(async (req, res) => {
    const contacts = await ContactModel.find()
    res.json(contacts)
  })
)

// POST create contact
contactRouter.post(
  '/',
  asyncHandler(async (req: any, res: any) => {
    const posData = {
      id: req.body.id,
      name: req.body.name,
      group_id: req.body.group_id,
      id_outlet: req.body.id_outlet,
      type_id: req.body.type_id,
      phone: req.body.phone || '-',
      address: req.body.address || '-',
      country_id: req.body.country_id ?? null,
      province_id: req.body.province_id ?? null,
      city_id: req.body.city_id ?? null,
      village_id: req.body.village_id ?? null,
      district_id: req.body.district_id ?? null,
      outlet_name: req.body.outlet_name || null,
      salutation_id: req.body.salutation_id ?? null,
      company: req.body.company ?? null,
      birthday: req.body.birthday ?? null,
      email: req.body.email ?? null,
      finance_contact_emails: req.body.finance_contact_emails ?? [],
      npwp: req.body.npwp ?? null,
      shipping_addresses: req.body.shipping_addresses ?? [],
      group: req.body.group
        ? { id: req.body.group.id, name: req.body.group.name }
        : undefined,
    }

    try {
      const newContact = await ContactModel.create(posData)
      res.status(201).json(newContact)
    } catch (error) {
      console.error('Error creating contact:', error)
      res.status(500).json({ message: 'Error creating contact', error })
    }
  })
)
