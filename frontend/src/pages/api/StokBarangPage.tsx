import React, { useState, useEffect, useContext, useRef } from 'react'
import {
  Select,
  Badge,
  Table,
  Form,
  Collapse,
  Row,
  Col,
  Typography,
  DatePicker,
  message,
  Switch,
  Spin,
  Radio,
  Checkbox,
  Menu,
} from 'antd'
import { Dropdown, Button } from 'antd'
import { SettingOutlined } from '@ant-design/icons'
import { useStokBarang } from './StokBarang'
import { useStockBarangSemuaOutlet } from './useStockBarangSemuaOutlet'
import { useIdWarehouse } from './namaWarehouse'
import { useIdNamaBarang } from './NamaBarang'
import Input from 'antd/es/input/Input'
import DateRange from '../DateRange'
import TextArea from 'antd/es/input/TextArea'

import { useIdNamaTag } from './NamaTag'
import { useIdContact } from './NamaContact'
import { useFiac } from './Fiac'
import { SaveApi } from './SaveApi'
import { v4 as uuidv4 } from 'uuid'
import {
  useAddTransactionMutation,
  useGetNextRefNumberQuery,
} from '../../hooks/transactionHooks'
import { Navigate } from 'react-router-dom'
import { useGetBarangsQuery } from '../../hooks/barangHooks'
import {
  useGetContactsQuery,
  useGetFilteredContactsByOutletQuery,
} from '../../hooks/contactHooks'
import { saveToApiNextPayment } from './NextPayment'
import { useNavigate } from 'react-router-dom'
import { useWarehouseStock } from './fetchSemuaStok'
import UserContext from '../../contexts/UserContext'
import NumberFormat, {
  NumberFormatBase,
  NumericFormat,
} from 'react-number-format'
import { useGetWarehousesQuery } from '../../hooks/warehouseHooks'
import { useGetTagsQueryDb } from '../../hooks/tagHooks'
import { AnyRecord } from 'dns'
import { useGetAkunBanksQueryDb } from '../../hooks/akunBankHooks'
import { DeleteOutlined } from '@ant-design/icons'
import { useGetoutletsQuery } from '../../hooks/outletHooks'
import {
  useGetControlQuery,
  useUpdateControlMutation,
} from '../../hooks/controlHooks'
import { useGetPelanggansQueryDb } from '../../hooks/pelangganHooks'
import dayjs from 'dayjs'

const { Option } = Select
const { Title, Text } = Typography
import { TakePiutangToPerContactStatusIdAndMemoMny } from './TakePiutangToPerContactStatusIdAndMemoMny'
import { useCachedBarangsQuery } from '../../hooks/barangLocalStorageHooks'
import { useGetWakandaBarangsQuery } from '../../hooks/wakandaBarangHooks'
import { Alert } from 'antd'
import { configConsumerProps } from 'antd/es/config-provider'
import { useVoidInvoice } from './voidInvoice'

