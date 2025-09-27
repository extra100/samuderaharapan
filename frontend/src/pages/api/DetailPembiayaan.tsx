import React, { memo, useEffect, useRef, useState } from 'react'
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
  Badge,
  Checkbox,
} from 'antd'
import { useGetReturnByIdQuery } from '../../hooks/returnHooks'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { AiOutlinePrinter } from 'react-icons/ai'
import PosPrintKomponent from './PosPrintCok'
import moment from 'moment'
import dayjs from 'dayjs'
import { useFiac } from './Fiac'
import { saveToApiNextPayment } from './NextPayment'
import { useReactToPrint } from 'react-to-print'
import PrintPembiayaan from './PrintPembiayaan'
import { useIdInvoice } from './takeSingleInvoice'
import { useIdWarehouse } from './namaWarehouse'
import {
  useGetContactsQuery,
  useGetContactsQuerysa,
  // useGetContactsQueryIdKontak,
} from '../../hooks/contactHooks'
import { useGetAkunBanksQueryDb } from '../../hooks/akunBankHooks'
import { useGetWarehousesQuery } from '../../hooks/warehouseHooks'
import { NumericFormat } from 'react-number-format'

import type { Dayjs } from 'dayjs'
import { useVoidInvoice } from './voidInvoice'
import { useUnvoidInvoice } from './unvoidInvoice'
import SingleDate from '../SingleDate'

import {
  EyeOutlined,
  FileSearchOutlined,
  RetweetOutlined,
  RollbackOutlined,
  RotateLeftOutlined,
  EditOutlined,
  CloseCircleOutlined,
  UndoOutlined,
  PrinterOutlined,
  CarOutlined,
} from '@ant-design/icons'
import { useDeletePembiayaan } from './useDeletePembiayaan'
import { useRedData } from '../../badgeMessage'
import { TakeInvoicesFromKledoBasedOnDate } from '../takeInvoiceFromKledoBasedOnDate'
import { useGetPembelianByIdQuery } from '../../hooks/pembelianHooks'
import {
  useGetPembiayaanByIdQuery,
  useUpdatePembiayaanMutation,
} from '../../hooks/pembiayaanHooks'
import { TakeInvoicesPembiayaanFromKledoBasedOnDate } from '../TakeInvoicesPembiayaanFromKledoBasedOnDate'
import { Pembiayaan } from '../../types/Pembiayaan'

const { Title, Text } = Typography
const { Option } = Select

