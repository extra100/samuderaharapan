import React, { useEffect, useRef, useState } from 'react'
import {
  Table,
  Typography,
  Row,
  Col,
  Menu,
  Tag,
  Form,
  Input,
  Button,
  Select,
  DatePicker,
  Card,
  Dropdown,
  Space,
  Divider,
  message,
  Spin,
} from 'antd'
import {
  useAddTransactionMutation,
  useGetTransactionByIdQuery,
  useUpdateTransactionMutation,
} from '../../hooks/transactionHooks'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AiOutlinePrinter } from 'react-icons/ai'
import PosPrintKomponent from './PosPrintCok'
import moment from 'moment'
import dayjs from 'dayjs'
import { useFiac } from './Fiac'
import { saveToApiNextPayment } from './NextPayment'
import { useReactToPrint } from 'react-to-print'
import Receipt from './printNota'
import ReceiptJalan from './ReceiptJalan'
import { useIdInvoice } from './takeSingleInvoice'
import { useIdWarehouse } from './namaWarehouse'
import { useGetContactsQuery } from '../../hooks/contactHooks'
import { useGetAkunBanksQueryDb } from '../../hooks/akunBankHooks'
import { useGetWarehousesQuery } from '../../hooks/warehouseHooks'
import { NumericFormat } from 'react-number-format'

import type { Dayjs } from 'dayjs'
import { useVoidInvoice } from './voidInvoice'
// import { Transaction } from '../../types/Transaction'
import { useUnvoidInvoice } from './unvoidInvoice'
import { SaveReturnInvoice } from './returInvoice'
import { v4 as uuidv4 } from 'uuid'
import { useAddReturnMutation } from '../../hooks/returnHooks'
import SingleDate from '../SingleDate'
import { KirimEditKeKledo } from './KirimEditKeKledo'
import { useDeleteRetur } from './useDeleteRetur'