const StockSelectorTable = () => {
  const { voidInvoice, voidLoading, voidError, voidSuccess } = useVoidInvoice()

  const [loadingSpinner, setLoadingSpinner] = useState(false) // State untuk spinner

  const { Panel } = Collapse
  const navigate = useNavigate()

  const { dataStokBarang, fetchStokBarang } = useStokBarang()

  const [selectedWarehouseId, setSelectedWarehouseId] = useState<any | null>(
    null
  )
  // console.log({ selectedWarehouseId })
  const [selectedWarehouse, setSelectedWarehouse] = useState<any>(undefined)
  const [selectedDates, setSelectedDates] = useState<[string, string]>(['', ''])
  // console.log({ selectedDates })
  const formattedDate = dayjs(selectedDates[0], 'DD-MM-YYYY').format(
    'YYYY-MM-DD'
  )
  // console.log({ formattedDate })
  const [selectedDate, setSelectedDate] = useState<string | undefined>()
  const { warehouseStock, stokLoading } = useWarehouseStock(
    formattedDate,
    selectedWarehouseId
  )
  const userContext = useContext(UserContext)
  const { user } = userContext || {}

  const { idaDataBarang } = useIdNamaBarang()
  // console.log({ idaDataBarang })
  // const { data: barangs } = useGetBarangsQuery()
  // const { data: barangs } = useCachedBarangsQuery()
  const { data: barangs, refetch, isFetching } = useCachedBarangsQuery()
  const { data: wakandabarangs } = useGetWakandaBarangsQuery()
  // console.log({ barangs })
  const [selected, setSelected] = useState<'CASH' | 'TRANSFER' | null>(null)

  const handleChange = (value: 'CASH' | 'TRANSFER') => {
    setSelected(value)
  }

  const { data: gudangdb } = useGetWarehousesQuery()
  const { data: lastNota } = useGetNextRefNumberQuery(selectedWarehouseId)
  console.log({ lastNota })
  const { data: akunBanks } = useGetAkunBanksQueryDb()
  // console.log({ akunBanks })

  const { data: tagDb } = useGetTagsQueryDb()

  const { idWarehouse } = useIdWarehouse()

  // const { idContact } = useIdContact('')
  const [warehouseName, setWarehouseName] = useState<string | null>(null)
  // console.log({ warehouseName })

  const { data: contacts } = useGetFilteredContactsByOutletQuery(
    warehouseName as any
  )
  // console.log({ contacts })
  const { data: controllings } = useGetControlQuery()
  const { saveInvoiceData } = SaveApi()

  // //
  // const { loading, takedueanContactStatusIdandMemoMny } =
  //   TakePiutangToPerContactStatusIdAndMemoMny('MNY', '2', warehouseName as any)

  const getWarehouseName = () => {
    if (!gudangdb || !selectedWarehouseId) return null

    const selectedWarehouse = gudangdb.find(
      (warehouse: { id: number; name: string }) =>
        warehouse.id === Number(selectedWarehouseId)
    )
    return selectedWarehouse ? selectedWarehouse.name : null
  }
  const { data: contactssss } = useGetFilteredContactsByOutletQuery(
    warehouseName as any
  )

  const firstGroupId = contactssss?.[0]?.group_id || null
  // console.log({ firstGroupId })
  // console.log({ contactssss })

  // console.log({warehouseName})
  useEffect(() => {
    const name = getWarehouseName()
    setWarehouseName(name)
    if (name) {
    }
  }, [gudangdb, selectedWarehouseId])

  const [tagName, setTagName] = useState<string[] | null>(null)

  const [bankAccountName, setBankAccountName] = useState<string | null>(null)

  const [bankAccountId, setBankAccountId] = useState<string | null>(null)

  const getTagName = () => {
    if (!tagDb || !warehouseName) return null
    const matchingTags = tagDb.filter(
      (tag: { name: string }) => tag.name === warehouseName
    )
    return matchingTags.length > 0 ? matchingTags.map((tag) => tag.name) : null
  }

  useEffect(() => {
    const names = getTagName()
    setTagName(names)
  }, [warehouseName, tagDb])

  const tagId = tagName
    ? tagDb?.filter((tag) => tagName.includes(tag.name)).map((tag) => tag.id)
    : null

  const getBankAccountName = () => {
    if (!akunBanks || !warehouseName) return null

    const matchingBankAccount = akunBanks.find((bank: { name: string }) => {
      const parts = bank.name.split(' ')
      return parts[2] === warehouseName.split(' ')[0] // atau lakukan normalisasi
    })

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

    return matchingBankAccount ? matchingBankAccount.id : null
  }
  const [isLoading, setIsLoading] = useState(false)
  //loading
  useEffect(() => {
    const id = getBankAccountId()
    console.log({ id })
    setBankAccountId(id as any)
  }, [warehouseName, akunBanks])
  const addPosMutation = useAddTransactionMutation()

  const [productQuantities, setProductQuantities] = useState<{
    [key: string]: any
  }>({})

  const [selectedFinanceAccountIds, setSelectedFinanceAccountIds] = useState<
    any[]
  >([])

  useEffect(() => {
    if (user) {
      setSelectedWarehouseId(user.id_outlet)
    }
  }, [user])
  // Ambil data dari localStorage
  const [dataSource, setDataSource] = useState<any[]>([])
  // console.log({ dataSource })

  const saveDataToLocalStorage = (data: any[]) => {
    localStorage.setItem('userData', JSON.stringify(data))
  }

  // const generateShortInvoiceId = (idOutlet: string): string => {
  //   const uuid = uuidv4()
  //   const timestamp = Date.now()
  //   const last4OfUUID = uuid.substr(uuid.length - 4)
  //   const shortNumber = parseInt(last4OfUUID, 16) % 10000

  //   return `IBO-${idOutlet}-${timestamp}-${String(shortNumber).padStart(
  //     5,
  //     '0'
  //   )}`
  // }

  const generateShortInvoiceId = (
    idOutlet: string,
    lastRefNumber?: string
  ): string => {
    if (!lastRefNumber) {
      // default kalau belum ada transaksi di outlet
      return `IBO-${idOutlet}-1`
    }

    // format existing: IBO-{idOutlet}-{increment}
    const parts = lastRefNumber.split('-')
    const lastIncrement = parseInt(parts[2], 10) || 0
    const newIncrement = lastIncrement + 1

    return `IBO-${idOutlet}-${newIncrement}`
  }

  const isButtonDisabled = (record: any) => {
    if (!barangs) return false

    const barang = barangs.find((b: any) => b.id === record.finance_account_id)
    if (!barang) return false

    const hpp = Number(barang.hpp || 0)
    const hargaSetelahDiskon = Number(record.harga_setelah_diskon || 0)

    return hargaSetelahDiskon <= hpp
  }

  useEffect(() => {
    if (user) {
      setSelectedWarehouseId(user.id_outlet)

      const newRefNumber = generateShortInvoiceId(user.id_outlet)
      setRefNumber(newRefNumber)
    }
  }, [user])
  const [refNumber, setRefNumber] = useState<string>('')
  // console.log({ refNumber })
  const saveRefNumberToLocalStorage = (refNumber: string) => {
    const storedInvoices = localStorage.getItem('refNumbers')
    const invoices = storedInvoices ? JSON.parse(storedInvoices) : []
    invoices.push(refNumber)
    localStorage.setItem('refNumbers', JSON.stringify(invoices))
  }

  const [selectedContact, setSelectedContact] = useState<number | null>(null)

  useEffect(() => {
    if (selectedFinanceAccountIds.length > 0 && selectedWarehouseId !== null) {
      selectedFinanceAccountIds.forEach((productId: any) => {
        fetchStokBarang(productId, Number(selectedWarehouseId))
      })
    }
  }, [selectedFinanceAccountIds, selectedWarehouseId])

  const [selectedProductStocks, setSelectedProductStocks] = useState<any[]>([])

  useEffect(() => {
    if (warehouseStock && selectedFinanceAccountIds.length > 0) {
      const newQuantities: Record<number, number> = {}
      const newSelectedStocks: number[] = []
      warehouseStock.forEach((stockItem: any) => {
        const productId = stockItem.id
        const qty = stockItem.stock
        if (
          productId !== undefined &&
          qty !== undefined &&
          selectedFinanceAccountIds.includes(productId)
        ) {
          newQuantities[productId] = qty
          newSelectedStocks.push(qty)
        }
      })
      setProductQuantities(newQuantities)
      setSelectedProductStocks(newSelectedStocks)
    }
  }, [warehouseStock, selectedFinanceAccountIds, selectedWarehouseId])

  const customDisplayRender = (value: any) => {
    return ''
  }

  const handleProductChange = (values: any[]) => {
    setSelectedFinanceAccountIds(values)
  }
  const [searchValue, setSearchValue] = useState('')

  const handleSearch = (value: any) => {
    setSearchValue(value)
  }

  const [dropdownVisible, setDropdownVisible] = useState(false)
  const [selectedPrices, setSelectedPrices] = useState<{
    [key: string]: string
  }>({})
  //sen
  const discountRates = [
    { label: 'Umum 2', percentage: 0 },
    { label: 'Retail 10%', percentage: 10 },
    { label: 'Applikator 16%', percentage: 16 },
    { label: 'Toko 18%', percentage: 18 },
    { label: 'Nego 19%', percentage: 19 },
    { label: 'Khusus 21%', percentage: 20.5 },
    { label: 'Wow 23%', percentage: 23 },
    {
      label: 'Istimewa SP 23%',
      percentage: (() => {
        const applicableCategories = barangs?.map(
          (barang) => barang.pos_product_category_id
        )
        // console.log({ applicableCategories })
        const category19 = applicableCategories?.find(
          (category) => category === 19
        )
        const category10 = applicableCategories?.find(
          (category) => category === 10
        )

        if (category19) {
          return 23 // 30% untuk kategori 19
        } else if (category10) {
          return 25.5 // 25.5% untuk kategori 10
        }

        return 10 // Default 10% untuk kategori lainnya
      })(),
    },
  ]

  // console.log(discountRates)

  const [discountedPrices, setDiscountedPrices] = useState<{
    [key: string]: number
  }>({})

  const [priceDifferences, setPriceDifferences] = useState<{
    [key: string]: number
  }>({})

  const [selectedDiscounts, setSelectedDiscounts] = useState<{
    [key: string]: number
  }>({})
  // console.log({ selectedDiscounts })
  const [selectedProductPrices, setSelectedProductPrices] = useState<
    Record<string, number>
  >({})

  const handlePriceClick = (rateLabel: string, product: any) => {
    // mapping label ke field di DB
    const hargaFieldMap: Record<string, keyof typeof product> = {
      'umum 2': 'umum_2',
      'umum 1': 'umum_1',
      applikator: 'applikator',
      ud: 'ud',
      retail: 'price',
    }

    const key = rateLabel.toLowerCase()
    const field = hargaFieldMap[key] || 'price'
    const hargaDipakai = product[field]

    // 🔥 log yang dipilih
    console.log('Label dipilih:', rateLabel)
    console.log('Field DB:', field)
    console.log('Harga dari DB:', hargaDipakai)
    console.log('Harga normal (price):', product.price)
    console.log('Selisih:', product.price - hargaDipakai)

    // harga dasar tetap disimpan
    setSelectedProductPrices((prevPrices) => ({
      ...prevPrices,
      [product.id]: product.price,
    }))

    // label harga dipilih
    setSelectedPrices((prev) => ({
      ...prev,
      [product.id]: rateLabel,
    }))

    // harga sesuai jenis harga dari DB
    setDiscountedPrices((prev) => ({
      ...prev,
      [product.id]: hargaDipakai,
    }))

    // selisih antara harga normal (price) dengan hargaDipakai
    const difference = (product.price - hargaDipakai).toFixed(2)
    setPriceDifferences((prev) => ({
      ...prev,
      [product.id]: Number(difference),
    }))
  }

  const calculateDiscount = (basePrice: number, percentage: number): number => {
    return basePrice - basePrice * (percentage / 100)
  }

  const calculateSubtotal = (price: number, qty: number) => {
    // console.log({ price })

    return price * qty
  }
  const calculateGapPrice = (gapPrice: number, qty: number) => {
    return gapPrice * qty
  }
  const handleDiscountChange = (value: string, record: any, product: any) => {
    if (!product) return

    // mapping label ke field di DB
    const hargaFieldMap: Record<string, keyof typeof product> = {
      'Umum 2': 'umum_2',
      'Umum 1': 'umum_1',
      Applikator: 'applikator',
      UD: 'ud',
      Retail: 'price',
    }

    const field = hargaFieldMap[value] || 'price'
    const newPrice = product[field] // ✅ ambil dari product, bukan record

    const basePrice =
      selectedProductPrices[record.finance_account_id] || product.price

    const gapPrice = Number(basePrice) - Number(newPrice)
    const gapPriceTotal = gapPrice * record.qty

    setDataSource((prev) =>
      prev.map((item: any) =>
        item.finance_account_id === record.finance_account_id
          ? {
              ...item,
              price: Number(newPrice),
              subtotal: calculateSubtotal(newPrice, item.qty),
              selectedDiscountValue: 0, // tidak pakai persentase
              selectedDiscount: value,
              gapPrice,
              gapPriceTotal,
            }
          : item
      )
    )

    console.log('👉 Label dipilih:', value)
    console.log('👉 Field DB:', field)
    console.log('👉 Harga dari DB:', newPrice)
    console.log('👉 Harga normal (price):', product.price)
    console.log('👉 Selisih:', gapPrice)
  }

  const warehouseMap = gudangdb
    ? gudangdb.reduce((map: any, warehouse: any) => {
        map[warehouse.id] = warehouse.name
        return map
      }, {})
    : {}

  const warehouseId = warehouseMap[selectedWarehouseId as any]
  const untukTag = gudangdb
    ? gudangdb.reduce((map: any, warehouse: any) => {
        map[warehouse.id] = warehouse.name
        return map
      }, {})
    : {}

  const forTag = untukTag[selectedWarehouseId as any]

  useEffect(() => {
    if (selectedWarehouseId) {
      setSelectedWarehouseId(selectedWarehouseId)
      handleWarehouseChange(selectedWarehouseId)
    }
  }, [selectedWarehouseId])
  useEffect(() => {
    if (selectedWarehouseId && Array.isArray(tagDb) && tagDb.length > 0) {
      handleWarehouseChange(selectedWarehouseId)
    }
  }, [selectedWarehouseId, tagDb])
  const handleWarehouseChange = (value: number | string) => {
    setSelectedWarehouseId(value)

    if (value && forTag) {
      const matchingTag = Array.isArray(tagDb)
        ? tagDb.filter((tag) => tag.name === forTag)
        : []

      setSelectag(matchingTag.map((tag) => tag.id))
    }
    const bangke = gudangdb
      ? gudangdb.reduce((map: any, warehouse: any) => {
          map[warehouse.id] = warehouse.name
          return map
        }, {})
      : {}

    const namaBangke = bangke[value as any]

    const findMatchingBank = (namaGudang: string) => {
      return akunBanks?.find((bank) =>
        bank.name.startsWith(`KAS PENJUALAN_${namaGudang}`)
      )
    }

    const matchingBank = findMatchingBank(namaBangke)

    if (matchingBank) {
      setSelectedBank(matchingBank.name)
    } else {
    }
  }
  const retailDiscount =
    discountRates.find((rate) => rate.label === 'Umum 2')?.percentage || 0
  //oceoce
  //Umum 2

  const [hargaDasar, setHargaDasar] = useState<{ [key: string]: number }>({})
  // console.log({ hargaDasar })
  const handleOkClick = () => {
    setDropdownVisible(false)

    const selectedItems = barangs!.filter((item: any) =>
      selectedFinanceAccountIds.includes(item.id)
    )

    setDataSource((prev) => {
      const newItems = selectedItems
        .filter(
          (item) =>
            !prev.some(
              (existingItem) => existingItem.finance_account_id === item.id
            )
        )
        .map((item) => {
          const retailPrice = item.price - (item.price * retailDiscount) / 100

          return {
            finance_account_id: item.id,
            finance_account_name: item.name,
            basePrice: item.price,

            // price: Number(discountedPrices[item.id]) || retailPrice,
            price: Number(discountedPrices[item.id]) || retailPrice,

            qty: null,

            selectedDiscount: selectedPrices[item.id] || 'Umum 2',

            selectedDiscountValue: selectedDiscounts[item.id] || retailDiscount,

            gapPrice:
              priceDifferences[item.id] ||
              (item.price - retailPrice).toFixed(2),

            subtotal: Number(discountedPrices[item.id]) || retailPrice,

            satuan: item.unit?.name,
          }
        })

      setHargaDasar((prevHargaDasar) => {
        const updatedHargaDasar = { ...prevHargaDasar }
        newItems.forEach((item) => {
          updatedHargaDasar[item.finance_account_id] = item.basePrice
        })
        return updatedHargaDasar
      })

      return [...prev, ...newItems]
    })

    setSelectedFinanceAccountIds(selectedFinanceAccountIds.map(Number))
  }

  const handleQtyChange = (value: number, record: any) => {
    const basePrice =
      selectedProductPrices[record.finance_account_id] || record.basePrice
    const newPrice = calculateDiscount(
      basePrice,
      record.selectedDiscountValue || 0
    )

    const priceToUse = record.harga_setelah_diskon || newPrice

    const newSubtotal = newPrice * value

    setDataSource((prev) =>
      prev.map((item) =>
        item.finance_account_id === record.finance_account_id
          ? {
              ...item,
              qty: value,
              price: newPrice,
              harga_setelah_diskon: priceToUse,
              subtotal: newSubtotal,
              gapPrice: Number(basePrice) - Number(newPrice),
              gapPriceTotal: (Number(basePrice) - Number(newPrice)) * value,
            }
          : item
      )
    )
  }

  const handleDelete = (key: any) => {
    setDataSource((prev) =>
      prev.filter((pos) => pos.finance_account_id !== key)
    )

    setSelectedPrices({})
    setSelectedFinanceAccountIds([])

    setAmountPaid(null)
  }

  const [selectedDifference, setSelectedDifference] = useState<number>(0)
  const [termIdSimpan, setTermIdSimpan] = useState<number>(0)
  // console.log({termIdSimpan})
  const handleDateRangeSave = (
    startDate: string,
    endDate: string,
    difference: number,
    termId: number // Add termId parameter
  ) => {
    setSelectedDates([startDate, endDate])
    setSelectedDifference(difference)
    setTermIdSimpan(termId)
  }

  const [paymentForm] = Form.useForm()

  const [selectTag, setSelectag] = useState<any[]>([])

  const handleTag = (value: any[]) => {
    setSelectag(value)
  }

  // const [selectedContact, setSelectedContact] = useState<number | null>(null)
  const selectedContactName = selectedContact
    ? contacts?.find((contact) => contact.id === selectedContact)?.name
    : null
  const handleContactChange = (value: number) => {
    setSelectedContact(value)
  }

  const { masihLoading, idContact } = useIdContact(firstGroupId as any)
  // console.log({ idContact })

  const [totalSubtotal, setTotalSubtotal] = useState<number>(0)
  // console.log({ totalSubtotal })

  const selectedReceivable = selectedContact
    ? idContact.find((contact: any) => contact.id === selectedContact)
        ?.receivable || 0
    : '--'
  const nilaiPlatform =
    gudangdb?.find((contact: any) => contact.name === warehouseName)
      ?.platform || 0
  //  console.log({nilaiPlatform})

  const formatRupiah = (number: any) => {
    return new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: 0,
    }).format(number)
  }
  const totalReceivable = idContact
    ?.filter((contact: any) => contact.group_name === warehouseId)
    .reduce((total: number, contact: any) => {
      const receivable = parseFloat(contact.receivable) || 0
      return total + receivable
    }, 0)
  const lastReceivable = totalReceivable + totalSubtotal

  const safeTotalReceivable = Number(lastReceivable) || 0
  const safeNilaiPlatform = Number(nilaiPlatform) || 0

  const limitizeTrans = safeTotalReceivable > safeNilaiPlatform

  const [formattedTotalSubtotal, setFormattedTotalSubtotal] =
    useState<string>('')

  useEffect(() => {
    const calculateTotalSubtotal = () => {
      const total = dataSource.reduce((total, item) => total + item.subtotal, 0)
      setTotalSubtotal(total)

      setFormattedTotalSubtotal(total.toLocaleString('id-ID'))
    }

    calculateTotalSubtotal()
  }, [dataSource])

  const [amountPaid, setAmountPaid] = useState<number | null>(null)
  // console.log({ amountPaid })

  const [piutang, setPiutang] = useState<number>(0)

  const handleAmountPaidChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value)

    if (!isNaN(value) && value <= totalSubtotal) {
      setAmountPaid(value)
    } else {
      alert('Jumlah bayar tidak boleh melebihi total tagihan')
    }
  }

  useEffect(() => {
    setPiutang((totalSubtotal || 0) - (amountPaid || 0))
  }, [totalSubtotal, amountPaid])

  const { fiAc } = useFiac()

  const [selectedBank, setSelectedBank] = useState<any | null>(bankAccountName)
  // console.log({ selectedBank })

  const [status, setStatus] = useState<number | undefined>()
  useEffect(() => {
    setSelectedBank(bankAccountName)
  }, [bankAccountName])

  const evaluateStatus = () => {
    if (amountPaid === null || amountPaid <= 0) {
      return 1
    } else if (amountPaid > 0 && amountPaid < totalSubtotal) {
      return 2
    } else if (amountPaid === totalSubtotal) {
      return 3
    }
    return status
  }

  useEffect(() => {
    const newStatus = evaluateStatus()
    setStatus(newStatus)
  }, [amountPaid, totalSubtotal])

  const formatDate = (dateString: any) => {
    const [day, month, year] = dateString.split('-')
    return `${year}-${month}-${day}`
  }

  const generateUnique = () => {
    const uuid = uuidv4()
    const last5OfUUID = uuid.substr(uuid.length - 2)
    const shortNumber = parseInt(last5OfUUID, 16) % 100000
    return shortNumber
  }
  const [uniqueNumber, setUniqueNumber] = useState('')

  useEffect(() => {
    const generatedNumber = generateUnique()
    setUniqueNumber(generatedNumber as any)
  }, [])
  const [catatan, setCatatan] = useState('')
  const [yangMana, setYangMana] = useState()

  // const isSaveDisabled = !selectedContact || !bankAccountId || limitizeTrans;

  const handleSetAmountPaid = () => {
    setAmountPaid(totalSubtotal)
  }
  const [memo, setMemo] = useState('')

  const [error, setError] = useState<string | null>(null)
  const [isSaveDisabled, setIsSaveDisabled] = useState(false) // State untuk menonaktifkan tombol
  const [clickedTime, setClickedTime] = useState<number | null>(null) // State untuk melacak waktu klik

  // const isAnyPriceInvalid = dataSource.some((item) => {
  //   const product = barangs?.find((p) => p.id === item.finance_account_id)
  //   const hpp = Number(product?.hpp) || 0
  //   const hppWow = Number(product?.hpp_wow) || 0
  //   const minQtyJual = Number(product?.min_qty_sold) || 0
  //   const hargaSetelahDiskon = Number(item.harga_setelah_diskon || item.price || 0)
  //   const qty = Number(item.qty || 0)

  //   // Kasus 1: harga < HPP
  //   if (hargaSetelahDiskon < hpp) {
  //     // Kasus 2: tapi tidak disable kalau qty >= minQtyJual
  //     if (qty >= minQtyJual) {
  //       // Kasus 3: tetap disable kalau harga <= hppWow meski qty cukup
  //       if (hargaSetelahDiskon <= hppWow) return true
  //       return false
  //     }
  //     return true
  //   }
  //   return false
  // })

  const isAnyPriceInvalid = dataSource.some((item) => {
    const product = barangs?.find((p) => p.id === item.finance_account_id)
    const hpp = Number(product?.hpp) || 0
    const hppWow = Number(product?.hpp_wow) || 0
    const minQtyJual = Number(product?.min_qty_sold) || 0
    const hargaSetelahDiskon = Number(
      item.harga_setelah_diskon || item.price || 0
    )
    const qty = Number(item.qty || 0)

    const stockQuantity =
      warehouseStock.find((stock) => stock.id === item.finance_account_id)
        ?.stock || 0

    if (qty > stockQuantity) {
      console.log(
        `Qty ${qty} melebihi stok (${stockQuantity}) untuk item ${item.finance_account_id}`
      )
      return true
    }

    // ✅ Harga < HPP
    if (hargaSetelahDiskon < hpp) {
      if (qty >= minQtyJual) {
        if (hargaSetelahDiskon <= hppWow) return true
        return false
      }
      return true
    }

    return false
  })

  const isContactInvalid = !selectedContact
  const isBankInvalid = !bankAccountId
  const isTermInvalid =
    termIdSimpan !== 2 && termIdSimpan !== 0 && limitizeTrans
  const isStateDisabled = isSaveDisabled
  const isHargaInvalid = isAnyPriceInvalid

  const isSaveDisabledFinal =
    isContactInvalid ||
    isBankInvalid ||
    // isTermInvalid ||
    isStateDisabled ||
    isHargaInvalid
  let disableReason = ''

  if (isContactInvalid) {
    disableReason = 'Kontak belum dipilih.'
  } else if (isBankInvalid) {
    disableReason = 'Akun bank belum dipilih.'
  } else if (isTermInvalid) {
    disableReason = 'Syarat simpan tidak valid.'
  } else if (isStateDisabled) {
    disableReason = 'Transaksi sedang diproses'
  } else if (isHargaInvalid) {
    disableReason =
      'Ada item dengan harga di bawah HPP atau qty melebihi stok yang tersedia.'
  }
  const isPostingRef = useRef(false) // Lock sinkron untuk cegah spam klik

  // const handleSave = async () => {
  //   if (isPostingRef.current) return
  //   isPostingRef.current = true
  //   setIsSaveDisabled(true)
  //   setClickedTime(Date.now())
  //   setLoadingSpinner(true)

  //   const saveIdTags = selectTag
  //     .map((id: number) => {
  //       const tag = tagDb?.find((item: any) => item.id === id)
  //       return tag ? { id: tag.id, name: tag.name } : null
  //     })
  //     .filter(Boolean)

  //   const accountMap = akunBanks?.reduce((map: any, warehouse: any) => {
  //     map[warehouse.name] = warehouse.id
  //     return map
  //   }, {})
  //   const accountId = accountMap[selectedBank as any]
  //   setYangMana(accountId)

  //   const saveNameContact = idContact.reduce((map: any, warehouse: any) => {
  //     map[warehouse.id] = warehouse.name
  //     return map
  //   }, {})
  //   const saveContactName = saveNameContact[selectedContact as any]

  //   const saveNamaGudang = idWarehouse.reduce((map: any, warehouse: any) => {
  //     map[warehouse.id] = warehouse.name
  //     return map
  //   }, {})
  //   const simpanGudang = saveNamaGudang[selectedWarehouseId as any]

  //   let dueDate = formatDate(selectedDates[1])
  //   if (termIdSimpan === 2) {
  //     dueDate = formatDate(selectedDates[0])
  //   }

  //   const witholdings = amountPaid
  //     ? [
  //         {
  //           witholding_account_id: accountId || bankAccountId,
  //           name: selectedBank || bankAccountName,
  //           down_payment: amountPaid,
  //           witholding_percent: 0,
  //           witholding_amount: 0,
  //           status: 0,
  //           id: 213,
  //           deskripsi: `Terima Pembayaran Tagihan`,
  //           trans_date:
  //             selectedDates[0] !== ''
  //               ? dayjs(selectedDates[0], 'DD-MM-YYYY').format('YYYY-MM-DD')
  //               : dayjs().format('YYYY-MM-DD'),
  //           trans_time: '2025-01-01',
  //         },
  //       ]
  //     : []

  //   // Siapkan invoiceData dengan id dummy
  //   let invoiceData = {
  //     id: 212,
  //     jalur: 'penjualan',
  //     ref_number: refNumber,
  //     ref_transaksi: 0,
  //     status_id: status,
  //     unique_id: 0,
  //     trans_date:
  //       selectedDates[0] !== ''
  //         ? dayjs(selectedDates[0], 'DD-MM-YYYY').format('YYYY-MM-DD')
  //         : dayjs().format('YYYY-MM-DD'),
  //     due_date: dueDate,
  //     contact_id: selectedContact,
  //     sales_id: null,
  //     include_tax: 0,
  //     term_id: termIdSimpan || 2,
  //     memo: refNumber,
  //     amount: totalSubtotal,
  //     amount_after_tax: 0,
  //     warehouse_id: selectedWarehouseId,
  //     attachment: [],
  //     reason_id: 'unvoid',
  //     message: memo || '',
  //     items: dataSource.map((item) => {
  //       const matchingStock = productQuantities[item.finance_account_id]
  //       const latest_stock = matchingStock - item.qty
  //       return {
  //         id: 123,
  //         amount: item.subtotal,
  //         discount_amount: item.gapPrice || item.input_diskon_manual || 0,
  //         finance_account_id: item.finance_account_id,
  //         discount_percent: item.selectedDiscountValue || 0,
  //         name: item.finance_account_name,
  //         tax_id: null,
  //         desc: '',
  //         qty: item.qty,
  //         qty_update: latest_stock || 0,
  //         price: item.price || item.harga_setelah_diskon,
  //         unit_id: item.unit_id,
  //         satuan: item.name,
  //         nilai_diskon_manual: item.input_diskon_manual || 0,
  //       }
  //     }),
  //     witholdings,
  //     contacts: [
  //       {
  //         id: selectedContact,
  //         name: saveContactName,
  //       },
  //     ],
  //     warehouses: [
  //       {
  //         warehouse_id: selectedWarehouseId,
  //         name: simpanGudang,
  //       },
  //     ],
  //     tages: saveIdTags.map((tag) => ({
  //       id: tag?.id || tagId,
  //       name: tag?.name || tagName,
  //     })),
  //     due: piutang,
  //     down_payment: amountPaid || 0,
  //     down_payment_bank_account_id: accountId || bankAccountId,
  //     witholding_account_id: accountId || bankAccountId,
  //     tags: selectTag || tagId,
  //     witholding_amount: 0,
  //     witholding_percent: 0,
  //     column_name: '',
  //     externalId: 0,
  //   }

  //   try {
  //     // Simpan invoiceData ke backend
  //     const result = await saveInvoiceData(invoiceData)

  //     if (result?.success && result.data) {
  //       const transactions = result.data.transactions || []

  //       if (transactions.length === 0) {
  //         message.error('❌ Tidak ada transaksi di response API')
  //         return
  //       }

  //       const transactionId = transactions[0].id
  //       const transDate = transactions[0].trans_date

  //       console.log('Transaction ID dari response:', transactionId)

  //       invoiceData = {
  //         ...invoiceData,
  //         id: result.data.id,
  //         unique_id: result.data.id,
  //         witholdings:
  //           invoiceData.witholdings.length > 0
  //             ? invoiceData.witholdings.map((w) => ({
  //                 ...w,
  //                 id: transactionId,
  //                 trans_date: transDate,
  //               }))
  //             : [],
  //       }

  //       addPosMutation.mutate(invoiceData as any, {
  //         onSuccess: () => {
  //           message.success(result?.message || 'Transaksi berhasil disimpan!')
  //           navigate(`/detailkledo/${refNumber}`)
  //           setIsSaveDisabled(false)
  //           isPostingRef.current = false
  //           setLoadingSpinner(false)
  //         },
  //         onError: (error: any) => {
  //           message.error(
  //             error?.message || 'Terjadi kesalahan saat menyimpan transaksi.'
  //           )
  //           setIsSaveDisabled(false)
  //           isPostingRef.current = false
  //           setLoadingSpinner(false)
  //         },
  //       })
  //     } else {
  //       message.error(
  //         result?.message || 'Gagal menyimpan invoice. Coba lagi nanti.'
  //       )
  //       setIsSaveDisabled(false)
  //       isPostingRef.current = false
  //       setLoadingSpinner(false)
  //     }
  //   } catch (error: any) {
  //     console.error('Error:', error)
  //     if (error?.message?.includes('401')) {
  //       message.error(
  //         'Unauthorized: Token expired atau invalid. Silakan login lagi.'
  //       )
  //     } else {
  //       message.error(
  //         error?.message || 'Terjadi kesalahan saat menyimpan invoice.'
  //       )
  //     }
  //     setIsSaveDisabled(false)
  //     isPostingRef.current = false
  //     setLoadingSpinner(false)
  //   }
  // }
  // const handleSave = async () => {
  //   if (isPostingRef.current) return
  //   isPostingRef.current = true
  //   setIsSaveDisabled(true)
  //   setClickedTime(Date.now())
  //   setLoadingSpinner(true)

  //   const saveIdTags = selectTag
  //     .map((id: number) => {
  //       const tag = tagDb?.find((item: any) => item.id === id)
  //       return tag ? { id: tag.id, name: tag.name } : null
  //     })
  //     .filter(Boolean)

  //   const accountMap = akunBanks?.reduce((map: any, warehouse: any) => {
  //     map[warehouse.name] = warehouse.id
  //     return map
  //   }, {})
  //   const accountId = accountMap[selectedBank as any]
  //   setYangMana(accountId)

  //   const saveNameContact = idContact.reduce((map: any, warehouse: any) => {
  //     map[warehouse.id] = warehouse.name
  //     return map
  //   }, {})
  //   const saveContactName = saveNameContact[selectedContact as any]

  //   const saveNamaGudang = idWarehouse.reduce((map: any, warehouse: any) => {
  //     map[warehouse.id] = warehouse.name
  //     return map
  //   }, {})
  //   const simpanGudang = saveNamaGudang[selectedWarehouseId as any]

  //   let dueDate = formatDate(selectedDates[1])
  //   if (termIdSimpan === 2) {
  //     dueDate = formatDate(selectedDates[0])
  //   }

  //   const witholdings = amountPaid
  //     ? [
  //         {
  //           witholding_account_id: accountId || bankAccountId,
  //           name: selectedBank || bankAccountName,
  //           down_payment: amountPaid,
  //           witholding_percent: 0,
  //           witholding_amount: 0,
  //           status: 0,
  //           id: 213,
  //           deskripsi: `Terima Pembayaran Tagihan`,
  //           trans_date:
  //             selectedDates[0] !== ''
  //               ? dayjs(selectedDates[0], 'DD-MM-YYYY').format('YYYY-MM-DD')
  //               : dayjs().format('YYYY-MM-DD'),
  //           trans_time: '2025-01-01',
  //         },
  //       ]
  //     : []

  //   let invoiceData = {
  //     id: 212,
  //     jalur: 'penjualan',
  //     ref_number: refNumber,
  //     ref_transaksi: 0,
  //     status_id: status,
  //     unique_id: 0,
  //     trans_date:
  //       selectedDates[0] !== ''
  //         ? dayjs(selectedDates[0], 'DD-MM-YYYY').format('YYYY-MM-DD')
  //         : dayjs().format('YYYY-MM-DD'),
  //     due_date: dueDate,
  //     contact_id: selectedContact,
  //     sales_id: null,
  //     include_tax: 0,
  //     term_id: termIdSimpan || 2,
  //     memo: refNumber,
  //     amount: totalSubtotal,
  //     amount_after_tax: 0,
  //     warehouse_id: selectedWarehouseId,
  //     attachment: [],
  //     reason_id: 'unvoid',
  //     message: memo || '',
  //     items: dataSource.map((item) => {
  //       const matchingStock = productQuantities[item.finance_account_id]
  //       const latest_stock = matchingStock - item.qty
  //       return {
  //         id: 123,
  //         amount: item.subtotal,
  //         discount_amount: item.gapPrice || item.input_diskon_manual || 0,
  //         finance_account_id: item.finance_account_id,
  //         discount_percent: item.selectedDiscountValue || 0,
  //         name: item.finance_account_name,
  //         tax_id: null,
  //         desc: '',
  //         qty: item.qty,
  //         qty_update: latest_stock || 0,
  //         price: item.price || item.harga_setelah_diskon,
  //         unit_id: item.unit_id,
  //         satuan: item.name,
  //         nilai_diskon_manual: item.input_diskon_manual || 0,
  //       }
  //     }),
  //     witholdings,
  //     contacts: [
  //       {
  //         id: selectedContact,
  //         name: saveContactName,
  //       },
  //     ],
  //     warehouses: [
  //       {
  //         warehouse_id: selectedWarehouseId,
  //         name: simpanGudang,
  //       },
  //     ],
  //     tages: saveIdTags.map((tag) => ({
  //       id: tag?.id || tagId,
  //       name: tag?.name || tagName,
  //     })),
  //     due: piutang,
  //     down_payment: amountPaid || 0,
  //     down_payment_bank_account_id: accountId || bankAccountId,
  //     witholding_account_id: accountId || bankAccountId,
  //     tags: selectTag || tagId,
  //     witholding_amount: 0,
  //     witholding_percent: 0,
  //     column_name: '',
  //     externalId: 0,
  //   }

  //   try {
  //     const result = await saveInvoiceData(invoiceData)
  //     console.log({ result })

  //     if (!result?.success || !result.data) {
  //       message.error(
  //         result?.message || 'Gagal menyimpan invoice. Coba lagi nanti.'
  //       )
  //       return
  //     }

  //     const transactions = result.data.transactions || []
  //     const items = result.data.items || []

  //     // Rollback hanya jika transactions & items sama-sama kosong
  //     if (transactions.length === 0 && items.length === 0) {
  //       message.error('❌ Tidak ada transaksi di response API')
  //       await voidInvoice(result.data.id)
  //       return
  //     }

  //     // Kalau transactions kosong, transactionId bisa diset dari invoice ID
  //     const transactionId =
  //       transactions.length > 0 ? transactions[0].id : result.data.id
  //     const itemsId = items.length > 0 ? items[0].id : 0

  //     const transDate =
  //       transactions.length > 0 && transactions[0].trans_date
  //         ? transactions[0].trans_date
  //         : dayjs(selectedDates[0] || dayjs()).format('YYYY-MM-DD')

  //     // ✅ witholdings opsional → kalau kosong tidak error
  //     invoiceData = {
  //       ...invoiceData,
  //       id: result.data.id,
  //       unique_id: result.data.id,
  //       witholdings:
  //         invoiceData.witholdings.length > 0
  //           ? invoiceData.witholdings.map((w) => ({
  //               ...w,
  //               id: transactionId,
  //               trans_date: transDate,
  //             }))
  //           : [],
  //       items:
  //         invoiceData.items.length > 0
  //           ? invoiceData.items.map((w, index) => ({
  //               ...w,
  //               id: items[index]?.id || w.id,
  //             }))
  //           : [],
  //     }

  //     addPosMutation.mutate(invoiceData as any, {
  //       onSuccess: () => {
  //         message.success(result?.message || 'Transaksi berhasil disimpan!')
  //         navigate(`/detailkledo/${refNumber}`)
  //       },
  //       onError: async (error: any) => {
  //         message.error(
  //           error?.message || 'Terjadi kesalahan saat menyimpan transaksi.'
  //         )
  //         // rollback kalau gagal simpan ke POS
  //         await voidInvoice(result.data.id)
  //       },
  //     })
  //   } catch (error: any) {
  //     console.error('Error:', error)
  //     message.error(
  //       error?.message || 'Terjadi kesalahan saat menyimpan invoice.'
  //     )
  //   } finally {
  //     setIsSaveDisabled(false)
  //     isPostingRef.current = false
  //     setLoadingSpinner(false)
  //   }
  // }
  const handleSave = async () => {
    if (isPostingRef.current) return
    isPostingRef.current = true
    setIsSaveDisabled(true)
    setClickedTime(Date.now())
    setLoadingSpinner(true)

    // 🔎 Mapping tags dari state selectTag → {id, name}
    const saveIdTags = selectTag
      .map((id: number) => {
        const tag = tagDb?.find((item: any) => item.id === id)
        return tag ? { id: tag.id, name: tag.name } : null
      })
      .filter(Boolean)

    // 🔑 Mapping akun bank → ambil ID berdasarkan nama bank
    const accountMap = akunBanks?.reduce((map: any, bank: any) => {
      map[bank.name] = bank.id
      return map
    }, {})
    const accountId = accountMap[selectedBank as any]
    setYangMana(accountId)

    // 👤 Mapping contact ID → nama
    const saveNameContact = idContact.reduce((map: any, c: any) => {
      map[c.id] = c.name
      return map
    }, {})
    const saveContactName = saveNameContact[selectedContact as any]

    // 🏬 Mapping warehouse ID → nama
    const saveNamaGudang = idWarehouse.reduce((map: any, w: any) => {
      map[w.id] = w.name
      return map
    }, {})
    const simpanGudang = saveNamaGudang[selectedWarehouseId as any]

    // 📅 Atur due date berdasarkan term
    let dueDate = formatDate(selectedDates[1])
    if (termIdSimpan === 2) {
      dueDate = formatDate(selectedDates[0])
    }

    // 💰 Data witholding (opsional jika ada down payment)
    const witholdings = amountPaid
      ? [
          {
            witholding_account_id: accountId || bankAccountId,
            name: selectedBank || bankAccountName,
            down_payment: amountPaid,
            witholding_percent: 0,
            witholding_amount: 0,
            status: 0,
            id: 213, // dummy id untuk form
            deskripsi: `Terima Pembayaran Tagihan`,
            trans_date:
              selectedDates[0] !== ''
                ? dayjs(selectedDates[0], 'DD-MM-YYYY').format('YYYY-MM-DD')
                : dayjs().format('YYYY-MM-DD'),
            trans_time: '2025-01-01',
          },
        ]
      : []

    // 📦 Susun object invoiceData untuk dikirim ke backend
    let invoiceData = {
      id: 212, // dummy id, backend akan override
      jalur: 'penjualan',
      ref_number: lastNota?.ref_number,
      ref_transaksi: 0,
      status_id: status,
      unique_id: 0,
      trans_date:
        selectedDates[0] !== ''
          ? dayjs(selectedDates[0], 'DD-MM-YYYY').format('YYYY-MM-DD')
          : dayjs().format('YYYY-MM-DD'),
      due_date: dueDate,
      contact_id: selectedContact,
      sales_id: null,
      include_tax: 0,
      term_id: termIdSimpan || 2,
      memo: lastNota?.ref_number,
      amount: totalSubtotal,
      amount_after_tax: 0,
      warehouse_id: selectedWarehouseId,
      attachment: [],
      reason_id: 'unvoid',
      message: memo || '',
      items: dataSource.map((item) => {
        const matchingStock = productQuantities[item.finance_account_id]
        const latest_stock = matchingStock - item.qty
        return {
          id: 123, // dummy id, backend akan override
          amount: item.subtotal,
          discount_amount: item.gapPrice || item.input_diskon_manual || 0,
          finance_account_id: item.finance_account_id,
          discount_percent: item.selectedDiscountValue || 0,
          name: item.finance_account_name,
          tax_id: null,
          desc: '',
          qty: item.qty,
          qty_update: latest_stock || 0,
          price: item.price || item.harga_setelah_diskon,
          unit_id: item.unit_id,
          satuan: item.name,
          nilai_diskon_manual: item.input_diskon_manual || 0,
        }
      }),
      witholdings,
      contacts: [
        {
          id: selectedContact,
          name: saveContactName,
        },
      ],
      warehouses: [
        {
          warehouse_id: selectedWarehouseId,
          name: simpanGudang,
        },
      ],
      tages: saveIdTags.map((tag) => ({
        id: tag?.id || tagId,
        name: tag?.name || tagName,
      })),
      due: piutang,
      down_payment: amountPaid || 0,
      down_payment_bank_account_id: accountId || bankAccountId,
      witholding_account_id: accountId || bankAccountId,
      tags: selectTag || tagId,
      witholding_amount: 0,
      witholding_percent: 0,
      column_name: '',
      syncStatus: 'pending', // internal status, worker nanti update
      externalId: undefined, // worker update
      errorMsg: undefined, // worker update jika error
    }

    try {
      // 🚀 Kirim langsung ke backend (backend handle API eksternal + rollback)
      addPosMutation.mutate(invoiceData as any, {
        onSuccess: (res: any) => {
          message.success(res?.message || 'Transaksi berhasil disimpan!')
          // navigate(`/detailkledo/${refNumber}`)
        },
        onError: (error: any) => {
          message.error(
            error?.message || 'Terjadi kesalahan saat menyimpan transaksi.'
          )
        },
      })
    } catch (error: any) {
      console.error('Error:', error)
      message.error(
        error?.message || 'Terjadi kesalahan saat menyimpan invoice.'
      )
    } finally {
      setIsSaveDisabled(false)
      isPostingRef.current = false
      setLoadingSpinner(false)
    }
  }
  useEffect(() => {
    if (isSaveDisabled) {
      const timer = setTimeout(() => {
        setIsSaveDisabled(false)
      }, 7000)
      return () => clearTimeout(timer)
    }
  }, [isSaveDisabled])

  const [loading, setLoading] = useState(true)
  const [stockQuantities, setStockQuantities] = useState<
    Record<string, number>
  >({})
  // console.log({stockQuantities})
  // Update stockQuantities dan set loading ke false
  useEffect(() => {
    setLoading(true) // Mulai loading sebelum data tersedia
    const newStockQuantities: Record<string, number> = {}
    barangs?.forEach((product) => {
      const stockQuantity =
        warehouseStock.find((stock: any) => stock.id === product.id)?.stock || 0
      newStockQuantities[product.id] = stockQuantity
    })
    setStockQuantities(newStockQuantities)
    setLoading(false) // Matikan loading setelah data tersedia
  }, [barangs, warehouseStock])

  const latestStocks = dataSource.map((item) => {
    const matchingStock = stockQuantities[item.finance_account_id]

    if (matchingStock === undefined) {
      // Misalnya, kembalikan null atau tidak mengubah data
      return {
        ...item,
        latest_stock: null,
      }
    }

    return {
      ...item,
      latest_stock: matchingStock - item.qty,
    }
  })
  const tableLoading = latestStocks.some(
    (item) => item.latest_stock === null || item.latest_stock === 0
  )
  const [useSpecialPriceB, setUseSpecialPriceB] = useState(false)

  // Ambil data switch dari localStorage ketika pertama load
  useEffect(() => {
    const savedSwitch = localStorage.getItem('useSpecialPriceB')
    if (savedSwitch !== null) {
      setUseSpecialPriceB(savedSwitch === 'true')
    }
  }, [])

  const columns = [
    {
      title: 'Barang',
      dataIndex: 'finance_account_id',
      key: 'finance_account_id',
      align: 'left',
      className: 'wrap-text',

      render: (id: any) => (
        <div>
          <Select
            showSearch
            placeholder="Barang"
            style={{ width: '420px' }}
            optionFilterProp="items"
            filterOption={(input, option) =>
              option?.items?.toString()
                ? option.items
                    .toString()
                    .toLowerCase()
                    .includes(input.toLowerCase())
                : false
            }
            onChange={handleProductChange}
            defaultValue={id}
          >
            {barangs?.map((product) => {
              const stockQuantity =
                warehouseStock.find((stock: any) => stock.id === product.id)
                  ?.stock || 0

              if (stockQuantity === 0) return null

              return (
                <Select.Option key={product.id} value={product.id}>
                  <div style={{ display: 'flex', alignItems: 'left' }}>
                    <span style={{ paddingRight: '16px' }}>{product.name}</span>
                    <Badge
                      count={stockQuantity}
                      overflowCount={Infinity}
                      style={{
                        backgroundColor: '#52C41A',
                        borderColor: '#52C41A',
                        color: 'white',
                        marginLeft: 'auto',
                        marginRight: '50px',
                      }}
                    />
                  </div>
                </Select.Option>
              )
            })}
          </Select>
        </div>
      ),
    },

    {
      title: 'Diskon',
      dataIndex: 'input_diskon_manual',
      key: 'input_diskon_manual',
      align: 'center',

      render: (text: any, record: any) => (
        <div>
          <Input
            type="number"
            defaultValue={text || 0}
            onChange={(e) => {
              const inputDiskonManual = parseFloat(e.target.value) || 0
              const basePrice = hargaDasar[record.finance_account_id] || 0

              // Ambil HPP dari product yang sesuai
              const product = barangs?.find(
                (p) => p.id === record.finance_account_id
              )
              const hpp = product?.hpp || 0

              const hargaSetelahDiskon = basePrice - inputDiskonManual

              // if (hargaSetelahDiskon < hpp) {
              //   message.error('Diskon tidak boleh membuat harga di bawah HPP')
              //   return
              // }

              setDataSource((prev) =>
                prev.map((item) =>
                  item.finance_account_id === record.finance_account_id
                    ? {
                        ...item,
                        input_diskon_manual: inputDiskonManual,
                        harga_setelah_diskon: hargaSetelahDiskon,
                        subtotal: hargaSetelahDiskon * item.qty,
                      }
                    : item
                )
              )
            }}
          />
        </div>
      ),
    },

    {
      title: 'Harga',
      dataIndex: 'price',
      key: 'price',
      align: 'center',
      render: (text: number, record: any) => {
        const product = barangs?.find(
          (item) => item.id === record.finance_account_id
        )

        return (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div style={{ textAlign: 'right' }}>
              {record.price.toLocaleString('id-ID')}
            </div>
            <Select
              value={record.selectedDiscount}
              style={{
                width: '120px',
                fontSize: '12px',
                marginLeft: '6px',
              }}
              onChange={(value) => handleDiscountChange(value, record, product)}
              bordered={false}
            >
              {['Retail', 'Umum 1', 'Umum 2', 'Applikator', 'UD'].map(
                (label) => (
                  <Select.Option key={label} value={label}>
                    {label}
                  </Select.Option>
                )
              )}
            </Select>
          </div>
        )
      },
    },
    {
      title: 'Qty',
      dataIndex: 'qty',
      key: 'qty',
      align: 'center',
      render: (text: any, record: any) => {
        const stockQuantity =
          warehouseStock.find(
            (stock: any) => stock.id === record.finance_account_id
          )?.stock || 0

        const product = barangs?.find((p) => p.id === record.finance_account_id)

        const hargaSetelahDiskon =
          record.harga_setelah_diskon || record.price || 0

        const isOverStock = text > stockQuantity

        return (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            {/* Qty Input */}
            <NumericFormat
              value={text}
              allowNegative={false}
              thousandSeparator="."
              decimalSeparator=","
              onValueChange={(values) => {
                const { floatValue } = values
                if (floatValue === undefined || isNaN(floatValue)) return

                const isOverStock = floatValue > stockQuantity

                setDataSource((prev) =>
                  prev.map((item) =>
                    item.finance_account_id === record.finance_account_id
                      ? {
                          ...item,
                          qty: floatValue,
                          subtotal: hargaSetelahDiskon * floatValue,
                          error: isOverStock
                            ? `Stok tersedia: ${stockQuantity}`
                            : undefined,
                        }
                      : item
                  )
                )

                if (isOverStock) {
                  console.warn(
                    `Qty terlalu besar, hanya tersedia: ${stockQuantity}`
                  )
                }
              }}
              customInput={Input}
              style={{
                textAlign: 'center',
                width: '70px',
                border: isOverStock ? '1px solid red' : undefined,
              }}
            />

            {/* Error Message */}
            {isOverStock && (
              <div style={{ color: 'red', fontSize: '11px' }}>
                Max: {stockQuantity}
              </div>
            )}
          </div>
        )
      },
    },

    {
      title: 'Harga Setelah Diskon',
      dataIndex: 'harga_setelah_diskon',
      key: 'harga_setelah_diskon',
      render: (text: any) => (
        <div>{text ? text.toLocaleString('id-ID') : '-'}</div>
      ),
    },
    {
      title: 'Subtotal',
      dataIndex: 'subtotal',
      key: 'subtotal',
      align: 'right',
      render: (text: any) => <div>{Number(text).toLocaleString('id-ID')}</div>,
    },

    {
      title: '',
      key: 'action',
      render: (text: any, record: any) => (
        <div>
          <DeleteOutlined
            style={{
              color: 'red',
              border: '0.5px solid red',
              padding: '4px',
              fontSize: '16px',
              lineHeight: '16px',
              borderRadius: '4px',
            }}
            type="primary"
            onClick={() => handleDelete(record.finance_account_id)}
          />
        </div>
      ),
    },
  ]
  const labelStyle = {
    display: 'inline-block' as const,
    minWidth: '120px' as const,
    textAlign: 'left' as const,
  }

  const labelColonStyle = {
    display: 'inline-block' as const,
    minWidth: '10px' as const,
    textAlign: 'left' as const,
  }

  const updateOutletMutation = useUpdateControlMutation()

  const primaryControl = controllings?.[0] // Ambil data kontrol pertama

  const [showDiskonColumn, setShowDiskonColumn] = useState(false)

  useEffect(() => {
    if (primaryControl) {
      setShowDiskonColumn(primaryControl.name === 'buka')
    }
  }, [primaryControl])

  const filteredColumns = showDiskonColumn
    ? columns
    : columns.filter((col) => col.key !== 'input_diskon_manual')

  const handleSwitchChange = (checked: boolean, controlId: string) => {
    const updatedName = checked ? 'buka' : 'tutup'

    updateOutletMutation.mutate(
      { _id: controlId, name: updatedName }, // hanya kirim name
      {
        onSuccess: () => {
          message.success(`Berhasil mengubah status menjadi ${updatedName}`)
          setShowDiskonColumn(checked)
        },
        onError: () => {
          message.error('Gagal mengubah status')
        },
      }
    )
  }

  const handleSwitchChanges = (checked: boolean, controlId: string) => {
    const updateWow = checked ? 'wow' : 'unwow'

    updateOutletMutation.mutate(
      { _id: controlId, wow: updateWow }, // hanya kirim wow
      {
        onSuccess: () => {
          message.success(`Berhasil mengubah status menjadi ${updateWow}`)
          setShowDiskonColumn(checked)
        },
        onError: () => {
          message.error('Gagal mengubah status')
        },
      }
    )
  }

  //tukah
  const menu = (
    <Menu>
      {user?.isAdmin && primaryControl && (
        <Menu.Item key="diskonSwitch">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span>Diskon </span>
            <Switch
              checked={showDiskonColumn}
              onChange={(checked) =>
                handleSwitchChange(checked, primaryControl._id)
              }
              checkedChildren="Buka"
              unCheckedChildren="Tutup"
            />
          </div>

          <br />

          {selectedWarehouseId === '2' && (
            <Menu.Item key="specialPrice">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span>Wow</span>
                <Switch
                  checked={useSpecialPriceB}
                  onChange={handleSwitchChanges as any}
                />
              </div>
            </Menu.Item>
          )}
        </Menu.Item>
      )}
    </Menu>
  )
  return (
    <>
      <div className={`page-container ${isLoading ? 'loading' : ''}`}>
        <div
          className="content"
          style={{
            background: 'white',
            padding: '20px',
            borderRadius: '10px 10px 0px 0px',
            fontSize: '30px',
            borderBottom: '1px solid #f0f0f0',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>Tambah Tagihan</div>

            <Dropdown
              overlay={menu}
              trigger={['click']}
              placement="bottomRight"
            >
              <a
                className="ant-dropdown-link"
                onClick={(e) => e.preventDefault()}
              >
                {loading ? (
                  <Spin size="small" />
                ) : (
                  <svg
                    viewBox="64 64 896 896"
                    focusable="false"
                    data-icon="more"
                    width="2em"
                    height="2em"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M456 231a56 56 0 10112 0 56 56 0 10-112 0zm0 280a56 56 0 10112 0 56 56 0 10-112 0zm0 280a56 56 0 10112 0 56 56 0 10-112 0z" />
                  </svg>
                )}
              </a>
            </Dropdown>
          </div>
        </div>

        <div
          style={{
            background: 'white',
            padding: '20px',
            marginBottom: '20px',
            borderRadius: '0px 0px 10px 10px',
          }}
        >
          <div style={{ paddingBottom: '0px', border: 'red' }}>
            <Row gutter={16} style={{ marginBottom: '10px' }}>
              <Col span={12}>
                <span style={labelStyle}>Nama Pelanggan</span>
                <span style={labelColonStyle}>:</span>
                <Spin spinning={masihLoading}>
                  <Select
                    showSearch
                    placeholder="Pilih Pelanggan"
                    style={{ width: '70%' }}
                    optionFilterProp="label"
                    filterOption={(input: any, option: any) =>
                      option?.label
                        ?.toString()
                        .toLowerCase()
                        .includes(input.toLowerCase())
                    }
                    value={selectedContact}
                    onChange={handleContactChange}
                  >
                    {idContact
                      .filter((contact) => contact.group_name === warehouseId)
                      .map((item) => (
                        <Select.Option
                          key={item.id}
                          value={item.id}
                          label={item.name}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                            }}
                          >
                            <span>{item.name}</span>
                            <Badge
                              count={Number(item.receivable).toLocaleString(
                                'id-ID',
                                {
                                  style: 'currency',
                                  currency: 'IDR',
                                  minimumFractionDigits: 0,
                                }
                              )}
                              style={{
                                backgroundColor: '#52c41a',
                                cursor: 'pointer',
                              }}
                              onClick={() =>
                                navigate(
                                  `/detailpiutangperkontak?id=${item.id}`
                                )
                              }
                            />
                          </div>
                        </Select.Option>
                      ))}
                  </Select>
                </Spin>
              </Col>
              <Col span={12}>
                <span style={labelStyle}>Outlet</span>
                <span style={labelColonStyle}>:</span>
                <Badge
                  count={lastReceivable?.toLocaleString('id-ID', {
                    style: 'currency',
                    currency: 'IDR',
                    minimumFractionDigits: 0,
                  })}
                  style={{ backgroundColor: '#52c41a' }}
                />
                <Select
                  placeholder="Warehouse"
                  showSearch
                  style={{ width: '70%' }}
                  optionFilterProp="label"
                  filterOption={(input: any, option: any) =>
                    option?.label
                      ?.toString()
                      .toLowerCase()
                      .includes(input.toLowerCase())
                  }
                  value={selectedWarehouseId}
                  onChange={handleWarehouseChange}
                  // disabled={!user?.isAdmin}
                >
                  {idWarehouse?.map((warehouse) => (
                    <Select.Option
                      key={warehouse.id}
                      value={warehouse.id}
                      label={warehouse.name}
                    >
                      {warehouse.name}
                    </Select.Option>
                  ))}
                </Select>
              </Col>
            </Row>

            <Row gutter={16} style={{ marginBottom: '10px' }}>
              <Col span={12}>
                <span style={labelStyle}>No Invoice</span>
                <span style={labelColonStyle}>:</span>
                <Input
                  style={{ width: '70%' }}
                  value={lastNota?.ref_number}
                  readOnly
                />
              </Col>
              <Col span={12}>
                <span style={labelStyle}>Nama Tag</span>
                <span style={labelColonStyle}>:</span>
                <Select
                  mode="multiple"
                  placeholder="Tag"
                  showSearch
                  style={{ width: '70%' }}
                  optionFilterProp="label"
                  filterOption={(input: any, option: any) =>
                    option?.label
                      ?.toString()
                      .toLowerCase()
                      .includes(input.toLowerCase())
                  }
                  onChange={handleTag}
                  value={selectTag}
                >
                  {Array.isArray(tagDb) &&
                    tagDb.map((product: any) => (
                      <Select.Option
                        key={product.id}
                        value={product.id}
                        label={product.name}
                      >
                        {product.name}
                      </Select.Option>
                    ))}
                </Select>
              </Col>
            </Row>
          </div>
          <Form.Item style={{ paddingTop: '0px' }}>
            <DateRange
              onChange={(dates) => {
                setSelectedDates(dates)
              }}
              onDifferenceChange={(diff) => {
                setSelectedDifference(diff)
              }}
              onSave={handleDateRangeSave}
            />
          </Form.Item>
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
              }}
            >
              {/* Button di sebelah kiri */}
              <Button
                type="primary"
                onClick={handleOkClick}
                style={{ marginRight: '20px', width: '120px' }}
              >
                Pilih Barang
              </Button>
            </div>
            {stokLoading ? (
              <Spin style={{ marginTop: '8px' }} />
            ) : (
              <Select
                mode="multiple"
                placeholder="Pilih Barang"
                style={{
                  width: '100%',
                  marginTop: '10px',
                  alignItems: 'center',
                }}
                optionFilterProp="items"
                filterOption={false}
                onChange={handleProductChange}
                value={selectedFinanceAccountIds}
                showSearch
                onSearch={handleSearch}
                open={dropdownVisible}
                onDropdownVisibleChange={(open) => setDropdownVisible(open)}
                dropdownRender={(menu) => (
                  <div
                    style={{
                      minWidth: '800px',
                      padding: '8px',
                      textAlign: 'center',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        textAlign: 'center',
                        fontWeight: 'bold',
                        padding: '8px',
                        borderBottom: '1px solid #e8e8e8',
                        backgroundColor: '#f5f5f5',
                      }}
                    >
                      <span style={{ flex: 2, textAlign: 'center' }}>
                        Nama Barang
                      </span>
                      <span style={{ flex: 1, textAlign: 'center' }}>Qty</span>
                      <span style={{ flex: 1, textAlign: 'center' }}>
                        Price
                      </span>
                      <span style={{ flex: 1, textAlign: 'center' }}>UD</span>
                      <span style={{ flex: 1, textAlign: 'center' }}>
                        Applikator
                      </span>
                      <span style={{ flex: 1, textAlign: 'center' }}>
                        Umum 1
                      </span>
                      <span style={{ flex: 1, textAlign: 'center' }}>
                        Umum 2
                      </span>
                    </div>
                    <div
                      style={{
                        maxHeight: '2000px',
                        overflowY: 'auto',
                      }}
                    >
                      {menu}
                    </div>
                  </div>
                )}
                tagRender={customDisplayRender as any}
              >
                {Array.isArray(barangs) &&
                  barangs
                    .sort((a, b) => {
                      const nameComparison = a.name.localeCompare(
                        b.name,
                        'id',
                        {
                          numeric: false,
                          sensitivity: 'base',
                        }
                      )
                      if (nameComparison !== 0) {
                        return nameComparison
                      }

                      const extractNumber = (name: string) => {
                        const match = name.match(/(\d+(\.\d+)?)[mM]/)
                        return match ? parseFloat(match[1]) : 0
                      }

                      return extractNumber(a.name) - extractNumber(b.name)
                    })
                    .filter((item) =>
                      item.name
                        .toLowerCase()
                        .includes(searchValue.toLowerCase())
                    )
                    .map((product: any) => {
                      const stockQuantity =
                        warehouseStock.find(
                          (stock: any) => stock.id === product.id
                        )?.stock || 0
                      if (stockQuantity === 0) return null

                      return (
                        <Select.Option
                          key={product.id}
                          value={product.id}
                          label={product.id}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              padding: '4px 8px',
                              lineHeight: '1.2',
                              fontSize: '12px',
                              borderBottom: '1px solid #e8e8e8',
                            }}
                          >
                            {/* Nama Barang */}
                            <span
                              style={{
                                flex: 2,
                                textAlign: 'left',
                                borderRight: '1px solid #e8e8e8',
                                paddingRight: '8px',
                                wordWrap: 'break-word',
                                whiteSpace: 'normal',
                              }}
                            >
                              {product.name}
                            </span>

                            {/* Stok */}
                            <span
                              style={{
                                flex: 1,
                                textAlign: 'center',
                                borderRight: '1px solid #e8e8e8',
                                paddingRight: '8px',
                                paddingLeft: '8px',
                                wordWrap: 'break-word',
                                whiteSpace: 'normal',
                                backgroundColor:
                                  (stockQuantity <= 10 &&
                                    product.pos_product_category_id === 5) ||
                                  (stockQuantity === 40 &&
                                    product.pos_product_category_id === 7)
                                    ? '#ffd500ff'
                                    : 'transparent',
                              }}
                            >
                              {Number(stockQuantity).toLocaleString('id-ID')}
                            </span>

                            {/* Harga dari DB */}
                            {[
                              'price',
                              'ud',
                              'applikator',
                              'umum_1',
                              'umum_2',
                            ].map((field) => (
                              <span
                                key={field}
                                onClick={() => handlePriceClick(field, product)}
                                style={{
                                  flex: 1,
                                  textAlign: 'center',
                                  backgroundColor:
                                    selectedPrices[product.id] === field
                                      ? '#52C41A'
                                      : 'transparent',
                                  cursor: 'pointer',
                                  paddingLeft: '8px',
                                  paddingRight: '8px',
                                  borderRight: '1px solid #e8e8e8',
                                  wordWrap: 'break-word',
                                  whiteSpace: 'normal',
                                }}
                              >
                                {Number(product[field]).toLocaleString('id-ID')}
                              </span>
                            ))}
                          </div>
                        </Select.Option>
                      )
                    })}
              </Select>
            )}

            {/* <div>
          {warehouseStock.length > 0 ? (
            warehouseStock.map((item) => (
              <div key={item.id}>
                <p>{`Code: ${item.code}`}</p>
                <p>{`Name: ${item.name}`}</p>
                <p>{`Stock: ${item.stock}`}</p>
                <p>{`Stock Total: ${item.stock_total}`}</p>
              </div>
            ))
          ) : (
            <p>No stock data available</p>
          )}
        </div> */}

            <Table
              dataSource={latestStocks} // Gunakan latestStocks sebagai dataSource
              columns={filteredColumns as any}
              rowKey="finance_account_id"
              style={{ marginTop: '20px', marginBottom: '20px' }}
              pagination={false}
              loading={tableLoading} // Tampilkan loading spinner jika kondisi terpenuhi
            />

            <Form
              style={{
                paddingBottom: '0px',
                // justifyItems: 'right',
                border: '1px',
              }}
              form={paymentForm}
            >
              <Row gutter={16} style={{ marginBottom: '10px' }}>
                <Col span={12}>
                  <span
                    style={{
                      ...labelStyle,
                      fontSize: '16px',
                    }}
                  >
                    Total
                  </span>
                  <span
                    style={{
                      ...labelColonStyle,
                      fontSize: '16px',
                    }}
                  >
                    :
                  </span>
                  <Input
                    style={{
                      width: '70%',
                      textAlign: 'right',
                      fontSize: '16px',
                      fontWeight: 'bold',
                    }}
                    value={formatRupiah(totalSubtotal)}
                    readOnly
                  />
                </Col>
              </Row>

              <Row gutter={16} style={{ marginBottom: '10px' }}>
                <Col span={12}>
                  <span
                    style={{
                      ...labelStyle,
                      fontSize: '16px',

                      cursor: 'pointer',
                    }}
                    onClick={handleSetAmountPaid}
                  >
                    Jumlah Bayar
                  </span>
                  <span
                    style={{
                      ...labelColonStyle,
                      fontSize: '16px',
                    }}
                  >
                    :
                  </span>

                  <NumericFormat
                    placeholder="Nilai Pembayaran"
                    value={amountPaid}
                    thousandSeparator="."
                    decimalSeparator=","
                    decimalScale={2}
                    allowNegative={false}
                    onValueChange={(values) => {
                      const { floatValue } = values
                      setAmountPaid(floatValue || 0)
                    }}
                    customInput={Input}
                    max={totalSubtotal}
                    style={{
                      width: '70%',
                      textAlign: 'right',
                      fontSize: '24px',
                      fontWeight: 'bold',
                      color: '#007BFF',
                    }}
                  />
                </Col>
              </Row>

              <Row gutter={16} style={{ marginBottom: '10px' }}>
                <Col span={12}>
                  <span
                    style={{
                      ...labelStyle,
                      fontSize: '16px',
                    }}
                  >
                    Sisa Tagihan
                  </span>
                  <span
                    style={{
                      ...labelColonStyle,
                      fontSize: '16px',
                    }}
                  >
                    :
                  </span>
                  <Input
                    value={formatRupiah(piutang)}
                    style={{
                      width: '70%',
                      textAlign: 'right',
                      fontSize: '16px',
                    }}
                  />
                </Col>
              </Row>
              <Row
                style={{
                  display: 'flex',
                  justifyContent: 'center', // RATA TENGAH
                  gap: 24, // jarak antar checkbox
                }}
              >
                <Checkbox
                  checked={selected === 'CASH'}
                  onChange={() => handleChange('CASH')}
                >
                  Cash
                </Checkbox>
                <Checkbox
                  checked={selected === 'TRANSFER'}
                  onChange={() => handleChange('TRANSFER')}
                >
                  Transfer
                </Checkbox>
              </Row>
              <Row gutter={16} style={{ marginBottom: '10px' }}>
                <Col span={12}>
                  <span style={labelStyle}>Pilih Bank</span>
                  <span style={labelColonStyle}>:</span>
                  <Select
                    showSearch
                    value={selectedBank}
                    onChange={(value) => setSelectedBank(value)}
                    style={{ width: '70%' }}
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
              </Row>
              <Row gutter={16} style={{ marginBottom: '10px' }}>
                <Col span={12}>
                  <span style={labelStyle}>Keterangan</span>
                  <span style={labelColonStyle}>:</span>
                  <Input
                    style={{ width: '70%' }}
                    value={memo}
                    onChange={(e) => setMemo(e.target.value)}
                  />
                </Col>
              </Row>
              <Row>
                <div
                  style={{
                    padding: '10px',
                    background: '#f5f5f5',
                    marginBottom: '20px',
                  }}
                ></div>

                {isSaveDisabledFinal && (
                  <Alert
                    message={disableReason}
                    type="warning"
                    showIcon
                    style={{ marginBottom: '12px' }}
                  />
                )}

                <Button
                  onClick={handleSave}
                  type="primary"
                  style={{ marginTop: '10px', width: '45%' }}
                  disabled={isSaveDisabledFinal}
                >
                  Simpan
                </Button>
              </Row>
            </Form>
          </div>
        </div>
        <div>
          <div>
            <Select
              mode="multiple"
              placeholder="Pilih Barang"
              style={{ width: '100%', marginTop: '10px', alignItems: 'center' }}
              optionFilterProp="items"
              filterOption={false}
              onChange={handleProductChange}
              // value={selectedFinanceAccountIds}
              showSearch
              onSearch={handleSearch}
              // open={dropdownVisible}
              // onDropdownVisibleChange={(open) => setDropdownVisible(open)}
              dropdownRender={(menu) => (
                <div
                  style={{
                    minWidth: '800px',
                    padding: '8px',
                    textAlign: 'center',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      textAlign: 'center',
                      fontWeight: 'bold',
                      padding: '8px',
                      borderBottom: '1px solid #e8e8e8',
                      backgroundColor: '#f5f5f5',
                    }}
                  >
                    <span style={{ flex: 2, textAlign: 'center' }}>
                      Nama Barang
                    </span>
                    {/* <span style={{ flex: 1, textAlign: 'center' }}>Qty</span> */}

                    {discountRates.map((rate) => (
                      <span
                        key={rate.label}
                        style={{ flex: 1, textAlign: 'center' }}
                      >
                        {rate.label}
                      </span>
                    ))}
                  </div>
                  <div
                    style={{
                      maxHeight: '2000px',
                      overflowY: 'auto',
                    }}
                  >
                    {menu}
                  </div>
                </div>
              )}
              tagRender={customDisplayRender as any}
            >
              {Array.isArray(barangs) &&
                barangs

                  .sort((a, b) => {
                    const nameComparison = a.name.localeCompare(b.name, 'id', {
                      numeric: false,
                      sensitivity: 'base',
                    })
                    if (nameComparison !== 0) {
                      return nameComparison
                    }

                    const extractNumber = (name: string) => {
                      const match = name.match(/(\d+(\.\d+)?)[mM]/)
                      return match ? parseFloat(match[1]) : 0
                    }

                    return extractNumber(a.name) - extractNumber(b.name)
                  })
                  .filter((item) =>
                    item.name.toLowerCase().includes(searchValue.toLowerCase())
                  )
                  .map((product) => {
                    // const stockQuantity =
                    //   warehouseStock.find((stock: any) => stock.id === product.id)
                    //     ?.stock || 0
                    // if (stockQuantity === 0) return null
                    const filteredDiscountRates = discountRates.map((rate) => {
                      if (rate.label === 'Istimewa SP 23%') {
                        if (product.pos_product_category_id === 19) {
                          return { ...rate, percentage: 23 }
                        }
                        // if (product.pos_product_category_id === 10) {
                        //   if (product.name.includes('PIPA KOTAK GALVANIS 4X4X')) {
                        //     return { ...rate, percentage: 25.5 }
                        //   }
                        //   return { ...rate, percentage: 22.5 }
                        // }

                        return { ...rate, percentage: null }
                      }
                      return rate
                    })

                    return (
                      <Select.Option
                        key={product.id}
                        value={product.id}
                        label={product.id}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '4px 8px',
                            lineHeight: '1.2',
                            fontSize: '12px',
                            borderBottom: '1px solid #e8e8e8',
                          }}
                        >
                          <span
                            style={{
                              flex: 2,
                              textAlign: 'left',
                              borderRight: '1px solid #e8e8e8',
                              paddingRight: '8px',
                              wordWrap: 'break-word',
                              whiteSpace: 'normal',
                            }}
                          >
                            {product.name}
                          </span>

                          {/* <span
                          style={{
                            flex: 1,
                            textAlign: 'center',
                            borderRight: '1px solid #e8e8e8',
                            paddingRight: '8px',
                            paddingLeft: '8px',
                            wordWrap: 'break-word',
                            whiteSpace: 'normal',
                          }}
                        >
                          {Number(stockQuantity).toLocaleString('id-ID')}
                        </span> */}

                          {filteredDiscountRates.map((rate) => {
                            const discountedPrice =
                              rate.percentage !== null
                                ? (
                                    product.price -
                                    (product.price * rate.percentage) / 100
                                  ).toFixed(2)
                                : 0

                            return (
                              <span
                                key={rate.label}
                                onClick={() =>
                                  handlePriceClick(rate.label, product)
                                }
                                style={{
                                  flex: 1,
                                  textAlign: 'center',
                                  backgroundColor:
                                    selectedPrices[product.id] === rate.label
                                      ? '#52C41A'
                                      : 'transparent',
                                  cursor: 'pointer',
                                  paddingLeft: '8px',
                                  paddingRight: '8px',
                                  borderRight: '1px solid #e8e8e8',
                                  wordWrap: 'break-word',
                                  whiteSpace: 'normal',
                                }}
                              >
                                {Number(discountedPrice).toLocaleString(
                                  'id-ID'
                                )}
                              </span>
                            )
                          })}
                        </div>
                      </Select.Option>
                    )
                  })}
            </Select>
          </div>
          {/* <Button onClick={() => refetch()} loading={isFetching}>
        Refetch Barangs
      </Button> */}
        </div>
        {isLoading && <div className="loading-overlay"></div>}
      </div>
    </>
  )
}

export default StockSelectorTable
