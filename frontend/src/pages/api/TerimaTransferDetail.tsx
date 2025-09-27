import React, { useRef, useContext, useState } from 'react'
import { useReactToPrint } from 'react-to-print'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Button,
  Divider,
  Tag,
  Typography,
  Space,
  Modal,
  message,
  Dropdown,
} from 'antd'
import {
  ArrowLeftOutlined,
  PaperClipOutlined,
  PrinterOutlined,
  ShareAltOutlined,
  MoreOutlined,
} from '@ant-design/icons'
import {
  useGetDanaPenjualanByIdQuery,
  useUpdateDanaPenjualanMutation,
} from '../../hooks/danaPenjualanHooks'
import { useSaveTransferDanaKeKledo } from './useSaveTransferDanaKeKledo'
import { useGetAkunBankLengkapsQueryDb } from '../../hooks/biayaHooks'
import PrintBuktiTransferDana from './PrintBuktiTransferDana'
import dayjs from 'dayjs'
import UserContext from '../../contexts/UserContext'
import { useDeleteBankTransaction } from './useDeleteBankTransaction'

const { Title, Text } = Typography

export default function TerimaTransferDetail() {
  const userContext = useContext(UserContext)
  const { user } = userContext || {}
  let idOutletLoggedIn: number = 0
  if (user) {
    idOutletLoggedIn = Number(user.id_outlet)
  }

  const { ref_number } = useParams<{ ref_number: string }>()
  const navigate = useNavigate()
  const printNota = useRef<HTMLDivElement>(null)

  const { data: detailbyRef, refetch } = useGetDanaPenjualanByIdQuery(
    ref_number as string
  )
  const { data: akunBankLengkap } = useGetAkunBankLengkapsQueryDb()
  const { mutate: updateTransderDana } = useUpdateDanaPenjualanMutation()
  const { saveTransferData } = useSaveTransferDanaKeKledo()

  const printNotaHandler = useReactToPrint({
    content: () => printNota.current,
  })

  const menu = (
    <div style={{ display: 'flex', gap: 8 }}>
      <Button icon={<ShareAltOutlined />}>Bagikan</Button>
      <Button icon={<PrinterOutlined />} onClick={printNotaHandler}>
        Print
      </Button>
    </div>
  )

  const data = detailbyRef?.[0]
  const amount = data?.amount
  const transDate = data?.trans_date
  const statusId = data?.status_id
  const bankDariId = data?.status_id
  const idUnikKledo = data?.id
  const bankTujuanName =
    akunBankLengkap?.find((b) => b.id === data?.to_bank_account_id)?.name || ''
  const bankDariName =
    akunBankLengkap?.find((b) => b.id === data?.from_bank_account_id)?.name ||
    ''
  const tagNamesString = data?.tages?.map((tag) => tag.name).join(', ') || ''
  //

  const [loadingSpinner, setLoadingSpinner] = useState(false)
  const isPostingRef = useRef(false)
  const { deleteBankTransaction } = useDeleteBankTransaction()

  const handleApprove = async () => {
    if (!data?.ref_number) {
      message.error('Ref number tidak ditemukan')
      return
    }

    setLoadingSpinner(true)
    isPostingRef.current = true

    try {
      const payload = {
        ...data,
      }

      const result = await saveTransferData(payload)
      console.log('Save transfer result:', result)

      if (!result?.success || !result.data?.from?.id) {
        message.error(result?.message || 'Gagal menyimpan ke Kledo')
        return
      }

      const bankTransactionId = result.data.from.id
      const transDateFromResponse = result.data.from.trans_date

      const payloadUpdate = {
        ...data,
        id: bankTransactionId,
        status_id: 3,
        trans_date: transDateFromResponse,
        trans_time: dayjs().format('HH:mm:ss'),
      }

      updateTransderDana(payloadUpdate, {
        onSuccess: () => {
          message.success('Transfer berhasil disetujui')
          refetch()
          navigate(`/terimatransferdetail/${data.ref_number}`)
        },
        onError: async (error: any) => {
          message.error(
            error?.message || 'Gagal update status internal, rollback...'
          )
          await deleteBankTransaction(bankTransactionId)
        },
      })
    } catch (error: any) {
      console.error('Error approve transfer:', error)
      message.error(error?.message || 'Terjadi kesalahan saat approve transfer')
    } finally {
      setLoadingSpinner(false)
      isPostingRef.current = false
    }
  }

  const handleReject = () => {
    if (!data?.ref_number) return message.error('Ref number tidak ditemukan')
    updateTransderDana(
      { ...data, status_id: 2 },
      {
        onSuccess: () => {
          message.success('Transfer berhasil ditolak')
          refetch()
        },
        onError: () => {
          message.error('Gagal menolak transfer')
        },
      }
    )
  }

  const showConfirmApprove = () => {
    Modal.confirm({
      title: 'Approve Transfer',
      content: 'Apakah kamu yakin ingin Approve transfer ini?',
      okText: 'Ya, Approve',
      cancelText: 'Batal',
      okType: 'primary',
      onOk: handleApprove,
    })
  }

  const showConfirmReject = () => {
    Modal.confirm({
      title: 'Tolak Transfer',
      content: 'Apakah kamu yakin ingin menolak transfer ini?',
      okText: 'Ya, Tolak',
      cancelText: 'Batal',
      okType: 'danger',
      onOk: handleReject,
    })
  }

  return (
    <div style={{ padding: 24, background: '#f5f6fa' }}>
      <div
        style={{
          maxWidth: 900,
          margin: '0 auto',
          background: '#fff',
          padding: 32,
          borderRadius: 8,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div>
            <Title level={3}>{bankTujuanName}</Title>
            <Text strong>Transaksi: Terima Transfer </Text>
            <Tag
              color={
                statusId === 1
                  ? 'gold'
                  : statusId === 2
                  ? 'red'
                  : statusId === 3
                  ? 'green'
                  : 'default'
              }
            >
              {statusId === 1
                ? 'Pending'
                : statusId === 2
                ? 'Rejected'
                : statusId === 3
                ? 'Approved'
                : 'Unknown'}
            </Tag>
          </div>
          <Space>
            {menu}
            {statusId === 1 && idOutletLoggedIn === 2 && (
              <>
                <Button danger onClick={showConfirmReject}>
                  Reject
                </Button>
                <Button onClick={showConfirmApprove}>Approve</Button>
              </>
            )}

            <Button
              icon={<ArrowLeftOutlined />}
              style={{ backgroundColor: 'green', color: 'white' }}
              onClick={() => navigate(-1)}
            >
              Kembali
            </Button>
          </Space>
        </div>

        <Divider />

        <div style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <Text strong style={{ marginTop: 30 }}>
                Nomor
              </Text>
              <div>
                <a
                  href={`https://app.kledo.com/#/banks/${bankDariId}/transaction/detail/${idUnikKledo}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontSize: 12,
                    color: '#1677ff',
                    textDecoration: 'none',
                  }}
                >
                  {ref_number}
                </a>
              </div>

              <Text strong>Tanggal Transaksi</Text>
              <div>{transDate}</div>
            </div>
            <div>
              <Text strong>Tag</Text>
              <div>
                <Tag>{tagNamesString}</Tag>
              </div>
            </div>
          </div>

          <Divider />

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <Text strong>Deskripsi</Text>
              <div style={{ padding: '8px 0' }}>
                Terima transfer dari {bankDariName}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <Text strong>Total</Text>
              <div style={{ fontSize: 20, fontWeight: 'bold' }}>
                {Number(amount).toLocaleString('id-ID')}
              </div>
            </div>
          </div>

          <Divider />

          <Text strong>Attachment</Text>
          <div style={{ marginTop: 8 }}>
            <PaperClipOutlined />
            <Text style={{ marginLeft: 8 }}>-</Text>
          </div>
        </div>
      </div>

      {/* Hidden component for printing */}
      <div style={{ display: 'none' }}>
        <PrintBuktiTransferDana ref={printNota} />
      </div>
    </div>
  )
}
