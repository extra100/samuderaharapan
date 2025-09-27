import React, { useState, useEffect, useContext, useRef } from 'react'
import {
  Select,
  Badge,
  Table,
  Button,
  Form,
  Collapse,
  Row,
  Col,
  Typography,
  DatePicker,
  message,
  Switch,
  Spin,
  Checkbox,
} from 'antd'
import { useStokBarang } from './StokBarang'
import { useIdWarehouse } from './namaWarehouse'
import { useIdNamaBarang } from './NamaBarang'
import Input from 'antd/es/input/Input'

import { useIdNamaTag } from './NamaTag'
import { useIdContact } from './NamaContact'
import { useFiac } from './Fiac'
import { v4 as uuidv4 } from 'uuid'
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

import DateRangeSo from '../DateRangeSo'
import { useAddPesoMutation } from '../../hooks/pesoHooks'
import { SavePeso } from './savePeso'
import { deletePeso } from './deletePesos'

const PenyesuaianStok = () => {
  const [loadingSpinner, setLoadingSpinner] = useState(false) // State untuk spinner

  const { Panel } = Collapse
  const navigate = useNavigate()

  const { dataStokBarang, fetchStokBarang } = useStokBarang()

  const [selectedWarehouseId, setSelectedWarehouseId] = useState<any | null>(
    null
  )
  // console.log({selectedWarehouseId})
  const [selectedWarehouse, setSelectedWarehouse] = useState<any>(undefined)

  const [selectedDates, setSelectedDates] = useState<[string, string]>(['', ''])

  const formattedDate =
    selectedDates[0] !== ''
      ? dayjs(selectedDates[0], 'DD-MM-YYYY').format('YYYY-MM-DD')
      : dayjs().format('YYYY-MM-DD')

  const [selectedDate, setSelectedDate] = useState<string | undefined>()

  const { warehouseStock, stokLoading } = useWarehouseStock(
    formattedDate,
    selectedWarehouseId
  )
  // console.log({warehouseStock})
  // console.log({formattedDate})
  const userContext = useContext(UserContext)
  const { user } = userContext || {}

  const { data: barangs } = useGetBarangsQuery()

  const { data: gudangdb } = useGetWarehousesQuery()
  //   console.log({ gudangdb })

  const { data: akunBanks } = useGetAkunBanksQueryDb()

  const { data: tagDb } = useGetTagsQueryDb()

  const { idWarehouse } = useIdWarehouse()

  // const { idContact } = useIdContact('')
  const [warehouseName, setWarehouseName] = useState<string | null>(null)

  const { data: contacts } = useGetFilteredContactsByOutletQuery(
    warehouseName as any
  )

  const { data: controllings } = useGetControlQuery()
  const { savePesoData } = SavePeso()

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

  // console.log({contactssss})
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
      const parts = bank.name.split('_')
      return parts[1] === warehouseName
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
      (bank: { name: any; id: any }) => {
        const parts = bank.name.split('_')
        return parts[1] === warehouseName
      }
    )
    return matchingBankAccount ? matchingBankAccount.id : null
  }
  const [isLoading, setIsLoading] = useState(false)
  //loading
  useEffect(() => {
    const id = getBankAccountId()
    setBankAccountId(id as any)
  }, [warehouseName, akunBanks])
  const addPosMutation = useAddPesoMutation()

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
  const [dataSource, setDataSource] = useState<any[]>([])
  // console.log({ dataSource })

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

  const handleProductChanges = (values: any[]) => {
    setSelectedFinanceAccountIds(values)
  }

  const handleProductChange = (selectedId: any, record: any) => {
    const selectedProduct = barangs!.find((item) => item.id === selectedId)
    const hpp = selectedProduct?.hpp || 0

    setDataSource((prev) =>
      prev.map((item) =>
        item.finance_account_id === record.finance_account_id
          ? {
              ...item,
              finance_account_id: selectedId,
              qty: 1, // default qty baru
              error: undefined,
              price: hpp,
              subtotal: item.subtotal,
            }
          : item
      )
    )
  }

  // console.log({ selectedFinanceAccountIds })
  const [searchValue, setSearchValue] = useState('')

  const handleSearch = (value: any) => {
    setSearchValue(value)
  }

  const [dropdownVisible, setDropdownVisible] = useState(false)
  const [selectedPrices, setSelectedPrices] = useState<{
    [key: string]: string
  }>({})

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

  //tes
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
          const hpp = Number(item.hpp) || 0
          const finalPrice = Number(discountedPrices[item.id]) || hpp

          return {
            finance_account_id: item.id,
            finance_account_name: item.name,
            basePrice: hpp,
            price: finalPrice,
            qty: 1, // ✅ default qty 1
            selectedDiscount: selectedPrices[item.id] || 'Umum 2',
            selectedDiscountValue: selectedDiscounts[item.id] || 0,
            gapPrice:
              priceDifferences[item.id] || (hpp - finalPrice).toFixed(2),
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

  const [selectedContact, setSelectedContact] = useState<number | null>(null)
  const selectedContactName = selectedContact
    ? contacts?.find((contact) => contact.id === selectedContact)?.name
    : null
  // console.log({selectedContact})
  const handleContactChange = (value: number) => {
    setSelectedContact(value)
  }
  const { masihLoading, idContact } = useIdContact(firstGroupId as any)

  // console.log({ idContact })
  const [totalSubtotal, setTotalSubtotal] = useState<number>(0)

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
      const total = dataSource.reduce((total, item) => {
        const qty = Number(item.qty) || 0
        const price = Number(item.price) || 0
        return total + qty * price
      }, 0)

      setTotalSubtotal(total)
      setFormattedTotalSubtotal(total.toLocaleString('id-ID'))
    }

    calculateTotalSubtotal()
  }, [dataSource])

  const totalSemua = dataSource.reduce((total, item) => {
    const qty = Number(item.qty) || 0
    const price = Number(item.price) || 0
    return total + qty * price
  }, 0)

  const [amountPaid, setAmountPaid] = useState<number | null>(null)

  const [piutang, setPiutang] = useState<number>(0)

  useEffect(() => {
    setPiutang((totalSubtotal || 0) - (amountPaid || 0))
  }, [totalSubtotal, amountPaid])

  const { fiAc } = useFiac()

  const [selectedBank, setSelectedBank] = useState<any | null>(bankAccountName)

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

  const generateShortInvoiceId = (idOutlet: string): string => {
    const uuid = uuidv4()
    const timestamp = Date.now()
    const last4OfUUID = uuid.substr(uuid.length - 4)
    const shortNumber = parseInt(last4OfUUID, 16) % 10000

    return `PESO-${idOutlet}-${timestamp}-${String(shortNumber).padStart(
      5,
      '0'
    )}`
  }

  const [refNumber, setRefNumber] = useState<string>('')

  useEffect(() => {
    if (user) {
      setSelectedWarehouseId(user.id_outlet)

      const newRefNumber = generateShortInvoiceId(user.id_outlet)
      setRefNumber(newRefNumber)
    }
  }, [user])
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

  const handleSetAmountPaid = () => {
    setAmountPaid(totalSubtotal)
  }
  const [memo, setMemo] = useState('')

  const [error, setError] = useState<string | null>(null)
  const [isSaveDisabled, setIsSaveDisabled] = useState(false)
  const [clickedTime, setClickedTime] = useState<number | null>(null)

  // Gabungkan kondisi validasi dan kontrol waktu
  const isSaveDisabledFinal =
    (termIdSimpan !== 2 && termIdSimpan !== 0 && limitizeTrans) ||
    isSaveDisabled
  const isPostingRef = useRef(false) // Lock sinkron untuk cegah spam klik
  const {
    deletePesoInvoice,
    deletePesoLoading,
    deletePesoError,
    deletePesoSuccess,
  } = deletePeso()

  const handleSave = async () => {
    if (isPostingRef.current) return
    isPostingRef.current = true
    setIsSaveDisabled(true)
    setClickedTime(Date.now())
    setLoadingSpinner(true)

    const saveIdTags = selectTag
      .map((id: number) => {
        const tag = tagDb?.find((item: any) => item.id === id)
        return tag ? { id: tag.id, name: tag.name } : null
      })
      .filter(Boolean)

    const accountMap = akunBanks?.reduce((map: any, warehouse: any) => {
      map[warehouse.name] = warehouse.id
      return map
    }, {})
    const accountId = accountMap[selectedBank as any]
    setYangMana(accountId)

    const saveNameContact = idContact.reduce((map: any, warehouse: any) => {
      map[warehouse.id] = warehouse.name
      return map
    }, {})
    const saveContactName = saveNameContact[selectedContact as any]

    const saveNamaGudang = idWarehouse.reduce((map: any, warehouse: any) => {
      map[warehouse.id] = warehouse.name
      return map
    }, {})
    const simpanGudang = saveNamaGudang[selectedWarehouseId as any]

    let dueDate = formatDate(selectedDates[1])
    if (termIdSimpan === 2) {
      dueDate = formatDate(selectedDates[0])
    }

    const witholdings = amountPaid
      ? [
          {
            witholding_account_id: accountId || bankAccountId,
            name: selectedBank || bankAccountName,
            down_payment: amountPaid,
            witholding_percent: 0,
            witholding_amount: 0,
            status: 0,
            id: 0,
            trans_date:
              selectedDates[0] !== ''
                ? dayjs(selectedDates[0], 'DD-MM-YYYY').format('YYYY-MM-DD')
                : dayjs().format('YYYY-MM-DD'),
          },
        ]
      : []

    let invoiceData = {
      account_id: 164,
      jalur: 'penyesuaian stok',
      attachment: [],
      memo: refNumber,
      ref_number: refNumber,
      tages: saveIdTags.map((tag) => ({
        id: tag?.id || tagId,
        name: tag?.name || tagName,
      })),
      trans_date: formatDate(selectedDates[0]),
      type_id: 2,
      warehouse_id: selectedWarehouseId,

      id: 212,
      ref_transaksi: 0,
      status_id: status,
      unique_id: 212,
      due_date: dueDate,
      contact_id: selectedContact || 0,
      sales_id: null,
      include_tax: 0,
      term_id: termIdSimpan || 2,
      amount: totalSubtotal || 0,
      amount_after_tax: 0,
      reason_id: 'unvoid',
      message: memo || '',
      items: dataSource.map((item) => {
        const matchingStock = productQuantities[item.finance_account_id]
        const latest_stock = matchingStock - item.qty

        const qty = Number(item.qty) || 0
        const price = Number(item.price) || 0
        const subtotal = qty * price

        return {
          diff_qty: qty,
          price,
          product_id: item.finance_account_id || 0,
          unit_id: item.unit_id || 0,

          qty,
          id: 123,
          amount: subtotal,
          discount_amount: item.gapPrice || item.input_diskon_manual || 0,
          finance_account_id: item.finance_account_id || 0,
          discount_percent: item.selectedDiscountValue || 0,
          name: item.finance_account_name || null,
          tax_id: null,
          desc: '',
          qty_update: latest_stock || 0,
          satuan: item.name || null,
          nilai_diskon_manual: item.input_diskon_manual || 0,
          subtotal,
          basePrice: Number(discountedPrices[item.id]) || item.basePrice,
          discount_name: selectedPrices[item.id] || 'Umum 2',
          gapPrice: item.gapPrice || item.input_diskon_manual || 0,
        }
      }),

      witholdings,
      contacts: [
        {
          id: selectedContact || 0,
          name: saveContactName || 'botak',
        },
      ],
      warehouses: [
        {
          warehouse_id: selectedWarehouseId,
          name: simpanGudang,
        },
      ],

      due: piutang || 0,
      down_payment: amountPaid || 0,
      down_payment_bank_account_id: accountId || bankAccountId || 0,
      witholding_account_id: accountId || bankAccountId || 0,
      tags: selectTag || tagId,
      witholding_amount: 0,
      witholding_percent: 0,
      column_name: '',
      externalId: 0,
    }
    try {
      const result = await savePesoData(invoiceData)
      console.log({ result })

      if (!result?.success || !result.data) {
        message.error(
          result?.message || 'Gagal menyimpan invoice. Coba lagi nanti.'
        )
        return
      }

      const transactions = result.data.id
      console.log({ transactions })
      if (transactions.length === 0) {
        message.error('❌ Tidak ada transaksi di response API')
        // rollback langsung karena invoice sudah dibuat tapi data tidak valid
        await deletePesoInvoice(result.data.id)
        return
      }
      const transactionId = result.data.id
      const transDate = transactions.trans_date
      const items = result.data.items || []

      if (items.length === 0) {
        message.error('❌ Tidak ada transaksi di response API')
        // rollback langsung karena invoice sudah dibuat tapi data tidak valid
        await deletePesoInvoice(result.data.id)
        return
      }
      const itemsId = items[0].id

      invoiceData = {
        ...invoiceData,
        id: result.data.id,
        unique_id: result.data.id,
        witholdings:
          invoiceData.witholdings.length > 0
            ? invoiceData.witholdings.map((w) => ({
                ...w,
                id: transactionId,
                trans_date: transDate,
              }))
            : [],
        items:
          invoiceData.items.length > 0
            ? invoiceData.items.map((w) => ({
                ...w,
                id: itemsId,
              }))
            : [],
      }

      addPosMutation.mutate(invoiceData as any, {
        onSuccess: () => {
          message.success(result?.message || 'Transaksi berhasil disimpan!')
          navigate(`/detailpeso/${refNumber}`)
        },
        onError: async (error: any) => {
          message.error(
            error?.message || 'Terjadi kesalahan saat menyimpan transaksi.'
          )
          // rollback kalau gagal simpan ke POS
          await deletePesoInvoice(result.data.id)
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

  const [stockQuantities, setStockQuantities] = useState<
    Record<string, number>
  >({})

  useEffect(() => {
    const newStockQuantities: Record<string, number> = {}
    barangs?.forEach((product) => {
      const stockQuantity =
        warehouseStock.find((stock: any) => stock.id === product.id)?.stock || 0
      newStockQuantities[product.id] = stockQuantity
    })
    setStockQuantities(newStockQuantities)
  }, [barangs, warehouseStock])

  const columns = [
    {
      title: 'Kode',
      dataIndex: 'finance_account_id',
      key: 'finance_account_id',
      align: 'center',
      render: (finance_account_id: any, record: any) => {
        const account = barangs?.find((acc) => acc.id === finance_account_id)

        const encodedProduct = encodeURIComponent(
          JSON.stringify({
            finance_account_id,
            id: record?.finance_account_id,
          })
        )

        const href = `https://app.kledo.com/#/reports/warehouse-stock-movement?date_from=2025-05-10&date_to=2025-06-10&per_page=15&product_id=${encodedProduct}&warehouse_id=${selectedWarehouseId}`

        return (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: '#1890ff', textDecoration: 'none' }}
          >
            {account?.code || finance_account_id}
          </a>
        )
      },
    },
    {
      title: 'Item',
      dataIndex: 'finance_account_id',
      key: 'finance_account_id',
      align: 'left',
      className: 'wrap-text',
      render: (id: any, record: any) => (
        <Select
          showSearch
          placeholder="Barang"
          style={{ width: '420px' }}
          optionFilterProp="label"
          onChange={(selectedId) => handleProductChange(selectedId, record)}
          value={id}
        >
          {barangs?.map((product) => {
            const stockQuantity =
              warehouseStock.find((stock: any) => stock.id === product.id)
                ?.stock || 0

            if (stockQuantity === 0) return null

            return (
              <Select.Option
                key={product.id}
                value={product.id}
                label={product.name}
              >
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
      ),
    },

    {
      title: 'Qty',
      dataIndex: 'qty',
      key: 'qty',
      align: 'center',
      render: (qty: number, record: any) => {
        const stockQuantity =
          warehouseStock.find(
            (stock: any) => stock.id === record.finance_account_id
          )?.stock || 0

        return (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <NumericFormat
              value={qty}
              allowNegative={true}
              thousandSeparator="."
              decimalSeparator=","
              onValueChange={({ floatValue }) => {
                if (floatValue === undefined || isNaN(floatValue)) return

                const isOverStock = floatValue > stockQuantity

                setDataSource((prev) =>
                  prev.map((item) =>
                    item.finance_account_id === record.finance_account_id
                      ? {
                          ...item,
                          qty: floatValue,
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
              style={{ textAlign: 'center', width: '70px' }}
            />
          </div>
        )
      },
    },

    {
      title: 'Harga',
      dataIndex: 'hpp',
      key: 'hpp',
      align: 'center',
      render: (_: any, record: any) => {
        const product = barangs?.find(
          (item) => item.id === record.finance_account_id
        )
        const hpp = product?.hpp || 0

        return (
          <div style={{ textAlign: 'right' }}>
            {hpp.toLocaleString('id-ID')}
          </div>
        )
      },
    },

    {
      title: 'Subtotal',
      dataIndex: 'subtotal',
      key: 'subtotal',
      align: 'right',
      render: (_: any, record: any) => {
        const qty = Number(record.qty) || 0
        const price = Number(record.price) || 0
        const subtotal = qty * price

        return <div>{subtotal.toLocaleString('id-ID')}</div>
      },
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

  return (
    <>
      <div className={`page-container ${isLoading ? 'loading' : ''}`}>
        <div
          className="content"
          style={{
            background: 'white',
            padding: '20px',
            // marginBottom: '10px',
            borderRadius: '10px 10px 0px 0px',
            fontSize: '30px',
            borderBottom: '1px',
            color: 'orange',
          }}
        >
          Tambah Penyesuaian Stok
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
                <span style={labelStyle}>No Invoice</span>
                <span style={labelColonStyle}>:</span>
                <Input style={{ width: '70%' }} value={refNumber} readOnly />
              </Col>

              <Col span={12}>
                <span style={labelStyle}>Outlet</span>
                <span style={labelColonStyle}>:</span>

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
                  disabled={!user?.isAdmin}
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
              <br />
              <br />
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
            <DateRangeSo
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
                onChange={handleProductChanges}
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
                    .map((product) => {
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

                            <span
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
                            </span>
                          </div>
                        </Select.Option>
                      )
                    })}
              </Select>
            )}

            <Table
              dataSource={dataSource}
              columns={filteredColumns as any}
              rowKey="finance_account_id"
              style={{ marginTop: '20px', marginBottom: '20px' }}
              pagination={false}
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
                  <span style={labelStyle}>Pesan</span>
                  <span style={labelColonStyle}>:</span>
                  <Input
                    style={{ width: '70%' }}
                    value={memo}
                    onChange={(e) => setMemo(e.target.value)}
                  />
                </Col>
              </Row>
              <Row>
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
        <div></div>
        {isLoading && <div className="loading-overlay"></div>}
      </div>
    </>
  )
}

export default PenyesuaianStok
