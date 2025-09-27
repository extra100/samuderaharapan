import React, { useState, useEffect, useContext } from 'react'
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
  InputNumber,
} from 'antd'
import { useStokBarang } from './StokBarang'
import { useIdWarehouse } from './namaWarehouse'
import { useIdNamaBarang } from './NamaBarang'
import Input from 'antd/es/input/Input'
import DateRange from '../DateRange'
import TextArea from 'antd/es/input/TextArea'

import { useIdNamaTag } from './NamaTag'
import { useIdContact } from './NamaContact'
import { useFiac } from './Fiac'
import { SavePembelian } from './SavePembelian'
import { v4 as uuidv4 } from 'uuid'
import { useAddTransactionMutation } from '../../hooks/transactionHooks'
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
import { useGetSupplier } from '../../hooks/SupplierHooks'
import { useSupplierByTypeId } from './SupplierKledo'
import { useGetBankAccount } from '../../hooks/bankAccountHooks'
import { useAddPembelianMutation } from '../../hooks/pembelianHooks'
import { useLocation } from 'react-router-dom'

const NavigatePoSupplierKePembelian = () => {
  const [loadingSpinner, setLoadingSpinner] = useState(false) // State untuk spinner
  const location = useLocation()
  const { transfer } = location.state || {}
  const sumberData = transfer.items || []
  const refNumberNav = transfer.ref_number
  const idGudang = transfer.from_warehouse_id || 0
  const { data: dataSupplier } = useGetSupplier()

  const toWarehouseName =
    dataSupplier?.find((w) => w.id === transfer?.to_warehouse_id)?.name ?? '-'
  console.log({ toWarehouseName })
  const { Panel } = Collapse
  const navigate = useNavigate()

  const { dataStokBarang, fetchStokBarang } = useStokBarang()

  const [selectedWarehouseId, setSelectedWarehouseId] = useState<any | null>(
    null
  )
  console.log({ selectedWarehouseId })
  const [selectedWarehouse, setSelectedWarehouse] = useState<any>(undefined)
  const [selectedDates, setSelectedDates] = useState<[string, string]>(['', ''])

  const formattedDate = dayjs(selectedDates[0], 'DD-MM-YYYY').format(
    'YYYY-MM-DD'
  )

  const [selectedDate, setSelectedDate] = useState<string | undefined>()
  const { warehouseStock, stokLoading } = useWarehouseStock(
    formattedDate,
    selectedWarehouseId
  )
  const userContext = useContext(UserContext)
  const { user } = userContext || {}

  const { idaDataBarang } = useIdNamaBarang()
  const { data: barangs } = useGetBarangsQuery()

  const { data: gudangdb } = useGetWarehousesQuery()
  console.log({ gudangdb })

  // const { data: akunBankSuggestion } = useGetAkunBanksQueryDb()
  const { data: akunBankSuggestion } = useGetBankAccount()

  const { data: tagDb } = useGetTagsQueryDb()

  const { idWarehouse } = useIdWarehouse()
  const [warehouseName, setWarehouseName] = useState<string | null>(null)

  const { data: contacts } = useGetFilteredContactsByOutletQuery(
    warehouseName as any
  )

  const { data: controllings } = useGetControlQuery()
  const { savePembelian } = SavePembelian()

  //
  const { loading, takedueanContactStatusIdandMemoMny } =
    TakePiutangToPerContactStatusIdAndMemoMny('MNY', '2', warehouseName as any)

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
    if (!akunBankSuggestion || !warehouseName) return null

    const matchingBankAccount = akunBankSuggestion.find(
      (bank: { name: string }) => {
        const parts = bank.name.split('_')
        return parts[1] === warehouseName
      }
    )
    return matchingBankAccount ? matchingBankAccount.name : null
  }
  useEffect(() => {
    const name = getBankAccountName()
    setBankAccountName(name)
  }, [warehouseName, akunBankSuggestion])

  const getBankAccountId = () => {
    if (!akunBankSuggestion || !warehouseName) return null

    const matchingBankAccount = akunBankSuggestion.find(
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
  }, [warehouseName, akunBankSuggestion])
  const addPosMutation = useAddPembelianMutation()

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
  const [dataSource, setDataSource] = useState<any[]>([sumberData])
  console.log({ dataSource })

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

  const handleProductChange = (values: any[]) => {
    setSelectedFinanceAccountIds(values)
  }
  const [searchValue, setSearchValue] = useState('')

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

  const calculateDiscount = (basePrice: number, percentage: number): number => {
    return basePrice - basePrice * (percentage / 100)
  }

  const handleManualPriceChange = (value: number | null, record: any) => {
    const hargaBaru = value ?? 0

    setDataSource((prev) =>
      prev.map((item) =>
        item.finance_account_id === record.finance_account_id
          ? {
              ...item,
              price: hargaBaru,
              subtotal: (item.qty_ba || 0) * hargaBaru,
            }
          : item
      )
    )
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
      return akunBankSuggestion?.find((bank) =>
        bank.name.startsWith(`KAS PENJUALAN_${namaGudang}`)
      )
    }

    const matchingBank = findMatchingBank(namaBangke)

    if (matchingBank) {
      setSelectedBank(matchingBank.name)
    } else {
    }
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
  console.log({ termIdSimpan })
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

  const handleContactChange = (value: number) => {
    setSelectedContact(value)
  }

  const { masihLoading, SupplierList } = useSupplierByTypeId(1)

  const [totalSubtotal, setTotalSubtotal] = useState<number>(0)

  const nilaiPlatform =
    gudangdb?.find((contact: any) => contact.name === warehouseName)
      ?.platform || 0

  const formatRupiah = (number: any) => {
    return new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: 0,
    }).format(number)
  }
  const totalReceivable = SupplierList?.filter(
    (contact: any) => contact.group_name === warehouseId
  ).reduce((total: number, contact: any) => {
    const receivable = parseFloat(contact.receivable) || 0
    return total + receivable
  }, 0)
  const lastReceivable = totalReceivable + totalSubtotal

  const safeTotalReceivable = Number(lastReceivable) || 0
  const safeNilaiPlatform = Number(nilaiPlatform) || 0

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

    return `BUY-${idOutlet}-${timestamp}-${String(shortNumber).padStart(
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

  // const isSaveDisabled = !selectedContact || !bankAccountId || limitizeTrans;

  const handleSetAmountPaid = () => {
    setAmountPaid(totalSubtotal)
  }
  const [memo, setMemo] = useState('')

  const [error, setError] = useState<string | null>(null)
  const [isSaveDisabled, setIsSaveDisabled] = useState(false) // State untuk menonaktifkan tombol
  const [clickedTime, setClickedTime] = useState<number | null>(null)

  const handleSave = async () => {
    if (isSaveDisabled) return

    setIsSaveDisabled(true)
    setClickedTime(Date.now())
    setLoadingSpinner(true)

    const saveTag = tagDb?.reduce((map: any, tag: any) => {
      map[tag.name] = tag.id
      return map
    }, {})

    const saveIdTags = selectTag
      .map((id: number) => {
        const tag = tagDb?.find((item: any) => item.id === id)
        return tag ? { id: tag.id, name: tag.name } : null
      })
      .filter(Boolean)

    const accountMap = akunBankSuggestion?.reduce(
      (map: any, warehouse: any) => {
        map[warehouse.name] = warehouse.id
        return map
      },
      {}
    )
    const accountId = accountMap[selectedBank as any]
    setYangMana(accountId)

    const saveNameContact = SupplierList.reduce((map: any, warehouse: any) => {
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
            witholding_account_id: accountId || bankAccountId || 0,
            name: selectedBank || bankAccountName,
            down_payment: amountPaid,
            witholding_percent: 0,
            witholding_amount: 0,
            status: 0,
            id: 0,
            trans_date: formatDate(selectedDates[0]),
          },
        ]
      : []

    const invoiceData = {
      id: 313,
      jalur: 'pembelian',
      ref_number: refNumber,
      ref_transaksi: 0,
      status_id: status,
      unique_id: 313,
      trans_date: formatDate(selectedDates[0]),
      due_date: dueDate,
      contact_id: selectedContact,
      sales_id: null,
      include_tax: 0,
      term_id: termIdSimpan || 2,
      memo: refNumber,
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
          id: 123,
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
      witholding_account_id: accountId || bankAccountId || null,
      tags: selectTag || tagId,
      witholding_amount: 0,
      witholding_percent: 0,
      column_name: '',
      externalId: 0,
    }

    try {
      const result = await savePembelian(invoiceData)

      if (result?.success) {
        addPosMutation.mutate(invoiceData as any, {
          onSuccess: () => {
            message.success(result?.message || 'Transaksi berhasil disimpan!')
            navigate(`/sinkronpembelianpage/${refNumber}`)
          },
          onError: (error: any) => {
            message.error(
              error?.message || 'Terjadi kesalahan saat menyimpan transaksi.'
            )
            setTimeout(() => {
              setIsSaveDisabled(false)
            }, 2000)
          },
        })
      } else {
        message.error(
          result?.message || 'Gagal menyimpan invoice. Coba lagi nanti.'
        )
        setTimeout(() => {
          setIsSaveDisabled(false)
        }, 2000)
      }
    } catch (error: any) {
      console.error('Error:', error)
      if (error?.message?.includes('401')) {
        message.error(
          'Unauthorized: Token expired atau invalid. Silakan login lagi.'
        )
      } else {
        message.error(
          error?.message || 'Terjadi kesalahan saat menyimpan invoice.'
        )
      }
      setTimeout(() => {
        setIsSaveDisabled(false)
      }, 2000)
    } finally {
      setLoadingSpinner(false)
    }
  }

  useEffect(() => {
    if (isSaveDisabled) {
      const timer = setTimeout(() => {
        setIsSaveDisabled(false)
      }, 3000)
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
      title: 'Barangs',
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
      title: 'Permintaan Gudang',
      dataIndex: 'qty_minta',
      key: 'qty_minta',
      align: 'right',
    },

    {
      title: 'Tonase',
      dataIndex: 'tonase',
      key: 'tonase',
      align: 'right',
      render: (text: any, record: any, index: number) => (
        <InputNumber
          min={0}
          value={record.tonase ?? 0}
          formatter={(value) =>
            `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
          }
          parser={(value) => parseFloat((value ?? '0').replace(/\./g, ''))}
          //   onChange={(value) => handleTonaseChange(value, record._id)}
        />
      ),
    },

    {
      title: 'Qty BA',
      dataIndex: 'qty_ba',
      key: 'qty_ba',
      align: 'center',

      render: (text: any, record: any) => {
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
              value={text}
              allowNegative={false}
              thousandSeparator="."
              decimalSeparator=","
              onValueChange={(values) => {
                const { floatValue } = values
                if (floatValue === undefined || isNaN(floatValue)) return

                setDataSource((prev) =>
                  prev.map((item) =>
                    item.finance_account_id === record.finance_account_id
                      ? {
                          ...item,
                          qty_ba: floatValue,
                          subtotal: floatValue * (item.price || 0),
                        }
                      : item
                  )
                )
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
      dataIndex: 'price',
      key: 'price',
      align: 'center',

      render: (text: number, record: any) => {
        return (
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <InputNumber
              value={record.price}
              style={{ width: '120px', fontSize: '12px' }}
              formatter={(value) => `${Number(value).toLocaleString('id-ID')}`}
              parser={(value) => value?.replace(/\./g, '') || ''}
              onChange={(value) => handleManualPriceChange(value, record)}
            />
          </div>
        )
      },
    },

    {
      title: 'Subtotal',
      dataIndex: 'subtotal',
      key: 'subtotal',
      align: 'right',
      render: (text: any) => <div>{(text ?? 0).toLocaleString('id-ID')}</div>,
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
      { _id: controlId, name: updatedName },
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
  //tukah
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
            borderBottom: '1px',
          }}
        >
          Tambah Tagihan Pembelian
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
                <span style={labelStyle}>Nama Supplier</span>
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
                    value={toWarehouseName as any}
                    onChange={handleContactChange}
                  >
                    {SupplierList.map((item) => (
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
                              navigate(`/detailpiutangperkontak?id=${item.id}`)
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
                {/* <Badge
                  count={lastReceivable?.toLocaleString('id-ID', {
                    style: 'currency',
                    currency: 'IDR',
                    minimumFractionDigits: 0,
                  })}
                  style={{ backgroundColor: '#52c41a' }}
                /> */}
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
            </Row>

            <Row gutter={16} style={{ marginBottom: '10px' }}>
              <Col span={12}>
                <span style={labelStyle}>No Invoice</span>
                <span style={labelColonStyle}>:</span>
                <Input style={{ width: '70%' }} value={refNumberNav} readOnly />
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
            </div>

            <Table
              dataSource={sumberData}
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

              <Row gutter={16} style={{ marginBottom: '10px' }}>
                <Col span={12}>
                  <span style={labelStyle}>Pilih Bank</span>
                  <span style={labelColonStyle}>:</span>
                  <Select
                    showSearch // Menampilkan kolom pencarian
                    // placeholder="Pilih bank"
                    //bangkok
                    // value={bankAccountName || selectedBank}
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
                    {akunBankSuggestion?.map((e) => (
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
                <Button
                  onClick={handleSave}
                  type="primary"
                  style={{ marginTop: '10px', width: '45%' }}
                  // disabled={isSaveDisabledFinal}
                >
                  Simpan
                </Button>
              </Row>
            </Form>
          </div>
        </div>
        <div>
          {/* <div>
            <Select
              mode="multiple"
              placeholder="Pilih Barang"
              style={{ width: '100%', marginTop: '10px', alignItems: 'center' }}
              optionFilterProp="items"
              filterOption={false}
              onChange={handleProductChange}
              showSearch
              onSearch={handleSearch}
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
                    const filteredDiscountRates = discountRates.map((rate) => {
                      if (rate.label === 'Istimewa SP 23%') {
                        if (product.pos_product_category_id === 19) {
                          return { ...rate, percentage: 23 }
                        }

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
          </div> */}
        </div>
        {isLoading && <div className="loading-overlay"></div>}
      </div>
    </>
  )
}

export default NavigatePoSupplierKePembelian