const DetailPembiayaan: React.FC = () => {
  const [showButtons, setShowButtons] = useState(false)
  const currentDate = dayjs()
  const [startDate, setStartDate] = useState<Dayjs>(currentDate)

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
  const { ref_number } = useParams<{ ref_number?: string }>()
  console.log({ ref_number })

  const updatePosMutation = useUpdatePembiayaanMutation()
  //
  const { data: allTransactions } = useGetPembiayaanByIdQuery(ref_number as any)

  const getPosDetail = allTransactions?.find(
    (transaction: any) => transaction.ref_number === ref_number
  )

  const { data: allreturns } = useGetReturnByIdQuery(ref_number as string)

  const { data: contacts } = useGetContactsQuery()
  const { data: akunBanks } = useGetAkunBanksQueryDb()

  const getReturDetail = allreturns?.filter(
    (balikin: any) =>
      balikin.memo === ref_number &&
      balikin.items?.some((item: any) => item.qty > 0)
  )

  const totalAmountRetur =
    getReturDetail
      ?.flatMap((balikin: any) => balikin.items || []) // Menggabungkan semua items
      .reduce((sum: number, item: any) => sum + (item.amount || 0), 0) || 0

  //delete
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<number | null>(
    null
  )
  const IdYangAkanDiDelete = getPosDetail?.id

  const memorandum = getPosDetail?.ref_number
  const refNumber = getPosDetail?.ref_number

  // console.log({memorandum})

  const tanggalTransaksi = getPosDetail?.trans_date
  const ketVoid = getPosDetail?.reason_id
  // console.log({ memorandum })
  const idUnikKledo = getPosDetail?.id
  const pesan = getPosDetail?.message
  const { hapusLoading, isDeleted } = useDeletePembiayaan(
    selectedInvoiceId ?? 0
  )
  const { getIdAtInvoice } = useIdInvoice(ref_number || '')
  // console.log({ getIdAtInvoice })
  // console.log({ ref_number })
  const invoiceId = getIdAtInvoice ? getIdAtInvoice.id : null
  // console.log({invoiceId})
  // const refNumber = getIdAtInvoice ? getIdAtInvoice.ref_number : null
  console.log({ refNumber })
  const handleDelete = () => {
    if (IdYangAkanDiDelete) {
      setSelectedInvoiceId(IdYangAkanDiDelete)
      message.loading('Deleting invoice...')
    }
  }
  useEffect(() => {
    if (isDeleted) {
      message.success('Invoice deleted successfully')
      setSelectedInvoiceId(null)
    }
  }, [isDeleted])
  //delete\\
  const items = getPosDetail?.items || []

  const gudangName = getPosDetail?.warehouses?.[0]?.name
  const kontakId = getPosDetail?.contacts?.[0]?.id
  const namaKontak = getPosDetail?.contacts?.[0]?.name
  const gudangId = getPosDetail?.warehouses?.[0]?.warehouse_id

  const idididid = getPosDetail?.items?.[0]?.id
  const amountsPerBaris = items.map((item: any) => {
    const amount = item.amount || 0
    const qty = item.qty || 1 // Pastikan qty tidak nol
    return qty > 0 ? amount / qty : 0
  })

  const { data: contactjir } = useGetContactsQuerysa(kontakId as any)
  const kontakringan = contactjir?.[0]?.name

  const langka = getPosDetail?.id

  const tagName = getPosDetail?.tages?.map((tag: any) => tag.name) || []

  const witholdings = getPosDetail?.witholdings || []
  const amount = getPosDetail?.amount ?? 0

  const totalDownPayment = witholdings
    .filter((witholding: any) => witholding.status === 0)
    .reduce((sum: number, witholding: any) => {
      return sum + (witholding.down_payment || 0)
    }, 0)

  const due = amount - totalDownPayment - totalAmountRetur
  // console.log({due})
  const totalDiscount = items.reduce((total: number, item: any) => {
    return total + (item.discount_amount || 0)
  }, 0)
  const subTotal = totalDiscount + amount
  const finalTotalAgterRetur = amount - (totalAmountRetur || 0)
  const finalDueAfterRerur = due - (totalAmountRetur || 0)

  const { fiAc } = useFiac()

  const [amountPaid, setAmountPaid] = useState<number | null>(null)
  // console.log({amountPaid})
  useEffect(() => {}, [finalDueAfterRerur, amountPaid])
  const simpanSisaPiutrang = amount - (amountPaid ?? 0)
  // console.log({simpanSisaPiutrang})
  // const roundUpIndonesianNumber = (value: number | null): string => {
  //   if (value === null) return ''
  //   return new Intl.NumberFormat('id-ID', {
  //     style: 'decimal',
  //     minimumFractionDigits: 0,
  //     maximumFractionDigits: 0,
  //   }).format(value)
  // }
  const roundUpIndonesianNumber = (value: number | null): string => {
    if (value === null) return ''
    return new Intl.NumberFormat('id-ID', {
      style: 'decimal',
    }).format(value)
  }

  const [selected, setSelected] = useState<'CASH' | 'TRANSFER' | null>(null)
  // console.log({selected})

  const handleChange = (value: 'CASH' | 'TRANSFER') => {
    setSelected(value)
  }
  const isPaymentValid = (amountPaid ?? 0) > 0 && selected !== null

  const handleAmountPaidChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value)

    if (!isNaN(value) && value <= due) {
      setAmountPaid(value)
    } else {
      alert('Jumlah bayar tidak boleh melebihi total tagihan')
    }
  }
  const handleSetAmountPaid = () => {
    setAmountPaid(due)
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

  const today = dayjs().format('DD-MM-YYYY')
  const { saveNextPayment } = saveToApiNextPayment()
  const handleVoid = async (values: any) => {
    if (!langka) {
      message.error('Menyebabkan double data')
      return
    }

    const existingInvoice = allTransactions?.find(
      (transaction) => transaction.id === langka
    )

    if (!existingInvoice) {
      message.error('Melebihi batas pembatalan')
      return
    }

    try {
      const updatedInvoice: Pembiayaan = {
        ...existingInvoice,
        reason_id: 'void',
      }

      updatePosMutation.mutate(updatedInvoice, {
        onSuccess: () => {
          // message.success(response.message || 'Transaksi berhasil dibatalkan dan diperbarui!')
          setLoadingSpinner(true)

          setTimeout(() => {
            setLoadingSpinner(false)
            // navigate('/listvoid')
          }, 3000)
        },
        onError: (error) => {
          const errorMessage =
            error?.message || 'Terjadi kesalahan saat memperbarui database'
          message.error(errorMessage)
          console.error('Error saat update POS:', error)
        },
      })
    } catch (error: any) {
      console.error('Error saat void invoice:', error)
      message.error(
        error?.message || 'Terjadi kesalahan saat melakukan void invoice'
      )
    }
  }

  const [loadingSpinner, setLoadingSpinner] = useState(false)
  //tene
  const { getInvPembiayaanFromKledoa } =
    TakeInvoicesPembiayaanFromKledoBasedOnDate(
      tanggalTransaksi as any,
      tanggalTransaksi as any,
      gudangId as any,
      memorandum as any
    )
  const isDataReady = !!getInvPembiayaanFromKledoa

  // console.log({ getInvPembiayaanFromKledoa })

  // const handleUnVoid = (values: any) => {
  //   if (langka) {
  //     const existingInvoice = allTransactions?.find(
  //       (transaction) => transaction.id === langka
  //     )

  //     if (existingInvoice) {
  //       unvoidInvoice(langka as any)
  //         .then(() => {
  //           const updatedInvoice: Pembiayaan = {
  //             ...existingInvoice,
  //             reason_id: 'unvoid',
  //           }

  //           // Lanjutkan dengan mutasi untuk memperbarui database
  //           updatePosMutation.mutate(updatedInvoice, {
  //             onSuccess: () => {
  //               message.success('Transaksi berhasil dibatalkan dan diperbarui!')
  //               setLoadingSpinner(true)

  //               setTimeout(() => {
  //                 setLoadingSpinner(false)
  //                 navigate('/listvoid')
  //               }, 3000)
  //             },
  //             onError: (error) => {
  //               message.error(
  //                 `Terjadi kesalahan saat memperbarui database: ${error.message}`
  //               )
  //             },
  //           })
  //         })
  //         .catch((error) => {
  //           message.error(
  //             `Terjadi kesalahan saat void invoice: ${error.message}`
  //           )
  //         })
  //     } else {
  //       message.error('Melebihi batas pembatalan:')
  //     }
  //   } else {
  //     message.error('Menyebabkan double data')
  //   }
  // }

  const [selectedDates, setSelectedDates] = useState<string>()

  const handleDateRangeSave = (startDate: string) => {
    setSelectedDates(startDate)
  }
  const formatDate = (dateString: any) => {
    const [day, month, year] = dateString.split('-')
    return `${year}-${month}-${day}`
  }
  const handleFormSubmit = async (values: any) => {
    const accountMap = fiAc?.children?.reduce((map: any, warehouse: any) => {
      map[warehouse.name] = warehouse.id
      return map
    }, {})

    const accountId = accountMap[selectedBank as any]

    if (!langka) {
      console.error('No valid ref_number found.')
      return
    }

    const invoiceData = {
      witholdings: [
        {
          witholding_account_id: accountId || bankAccountId,
          name: selectedBank || bankAccountName,
          down_payment: amountPaid || 0,
          witholding_percent: 0,
          witholding_amount: 0,
          status: 0,
          trans_date: selectedDates
            ? dayjs(selectedDates).format('YYYY-MM-DD')
            : dayjs().format('YYYY-MM-DD'), // fallback tanggal hari ini
          id: 22,
          via: selected || '-',
        },
      ],
    }

    // Buat payload untuk save pembayaran
    const payload = {
      amount: amountPaid || 0,
      attachment: [],
      bank_account_id: accountId || bankAccountId,
      business_tran_id: langka,
      witholding_amount: 0,
      memo: memorandum,
      trans_date: selectedDates
        ? dayjs(selectedDates).format('YYYY-MM-DD')
        : dayjs().format('YYYY-MM-DD'), // fallback tanggal hari ini
      witholdings: [],
    }

    try {
      const response = await saveNextPayment(payload)

      if (!response?.success) {
        message.error(response?.message || 'Gagal menyimpan pembayaran')
        return
      }

      const existingInvoice = allTransactions?.find(
        (transaction) => transaction.id === langka
      )

      if (!existingInvoice) {
        console.error('Invoice dengan ID tidak ditemukan:', langka)
        return
      }

      const updatedWithholdings = [
        ...existingInvoice.witholdings,
        ...invoiceData.witholdings,
      ]

      const updatedInvoice = {
        ...existingInvoice,
        witholdings: updatedWithholdings,
      }
      console.log('Updated Invoice to Submit:', updatedInvoice)

      updatePosMutation.mutate(updatedInvoice as any, {
        onSuccess: () => {
          message.success('Pembayaran dan invoice berhasil diperbarui!')
          navigate(`/getnextpaymnet/${memorandum}`)
        },
        onError: (error) => {
          message.error(error?.message || 'Gagal memperbarui invoice')
          console.error('Error saat update POS:', error)
        },
      })
    } catch (error: any) {
      console.error('Error saat menyimpan pembayaran:', error)
      message.error(
        error?.message || 'Terjadi kesalahan saat menyimpan pembayaran'
      )
    }
  }

  const printBiaya = useRef<HTMLDivElement>(null)

  const printNotaHandler = useReactToPrint({
    content: () => printBiaya.current,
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

  const [refNumbers, setRefNumber] = useState('')
  const { voidInvoice, voidLoading, voidError, voidSuccess } = useVoidInvoice()
  const { unvoidInvoice } = useUnvoidInvoice()

  const navigate = useNavigate()

  const menu = (
    <Menu>
      <Menu.Item key="lihatAudit" icon={<FileSearchOutlined />}>
        Lihat Audit
      </Menu.Item>

      {getPosDetail?.reason_id === 'unvoid' && (
        <Menu.Item
          key="void"
          icon={<CloseCircleOutlined />}
          onClick={() => {
            handleVoid(null)
            handleDelete()
          }}
          disabled={voidLoading || totalAmountRetur > 0}
        >
          {voidLoading ? 'Proses Void...' : 'Void'}
        </Menu.Item>
      )}

      <Menu.Item
        key="edit"
        icon={<EditOutlined />}
        onClick={() => {
          navigate(`/edittransaksi/${ref_number}`)
        }}
        disabled={totalAmountRetur > 0}
      >
        Edit
      </Menu.Item>
    </Menu>
  )

  const { hasRedData } = useRedData()

  const columns = [
    // {
    //   title: 'Nu',
    //   key: 'no',
    //   align: 'center',
    //   render: (_: any, __: any, index: number) => (
    //     <div style={{ textAlign: 'center' }}>{index + 1}</div>
    //   ),
    // },
    {
      title: 'Deskripsi',
      dataIndex: 'name',
      key: 'name',
      align: 'left',
      render: (name: string, record: any) => {
        const productId = record?.finance_account_id
        const productName = name

        const encodedProduct = encodeURIComponent(
          JSON.stringify({ name: productName, id: productId })
        )

        const dateFrom = dayjs(getPosDetail?.trans_date)
          .startOf('month')
          .format('YYYY-MM-DD')
        const dateTo = dayjs(getPosDetail?.trans_date)
          .endOf('month')
          .format('YYYY-MM-DD')
        const warehouseId = getPosDetail?.warehouses?.[0]?.warehouse_id

        const href = `https://app.kledo.com/#/reports/warehouse-stock-movement?date_from=${dateFrom}&date_to=${dateTo}&per_page=15&product_id=${encodedProduct}&warehouse_id=${warehouseId}`

        return (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: '#1890ff', textDecoration: 'none' }} // Hapus underline
          >
            {productName}
          </a>
        )
      },
    },

    {
      title: 'Total',
      dataIndex: 'amount',
      key: 'amount',
      align: 'center',
      render: (amount: number) => (
        <div style={{ textAlign: 'right' }}>
          {amount !== undefined ? roundUpIndonesianNumber(amount) : 'Rp 0'}
        </div>
      ),
    },
  ]
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false)
    }, 2000)
    return () => clearTimeout(timer)
  }, [])
  return (
    <div style={{ padding: '20px' }}>
      <Card
        title={
          <Row align="middle" justify="space-between">
            <Col>
              {(() => {
                const amount = getPosDetail?.amount ?? 0

                const totalDownPayment = witholdings
                  .filter((witholding: any) => witholding.status === 0)
                  .reduce((sum: number, witholding: any) => {
                    return sum + (witholding.down_payment || 0)
                  }, 0)

                const due = amount - totalDownPayment - totalAmountRetur

                if (totalDownPayment === 0) {
                  return <Tag color="red">Belum Dibayar</Tag>
                } else if (due <= 0) {
                  return <Tag color="green">Lunas</Tag>
                } else {
                  return <Tag color="orange">Dibayar Sebagian</Tag>
                }
              })()}
            </Col>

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
                  <Spin size="small" /> // Menampilkan spinner saat loading
                ) : (
                  <svg
                    viewBox="64 64 896 896"
                    focusable="false"
                    data-icon="more"
                    width="2em" // Lebar ikon
                    height="2em" // Tinggi ikon
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M456 231a56 56 0 10112 0 56 56 0 10-112 0zm0 280a56 56 0 10112 0 56 56 0 10-112 0zm0 280a56 56 0 10112 0 56 56 0 10-112 0z" />
                  </svg>
                )}
              </a>
            </Dropdown>

            <Col>
              {showButtons && (
                <>
                  <div>
                    <button onClick={printNotaHandler}>Print Biaya</button>
                    <div style={{ display: 'none' }}>
                      <PrintPembiayaan ref={printBiaya} />
                    </div>
                  </div>

                  <div>
                    <button
                      onClick={() =>
                        navigate(
                          `/getkaskecilpembiayaanbasedondate/${refNumber}`
                        )
                      }
                      disabled={!isDataReady}
                      style={{
                        backgroundColor: isDataReady ? 'gold' : 'red',
                        color: 'black',
                        cursor: isDataReady ? 'pointer' : 'not-allowed',
                        padding: '8px 16px',
                        border: 'none',
                        borderRadius: '4px',
                      }}
                    >
                      SIMPAN KUNCI NOTA
                    </button>
                  </div>
                </>
              )}
            </Col>
          </Row>
        }
        // bordered
      >
        <span>
          {ketVoid === 'void' && (
            <span
              style={{ color: 'orange', fontWeight: 'bold', marginTop: '2px' }}
            >
              Void
            </span>
          )}
        </span>
        <Row>
          <Col span={12}>
            <div style={{ marginBottom: '0px' }}>
              <Text strong>Penerima:</Text>
            </div>
            <Title level={5} style={{ marginBottom: 0 }}>
              {kontakringan}
            </Title>
          </Col>
          <Col span={12}>
            <div style={{ marginBottom: '0px' }}>
              <Text strong>NOMOR:</Text>
            </div>
            {getPosDetail?.ref_number ? (
              <a
                href={`https://app.kledo.com/#/expenses/detail/${idUnikKledo}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Title
                  level={5}
                  style={{ margin: 0, color: '#1890ff', cursor: 'pointer' }}
                >
                  {getPosDetail.ref_number}
                </Title>
              </a>
            ) : (
              <Title level={5}>-</Title>
            )}
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <div style={{ marginBottom: '0px' }}>
              <Text strong>Tgl. Transaksi:</Text>
            </div>
            <Title level={5}>
              {formatDate(getPosDetail?.trans_date || '')}
            </Title>
          </Col>

          {getPosDetail?.memo && (
            <Col span={12}>
              <div style={{ marginBottom: '0px' }}>
                <Text strong>Ket:</Text>
              </div>
              <Text>{getPosDetail?.message}</Text>
            </Col>
          )}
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
            <Title level={5}>
              {getPosDetail?.tages?.map((tag: any) => tag.name).join(' - ') ||
                'No Tags'}
            </Title>
          </Col>
        </Row>
      </Card>

      {/* Transaction Table */}
      <Table
        dataSource={[...(getPosDetail?.items || [])]}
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
            {/* {totalAmountRetur > 0 && (
              <Row style={{ marginTop: '8px' }}>
                <Col span={12} style={{ textAlign: 'right' }}>
                  <Text strong style={{ color: 'blue' }}>Total Retur</Text>
                </Col>
                <Col span={12} style={{ textAlign: 'right' }}>
                  <Text strong style={{ color: 'blue' }}>
                    {roundUpIndonesianNumber(totalAmountRetur )}
                  </Text>
                </Col>
              </Row>
            )}


          */}

            <Divider style={{ margin: '16px 0' }} />

            <>
              {witholdings
                .filter(
                  (witholding: any) =>
                    witholding.status === 0 && witholding.down_payment !== 0
                )
                .map((witholding: any, index: number) => (
                  <Row key={index} style={{ marginTop: '8px' }}>
                    <Col span={12} style={{ textAlign: 'left' }}>
                      <a href={`/editpembiayaan/${memorandum}`}>
                        <Text
                          strong
                          style={{
                            color: 'blue',
                            fontSize: '16px',
                          }}
                        >
                          {witholding.name} - {witholding.trans_date}
                        </Text>
                      </a>
                    </Col>
                    <Col span={12} style={{ textAlign: 'right' }}>
                      <Text strong style={{ color: 'blue', fontSize: '16px' }}>
                        {roundUpIndonesianNumber(witholding.down_payment)}
                      </Text>
                    </Col>
                  </Row>
                ))}
            </>
          </Col>
        </Row>
      </div>
    </div>
  )
}

export default DetailPembiayaan