const { Title, Text } = Typography
const { Option } = Select
//
const Aneh: React.FC = () => {
  const [showButtons, setShowButtons] = useState(false)
  const currentDate = dayjs()
  const [startDate, setStartDate] = useState<Dayjs>(currentDate)
  const { deleteRetur } = useDeleteRetur()

  const handleStartDateChange = (date: Dayjs | null) => {
    if (date) {
      setStartDate(date)
    }
  }
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowButtons(true)
    }, 2000)

    return () => clearTimeout(timer)
  }, [])

  const updatePosMutation = useUpdateTransactionMutation()

  const { ref_number } = useParams<{ ref_number?: string }>()
  //
  const { data: allTransactions } = useGetTransactionByIdQuery(
    ref_number as string
  )
  const getPosDetail = allTransactions?.find(
    (transaction: any) => transaction.ref_number === ref_number
  )
  const idDariSDBEK = getPosDetail?.id

  const { data: contacts } = useGetContactsQuery()
  const { data: akunBanks } = useGetAkunBanksQueryDb()

  const { getIdAtInvoice } = useIdInvoice(ref_number || '')

  const invoiceId = getIdAtInvoice ? getIdAtInvoice.id : null

  const refNumber = getIdAtInvoice ? getIdAtInvoice.ref_number : null

  // const contactName = getPosDetail?.contacts?.[0]?.name
  const contactId = getPosDetail?.contacts?.[0]?.id
  const gudangName = getPosDetail?.warehouses?.[0]?.name
  const gudangId = getPosDetail?.warehouses?.[0]?.warehouse_id

  const tagName = getPosDetail?.tages?.map((tag: any) => tag.name) || []
  const tagId = getPosDetail?.tages?.map((tag: any) => tag.id) || []
  const finance_account_id =
    getPosDetail?.items?.map((item: any) => item.finance_account_id) || []
  const namaBarang = getPosDetail?.items?.map((item: any) => item.name) || []

  const qty = getPosDetail?.items?.[0]?.qty || null
  const price = getPosDetail?.items?.[0]?.price || null
  const memorandum = getPosDetail?.memo ?? 0

  const amount = getPosDetail?.amount ?? 0
  const warehouseNomor = getPosDetail?.warehouse_id ?? 0
  const status_id = getPosDetail?.status_id ?? 0
  const totalNotaAsli = getPosDetail?.amount ?? 0
  const refTransaksi = getPosDetail?.ref_number ?? 0
  const witholdings = getPosDetail?.witholdings || []
  const items = getPosDetail?.items || []
  const totalDownPayment = witholdings.reduce(
    (sum: number, witholding: any) => {
      return sum + (witholding.down_payment || 0)
    },
    0
  )

  const generateShortInvoiceId = (idOutlet: string): string => {
    const uuid = uuidv4()
    const last4OfUUID = uuid.substr(uuid.length - 4)
    const shortNumber = parseInt(last4OfUUID, 16) % 10000
    return `RT-${gudangId}-${String(shortNumber).padStart(4, '0')}`
  }

  useEffect(() => {
    if (gudangId) {
      const newRefNumber = generateShortInvoiceId(gudangId as any)
      setNewRefNomor(newRefNumber)
    }
  }, [gudangId]) // On
  const due = amount - totalDownPayment
  const totalDiscount = items.reduce((total: number, item: any) => {
    return total + (item.discount_amount || 0)
  }, 0)
  const subTotal = totalDiscount + amount

  const { fiAc } = useFiac()
  console.log('Finance Account:', fiAc)

  const [amountPaid, setAmountPaid] = useState<number | null>(null)
  const formatNumber = (num: number) => {
    return num.toLocaleString('en-US')
  }

  const handleAmountPaidChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value)

    if (!isNaN(value) && value <= due) {
      setAmountPaid(value)
    } else {
      alert('Jumlah bayar tidak boleh melebihi total tagihan')
    }
  }

  const [contactName, setContactName] = useState<string>('Unknown Contact')

  useEffect(() => {
    if (allTransactions && contacts) {
      const contactId = getPosDetail?.contacts?.[0]?.id
      const contact = contacts.find((c: any) => c.id === contactId)
      if (contact) {
        setContactName(contact.name)
      }
    }
  }, [allTransactions, contacts])
  const { idWarehouse } = useIdWarehouse()

  const [selectedBank, setSelectedBank] = useState<any | null>(null)
  console.log('Selected Bank:', selectedBank)

  const today = dayjs().format('DD-MM-YYYY')
  const { saveReturn } = SaveReturnInvoice()
  const simpanReturn = useAddReturnMutation()
  const { editDataKelod } = KirimEditKeKledo()
  const navigate = useNavigate()

  // const handleFormSubmit = async (values: any) => {
  //   const accountMap = fiAc?.children?.reduce((map: any, warehouse: any) => {
  //     map[warehouse.name] = warehouse.id
  //     return map
  //   }, {})
  //   if (refNumber) {
  //     const invoiceData = {
  //       jalur: 'returning',
  //       ref_transaksi: newRefNomor,
  //       id: idDariSDBEK,

  //       trans_date: dayjs().format('YYYY-MM-DD'),

  //       withholdings: [
  //         {
  //           witholding_account_id: bankAccountId || bankAccountId,
  //           name: selectedBank || bankAccountName,
  //           down_payment: amountPaid || 0,
  //           witholding_percent: 0,
  //           witholding_amount: hutang,
  //         },
  //       ],
  //     }

  //     const existingInvoice = allTransactions?.find(
  //       (transaction) => transaction.ref_number === refNumber
  //     )

  //     if (existingInvoice) {
  //       const updatedWithholdings = [...existingInvoice.witholdings]

  //       const updatedInvoice = {
  //         ...existingInvoice,
  //         jalur: invoiceData.jalur,
  //         id: idDariSDBEK,
  //         trans_date: dayjs().format('YYYY-MM-DD'),

  //         witholdings: updatedWithholdings,
  //         ref_transaksi: invoiceData.ref_transaksi,
  //       }
  //     } else {
  //       console.error('Invoice with ref_number not found:', refNumber)
  //     }
  //   } else {
  //     console.error('No valid ref_number found.')
  //   }

  //   const payload = {
  //     trans_date: dayjs().format('YYYY-MM-DD'),

  //     contact_id: contactId,
  //     status_id: status_id,
  //     include_tax: 0,
  //     ref_transaksi: refTransaksi,
  //     ref_number: newRefNomor,
  //     memo: refTransaksi,
  //     attachment: [],
  //     business_tran_id: idDariSDBEK,
  //     items:
  //       getPosDetail?.items?.map((item: any, index: any) => ({
  //         finance_account_id: item.finance_account_id,
  //         tax_id: '',
  //         desc: '',
  //         qty_transaksi: item.qty,
  //         qty: transferQty[index] || 0,
  //         price: item.price,
  //         amount: item.amount,
  //         price_after_tax: 0,
  //         amount_after_tax: 0,
  //         // unit_id: 2,
  //       })) || [],
  //   }

  //   let idFromResponse: number | null = null
  //   let businessTranIdFromResponse: number | null = null

  //   try {
  //     const response = await saveReturn(payload as any)

  //     if (!response?.success) {
  //       message.error(response?.message || 'Gagal menyimpan pembayaran')
  //       return
  //     }

  //     console.log('Payment saved successfully:', response)

  //     idFromResponse = response.data.id
  //     businessTranIdFromResponse = response.data.business_tran_id
  //   } catch (error: any) {
  //     console.error('Error saving payment:', error)
  //     message.error(
  //       error?.message || 'Terjadi kesalahan saat menyimpan pembayaran'
  //     )
  //     return
  //   }

  //   const simpanQty = {
  //     id: idFromResponse,

  //     trans_date: dayjs().format('YYYY-MM-DD'),
  //     trans_time: dayjs().format('HH:mm:ss'),
  //     deskripsi: 'Pembayaran Hutang',
  //     due_date: selectedDates,
  //     contact_id: contactId,
  //     status_id: status_id,
  //     include_tax: 0,
  //     ref_transaksi: refTransaksi,
  //     ref_number: newRefNomor,
  //     memo: refTransaksi,
  //     attachment: [],
  //     business_tran_id: idDariSDBEK,
  //     witholding_account_id: bankAccountId || bankAccountId,
  //     witholding_amount: hutang,
  //     witholding_percent: 0,
  //     warehouse_id: warehouseNomor,
  //     externalId: businessTranIdFromResponse,
  //     term_id: 2,
  //     due: 3,
  //     unique_id: 3,
  //     reason_id: 3,
  //     down_payment: hutang || 0,
  //     amount: hutang || 0,
  //     jalur: 'returning',
  //     items:
  //       getPosDetail?.items?.map((item: any, index: any) => ({
  //         finance_account_id: item.finance_account_id,
  //         tax_id: '',
  //         desc: '',
  //         qty_transaksi: item.qty,
  //         qty: transferQty[index] || 0,
  //         name: namaBarang[index] || 0,
  //         amount: totalNilaiPerItem[index] || 0,
  //         discount_amount: aaaDiskon[index] || 0,
  //         price: item.price,
  //         discount_percent: 0,
  //         price_after_tax: 0,
  //         amount_after_tax: 0,
  //         qty_update: 0,
  //         // id: ......,
  //       })) || [],
  //     withholdings: [
  //       {
  //         witholding_account_id: bankAccountId || bankAccountId,
  //         name: selectedBank || bankAccountName,
  //         down_payment: amountPaid || 0,
  //         witholding_percent: 0,
  //         witholding_amount: hutang,
  //       },
  //     ],
  //   }

  //   try {
  //     const responseQty = await simpanReturn.mutateAsync(simpanQty as any)
  //     if (hutang === 0) {
  //       navigate(`/detailkledo/${memorandum}`)
  //     } else {
  //       navigate(`/pembayaranretur/${memorandum}/${selectedDates}`)
  //     }
  //   } catch (error: any) {
  //     console.error('Error saving qty return:', error)
  //     message.error(
  //       error?.message || 'Terjadi kesalahan saat menyimpan qty return'
  //     )
  //   }
  // }
  const handleFormSubmit = async (values: any) => {
    const accountMap = fiAc?.children?.reduce((map: any, warehouse: any) => {
      map[warehouse.name] = warehouse.id
      return map
    }, {})

    if (refNumber) {
      const existingInvoice = allTransactions?.find(
        (transaction) => transaction.ref_number === refNumber
      )

      if (existingInvoice) {
        const updatedWithholdings = [...existingInvoice.witholdings]
        const updatedInvoice = {
          ...existingInvoice,
          jalur: 'returning',
          trans_date: dayjs().format('YYYY-MM-DD'),
          witholdings: updatedWithholdings,
          ref_transaksi: newRefNomor,
        }
      } else {
        console.error('Invoice with ref_number not found:', refNumber)
      }
    } else {
      console.error('No valid ref_number found.')
    }

    const payload = {
      trans_date: dayjs().format('YYYY-MM-DD'),
      contact_id: contactId,
      status_id: status_id,
      include_tax: 0,
      ref_transaksi: refTransaksi,
      ref_number: newRefNomor,
      memo: refTransaksi,
      attachment: [],
      business_tran_id: idDariSDBEK,
      items:
        getPosDetail?.items?.map((item: any, index: any) => ({
          finance_account_id: item.finance_account_id,
          tax_id: '',
          desc: '',
          qty_transaksi: item.qty,
          qty: transferQty[index] || 0,
          price: item.price,
          amount: item.amount,
          price_after_tax: 0,
          amount_after_tax: 0,
        })) || [],
    }

    let idFromResponse: number | null = null
    let businessTranIdFromResponse: number | null = null
    let responseItems: any[] = []

    try {
      const response = await saveReturn(payload as any)

      if (!response?.success) {
        message.error(response?.message || 'Gagal menyimpan pembayaran')
        return
      }

      idFromResponse = response.data.id
      businessTranIdFromResponse = response.data.business_tran_id
      responseItems = response.data.items || []
    } catch (error: any) {
      console.error('Error saving payment:', error)
      message.error(
        error?.message || 'Terjadi kesalahan saat menyimpan pembayaran'
      )
      return
    }

    const simpanQty = {
      id: idFromResponse,
      trans_date: dayjs().format('YYYY-MM-DD'),
      trans_time: dayjs().format('HH:mm:ss'),
      deskripsi: 'Pembayaran Hutang',
      due_date: selectedDates,
      contact_id: contactId,
      status_id: status_id,
      include_tax: 0,
      ref_transaksi: refTransaksi,
      ref_number: newRefNomor,
      memo: refTransaksi,
      attachment: [],
      business_tran_id: idDariSDBEK,
      witholding_account_id: bankAccountId || bankAccountId,
      witholding_amount: hutang,
      witholding_percent: 0,
      warehouse_id: warehouseNomor,
      externalId: idDariSDBEK,
      term_id: 2,
      due: 3,
      unique_id: 3,
      reason_id: 3,
      down_payment: hutang || 0,
      amount: hutang || 0,
      jalur: 'returning',
      items:
        getPosDetail?.items?.map((item: any, index: any) => ({
          id: responseItems[index]?.id || null, // ID dari response saveReturn
          finance_account_id: item.finance_account_id,
          tax_id: '',
          desc: '',
          qty_transaksi: item.qty,
          qty: transferQty[index] || 0,
          name: namaBarang[index] || 0,
          amount: totalNilaiPerItem[index] || 0,
          discount_amount: aaaDiskon[index] || 0,
          price: item.price,
          discount_percent: 0,
          price_after_tax: 0,
          amount_after_tax: 0,
          qty_update: 0,
        })) || [],
      withholdings: [
        {
          witholding_account_id: bankAccountId || bankAccountId,
          name: selectedBank || bankAccountName,
          down_payment: amountPaid || 0,
          witholding_percent: 0,
          witholding_amount: hutang,
        },
      ],
    }

    try {
      const responseQty = await simpanReturn.mutateAsync(simpanQty as any)

      if (hutang === 0) {
        navigate(`/detailkledo/${memorandum}`)
      } else {
        navigate(`/pembayaranretur/${memorandum}/${selectedDates}`)
      }
    } catch (error: any) {
      console.error('Error saving qty return:', error)
      message.error(
        error?.message || 'Terjadi kesalahan saat menyimpan qty return'
      )

      // 🚨 Rollback jika simpanReturn gagal
      if (idFromResponse) {
        try {
          await deleteRetur(idFromResponse as any)
          console.log(`Rollback berhasil: retur ${idFromResponse} dihapus`)
        } catch (rollbackError) {
          console.error('Gagal rollback retur:', rollbackError)
        }
      }
    }
  }

  const printNota = useRef<HTMLDivElement>(null)

  const printNotaHandler = useReactToPrint({
    content: () => printNota.current,
  })

  const printSuratJalan = useRef<HTMLDivElement>(null)

  const printSuratJalanHandler = useReactToPrint({
    content: () => printSuratJalan.current,
  })

  const akunBank = useGetAkunBanksQueryDb()

  const tele = akunBank?.data

  const matchingTele = tele?.find((item) => {
    const nameParts = item.name.split('_')
    return nameParts[1] === gudangName
  })

  const [bankAccountName, setBankAccountName] = useState<string | null>(null)
  const [bankAccountId, setBankAccountId] = useState<string | null>(null)
  const [warehouseName, setWarehouseName] = useState<string | null>(null)
  const { data: gudangdb } = useGetWarehousesQuery()

  const getWarehouseName = () => {
    if (!gudangdb || !gudangId) return null

    const selectedWarehouse = gudangdb.find(
      (warehouse: { id: number; name: string }) =>
        warehouse.id === Number(gudangId)
    )
    return selectedWarehouse ? selectedWarehouse.name : null
  }

  useEffect(() => {
    const name = getWarehouseName()
    setWarehouseName(name)
    if (name) {
    }
  }, [gudangdb, gudangId])
  const getBankAccountName = () => {
    if (!akunBanks || !warehouseName) return null
    const matchingBankAccount = akunBanks.find((bank: { name: string }) => {
      const parts = bank.name.split(' ')
      return parts[2] === warehouseName.split(' ')[0] // atau lakukan normalisasi
    })
    console.log('Matching Bank Account name:', matchingBankAccount?.name)
    return matchingBankAccount ? matchingBankAccount.name : null
  }
  useEffect(() => {
    const name = getBankAccountName()
    setBankAccountName(name)
  }, [warehouseName, akunBanks])

  const getBankAccountId = () => {
    if (!akunBanks || !warehouseName) return null

    const matchingBankAccount = akunBanks.find(
      (bank: { name: string; id: number }) => {
        const parts = bank.name.split(' ')
        return parts[2] === warehouseName.split(' ')[0]
      }
    )
    console.log('Matching Bank Account id:', matchingBankAccount?.id)

    return matchingBankAccount ? matchingBankAccount.id : null
  }
  const matchingName = matchingTele?.name
  useEffect(() => {
    if (bankAccountName) {
      setSelectedBank(bankAccountName)
    }
  }, [bankAccountName])

  useEffect(() => {
    const id = getBankAccountId()
    setBankAccountId(id as any)
  }, [warehouseName, akunBanks])

  const [newRefNomor, setNewRefNomor] = useState('')

  const [subTotalReturn, setSubTotalReturn] = useState(0)
  const [transferQty, setTransferQty] = useState<number[]>([])
  const [totalNilaiPerItem, setTotalNilaiPerItem] = useState<number[]>([])

  const [aaaDiskon, setAaaDiskon] = useState<number[]>([])
  // const [totalDownPayment, setTotalDownPayment] = useState(0);
  const [hutang, setHutang] = useState(0)

  const [totalSetelahDiskon, setTotalSetelahDiskon] = useState(0)

  const handleTransferQtyChange = (
    value: number,
    index: number,
    hargaYangDipakai: number,
    nilai_diskon_manual: number
  ) => {
    setTransferQty((prev) => {
      const updated = [...prev]
      updated[index] = value
      return updated
    })

    setTotalNilaiPerItem((prev) => {
      const updated = [...prev]
      updated[index] = value * hargaYangDipakai // harga sudah diskon atau tidak, sesuai displayPrice
      return updated
    })

    setAaaDiskon((prev) => {
      const updated = [...prev]
      updated[index] = value * nilai_diskon_manual // DISKON PER QTY! (Qty x nilai_diskon_manual)
      return updated
    })
  }

  useEffect(() => {
    const subtotal = totalNilaiPerItem.reduce(
      (acc, curr) => acc + (curr || 0),
      0
    )
    const totalDiskon = aaaDiskon.reduce((acc, curr) => acc + (curr || 0), 0)
    const totalSetelahDiskon = subtotal

    setSubTotalReturn(subtotal)
    setTotalSetelahDiskon(totalSetelahDiskon)

    const totalPembayaran = subtotal + totalDownPayment

    let uangDikembalikan = 0

    if (totalPembayaran > totalNotaAsli) {
      uangDikembalikan = totalPembayaran - totalNotaAsli
    }
    setHutang(uangDikembalikan)
  }, [totalNilaiPerItem, aaaDiskon, totalDownPayment])

  const [isDiscountVisible, setIsDiscountVisible] = useState<boolean>(true)
  // const [selectedDates, setSelectedDates] = useState<string>()
  const [selectedDates, setSelectedDates] = useState<string>(
    dayjs().format('YYYY-MM-DD')
  )

  console.log('Selected Dates:', selectedDates)

  const handleDateRangeSave = (startDate: string) => {
    setSelectedDates(startDate)
  }
  const formatDate = (dateString: any) => {
    const [day, month, year] = dateString.split('-')
    return `${year}-${month}-${day}`
  }

  const columns = [
    {
      title: 'Nu',
      key: 'no',
      align: 'center',
      render: (_: any, __: any, index: number) => (
        <div style={{ textAlign: 'center' }}>{index + 1}</div>
      ),
    },
    {
      title: 'Barang',
      dataIndex: 'name',
      key: 'name',
      align: 'center',
      render: (name: string) => (
        <div style={{ textAlign: 'left' }}>
          {name !== undefined ? name : ''}
        </div>
      ),
    },

    {
      title: 'Qty',
      dataIndex: 'qty',
      key: 'qty',
      align: 'center',
      render: (qty: number) => (
        <div style={{ textAlign: 'center' }}>
          {qty !== undefined ? qty : '0'}
        </div>
      ),
    },
    isDiscountVisible && {
      title: 'Discount',
      dataIndex: 'discount_percent',
      key: 'discount_percent',
      align: 'center',
      render: (discount_percent: number) => (
        <div style={{ textAlign: 'right' }}>
          {discount_percent !== undefined
            ? `${discount_percent.toLocaleString()}%`
            : '0%'}
        </div>
      ),
    },

    {
      title: 'Umum 2',
      key: 'original_price',
      align: 'center',
      render: (_: any, record: { price: number; discount_percent: number }) => {
        const { price, discount_percent } = record
        const originalPrice =
          discount_percent !== undefined && discount_percent > 0
            ? price / (1 - discount_percent / 100)
            : price

        return (
          <div style={{ textAlign: 'right' }}>
            {originalPrice !== undefined
              ? `${Math.round(originalPrice).toLocaleString()}`
              : 'Rp 0'}
          </div>
        )
      },
    },

    {
      title: 'Harga',
      key: 'price',
      align: 'center',
      render: (
        _: any,
        record: { price: number; nilai_diskon_manual: number }
      ) => {
        const { price, nilai_diskon_manual } = record

        const displayPrice = price - (nilai_diskon_manual || 0) // <= DIKURANGI, bukan pilih salah satu

        return (
          <div style={{ textAlign: 'right' }}>
            {displayPrice !== undefined
              ? `${Math.round(displayPrice).toLocaleString()}`
              : 'Rp 0'}
          </div>
        )
      },
    },

    {
      title: 'Qty Retur',
      dataIndex: 'transferQty',
      key: 'transferQty',
      render: (text: string, record: any, index: number) => {
        const { price, nilai_diskon_manual } = record

        const hargaYangDipakai = price - (nilai_diskon_manual || 0) // << HARGA DIKURANGI DISKON

        return (
          <Input
            type="number"
            value={transferQty[index] || 0}
            onChange={(e) =>
              handleTransferQtyChange(
                Number(e.target.value),
                index,
                hargaYangDipakai, // Harga yang sudah dikurangi diskon
                nilai_diskon_manual || 0
              )
            }
          />
        )
      },
    },

    {
      title: 'Total',
      dataIndex: 'amount',
      key: 'amount',
      align: 'center',
      render: (_: string, record: any, index: number) => {
        const transferQuantity = Number(transferQty[index] || 0)
        const price = Number(record.price || 0)
        const nilaiDiskonManual = Number(record.nilai_diskon_manual || 0)

        const hargaSatuan = price - (nilaiDiskonManual || 0)

        const total = transferQuantity * hargaSatuan

        return (
          <div style={{ textAlign: 'right' }}>
            {total > 0 ? `${Math.round(total).toLocaleString()}` : 'Rp 0'}
          </div>
        )
      },
    },
  ].filter(Boolean)

  return (
    <div style={{ padding: '20px' }}>
      <Card
        title={
          <Row align="middle" justify="space-between">
            <Button onClick={() => setIsDiscountVisible((prev) => !prev)}>
              Toggle Discount Column
            </Button>
            <Col>
              {getPosDetail?.status_id === 1 && (
                <Tag color="red">Belum Dibayar</Tag>
              )}
              {getPosDetail?.status_id === 2 && (
                <Tag color="orange">Dibayar Sebagian</Tag>
              )}
              {getPosDetail?.status_id === 3 && <Tag color="green">Lunas</Tag>}
              {getPosDetail?.status_id === undefined && (
                <Title level={5}>Detail Tagihan</Title>
              )}
            </Col>

            <Col>
              {showButtons && ( // Conditionally render the buttons after 2 seconds
                <>
                  <div>
                    <button onClick={printNotaHandler}>Print Nota</button>
                    <div style={{ display: 'none' }}>
                      <Receipt ref={printNota} />
                    </div>
                  </div>

                  <div>
                    <button onClick={printSuratJalanHandler}>
                      Print Surat Jalan
                    </button>
                    <div style={{ display: 'none' }}>
                      <ReceiptJalan ref={printSuratJalan} />
                    </div>
                  </div>
                </>
              )}
            </Col>
          </Row>
        }
        bordered
      >
        {/* Transaction Details */}
        <Row>
          <Col span={12}>
            <div style={{ marginBottom: '0px' }}>
              <Text strong>Pelanggan:</Text>
            </div>
            <Title level={5} style={{ marginBottom: 0 }}>
              {contactName}
            </Title>
          </Col>
          <Col span={12}>
            <div style={{ marginBottom: '0px' }}>
              <Text strong>NOMOR:</Text>
            </div>
            {/* <Title level={5}>{getPosDetail?.ref_number || []}</Title> */}
            <Title level={5}>{newRefNomor}</Title>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <div style={{ marginBottom: '0px' }}>
              <Text strong>Tgl. Transaksi:</Text>
            </div>
            <Title level={5}>{getPosDetail?.trans_date || []}</Title>
          </Col>
          <Col span={12}>
            <div style={{ marginBottom: '0px' }}>
              <Text strong>Tgl. Jatuh Tempo:</Text>
            </div>
            <Title level={5}>{getPosDetail?.due_date || []}</Title>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <div style={{ marginBottom: '0px' }}>
              <Text strong>Gudang:</Text>
            </div>
            <Title level={5}>{gudangName}</Title>
          </Col>
          <Col span={12}>
            <div style={{ marginBottom: '0px' }}>
              <Text strong>Tag:</Text>
            </div>
            <Title level={5}>{tagName}</Title>
          </Col>
        </Row>
      </Card>

      {/* Transaction Table */}
      <Table
        dataSource={getPosDetail?.items || []}
        columns={columns as any}
        pagination={false}
        rowKey="_id"
        style={{ marginTop: '20px' }}
      />

      <div
        style={{
          padding: '24px',
          backgroundColor: '#fff',
          borderRadius: '8px',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        }}
      >
        <Row gutter={16}>
          <Col span={12}></Col>
          <Col span={12}>
            <Row>
              <Col span={12} style={{ textAlign: 'right' }}>
                <Text strong>Sub Total</Text>
              </Col>
              <Col span={12} style={{ textAlign: 'right' }}>
                <Text strong>{formatNumber(subTotalReturn)}</Text>
              </Col>
            </Row>
            <Row style={{ marginTop: '8px' }}>
              <Col span={12} style={{ textAlign: 'right' }}>
                <Text strong>Nilai Nota</Text>
              </Col>
              <Col span={12} style={{ textAlign: 'right' }}>
                <Text strong>{formatNumber(totalNotaAsli)}</Text>
              </Col>
            </Row>
            <Row style={{ marginTop: '8px' }}>
              <Col span={12} style={{ textAlign: 'right' }}>
                <Text strong>Total setelah diskon</Text>
              </Col>
              <Col span={12} style={{ textAlign: 'right' }}>
                <Text strong>{formatNumber(subTotalReturn)}</Text>
              </Col>
            </Row>
            <Row style={{ marginTop: '8px' }}>
              <Col span={12} style={{ textAlign: 'right' }}>
                <Title level={4}>Total</Title>
              </Col>
              <Col span={12} style={{ textAlign: 'right' }}>
                <Title level={4}>{formatNumber(subTotalReturn)}</Title>
              </Col>
            </Row>
            <Divider style={{ margin: '16px 0' }} />
            <>
              {witholdings
                .filter((witholding: any) => witholding.down_payment > 0)
                .map((witholding: any, index: number) => (
                  <Row key={index} style={{ marginTop: '8px' }}>
                    <Col span={12} style={{ textAlign: 'left' }}>
                      <Text strong>{witholding.name}</Text>
                    </Col>
                    <Col span={12} style={{ textAlign: 'right' }}>
                      <Text strong>
                        {formatNumber(witholding.down_payment)}
                      </Text>
                    </Col>
                  </Row>
                ))}
            </>

            <Row style={{ marginTop: '8px' }}>
              <Col span={12} style={{ textAlign: 'right' }}>
                <Text strong style={{ fontSize: '20px' }}>
                  {' '}
                  Jumlah Hutang
                </Text>
              </Col>
              <Col span={12} style={{ textAlign: 'right' }}>
                <Text strong style={{ fontSize: '20px' }}>
                  {' '}
                  {formatNumber(hutang)}
                </Text>
              </Col>
            </Row>
          </Col>
        </Row>
      </div>
      <Card title="" style={{ marginTop: '20px' }}>
        <Form layout="vertical" onFinish={handleFormSubmit}>
          <Row gutter={16}>
            <Col span={12}>
              <span
                style={{
                  // ...labelStyle,
                  fontSize: '16px',

                  cursor: 'pointer',
                }}
                // onClick={handleSetAmountPaid}
              ></span>
              <span
                style={{
                  // ...labelColonStyle,
                  fontSize: '16px',
                }}
              ></span>

              <NumericFormat
                placeholder="Nilai Pembayaran"
                disabled
                value={hutang as any}
                thousandSeparator="."
                decimalSeparator=","
                decimalScale={2}
                allowNegative={false}
                onValueChange={(values) => {
                  const { floatValue } = values
                  setAmountPaid(floatValue || 0)
                }}
                customInput={Input}
                max={due}
                style={{
                  width: '100%',
                  textAlign: 'right',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  color: '#007BFF',
                }}
              />
            </Col>

            <Col span={12}>
              <Form.Item>
                {/* <SingleDate
                  onChange={(dates) => {
                    setSelectedDates(dates)
                  }}
                  onSave={handleDateRangeSave}
                /> */}
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Select
                showSearch
                placeholder="Pilih bank"
                value={selectedBank}
                disabled
                onChange={(value) => setSelectedBank(value)}
                style={{ width: '100%' }}
                optionFilterProp="children"
                filterOption={(input: any, option: any) =>
                  option?.children
                    ?.toString()
                    .toLowerCase()
                    .includes(input.toLowerCase())
                }
              >
                {akunBanks?.map((e) => (
                  <Select.Option key={e.id} value={e.name}>
                    {e.name}
                  </Select.Option>
                ))}
              </Select>
            </Col>
            <Col span={12}>
              <Form.Item name="catatan">
                <Input placeholder="Catatan" />
              </Form.Item>
            </Col>
          </Row>
          <Row justify="end">
            <Col>
              <Button type="primary" htmlType="submit">
                Simpan Retur
              </Button>
            </Col>
          </Row>
        </Form>
      </Card>
    </div>
  )
}

export default Aneh
