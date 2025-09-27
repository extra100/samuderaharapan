import React, { useContext, useEffect, useState } from 'react'
import { Table, Button, message, Card, Row, Col, Tag } from 'antd'
import { useNavigate, useParams } from 'react-router-dom'
import dayjs from 'dayjs'
import UserContext from '../../contexts/UserContext'
import { TakeIdReturPayment } from '../TakeIdReturPayment'
import { useBayarTagihanRetur } from './BayarTagihanRetur'
import Title from 'antd/es/typography/Title'
import Text from 'antd/es/typography/Text'
import { useGetTransactionByIdQuery } from '../../hooks/transactionHooks'
import {
  useGetReturnByIdQuery,
  useUpdateReturnMutation,
} from '../../hooks/returnHooks'
import { udeDeletePembayarnHutangRetur } from './udeDeletePembayarnHutangRetur'

const SaveReturDetailSourceKledo: React.FC = () => {
  const userContext = useContext(UserContext)
  const { user } = userContext || {}
  let idOutletLoggedIn = ''
  if (user) {
    idOutletLoggedIn = user.id_outlet
  }

  const { memorandum, selectedDate } = useParams<{
    memorandum: string
    selectedDate: string
  }>()
  console.log({ memorandum })
  const [search, setSearch] = useState<any>({
    memorandum,
    selectedDate,
  })

  const [transDateFrom, setTransDateFrom] = useState<string | null>(
    selectedDate as any
  )
  const [transDateTo, setTransDateTo] = useState<string | null>(
    selectedDate as any
  )

  const { BayarTagihanRetur } = useBayarTagihanRetur()

  const updateReturnMutation = useUpdateReturnMutation()
  const { deleteHutangRetur } = udeDeletePembayarnHutangRetur()

  const { getIdReturPayment } = TakeIdReturPayment(
    transDateFrom,
    transDateTo,
    search
  ) || { getIdReturPayment: [] }
  const firstPayment =
    getIdReturPayment && getIdReturPayment.length > 0
      ? getIdReturPayment[0]
      : null

  const { data } = useGetReturnByIdQuery(memorandum as any)
  console.log({ data })
  const getPosDetail = data?.find(
    (transaction: any) => transaction.ref_transaksi === memorandum
  )

  const idBank = getPosDetail?.witholding_account_id
  const refNumber = getPosDetail?.ref_transaksi
  const navigate = useNavigate()

  const handleSave = async () => {
    if (!getIdReturPayment || getIdReturPayment.length === 0) {
      message.error('Data pembayaran retur tidak ditemukan.')
      return
    }

    const firstPayment = getIdReturPayment[0]

    const dataToSave = {
      amount: firstPayment.due || 0,
      attachment: [],
      bank_account_id: idBank,
      business_tran_id: firstPayment.id || '',
      memo: firstPayment.memo || null,
      trans_date: dayjs().format('YYYY-MM-DD'),
    }

    try {
      const response = await BayarTagihanRetur(dataToSave)
      if (!response || !response.success) {
        message.error(
          response?.message || 'Gagal menyimpan data pembayaran retur.'
        )
        return
      }

      message.success('Data pembayaran retur berhasil disimpan!')

      const returPaymentId = response.data.data.id
      const financeAccountId = response.data.data.items?.[0]?.finance_account_id

      if (!returPaymentId) {
        message.warning('ID pembayaran retur tidak ditemukan di response.')
        return
      }
      updateReturnMutation.mutate(
        {
          ref_transaksi: refNumber,
          witholding_percent: returPaymentId,
          include_tax: financeAccountId || 0,
        },
        {
          onSuccess: () => {
            message.success('Return berhasil diperbarui.')
            navigate(`/detailkledo/${memorandum}`)
          },
          onError: async (error) => {
            message.error(error?.message || 'Gagal memperbarui return.')
            console.error('Error saat update return:', error)

            try {
              await deleteHutangRetur(returPaymentId)
              message.warning('Data pembayaran retur di cancel.')
            } catch (rollbackError) {
              console.error('Rollback gagal:', rollbackError)
              message.error(
                'Gagal rollback pembayaran retur, silakan cek data manual.'
              )
            }
          },
        }
      )
    } catch (error: any) {
      console.error('Error umum saat proses handleSave:', error)
      message.error(error?.message || 'Terjadi kesalahan saat menyimpan data.')
    }
  }

  const columns = [
    {
      title: 'amount',
      dataIndex: 'amount',
      key: 'amount',
    },
    {
      title: 'Memo',
      dataIndex: 'memo',
      key: 'memo',
      ellipsis: true,
    },
    {
      title: 'trans id',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: 'akun bank',
      dataIndex: 'witholding_account_id',
      key: 'witholding_account_id',
    },
  ]

  return (
    <div style={{ width: '1200px', margin: '0 auto', padding: '20px' }}>
      <Card
        title={
          <Row align="middle" justify="space-between">
            <Title level={5} style={{ fontSize: '20px', marginBottom: 0 }}>
              PEMBAYARAN HUTANG RETUR: {firstPayment?.memo || '-'}
            </Title>
          </Row>
        }
        bordered
      >
        <Row>
          <Col span={12}>
            <div style={{ marginBottom: '0px' }}>
              <Text>Pelanggan:</Text>
            </div>
            <Title level={5} style={{ fontSize: '14px', marginBottom: 0 }}>
              {firstPayment?.contact_id || '-'}
            </Title>
          </Col>
          <Col span={12}>
            <div style={{ marginBottom: '0px' }}>
              <Text>NOMOR:</Text>
            </div>
            <Title level={5}>{firstPayment?.memo}</Title>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <div style={{ marginBottom: '0px' }}>
              <Text>Tgl. Transaksi:</Text>
            </div>
            <Title level={5}>{firstPayment?.trans_date || '-'}</Title>
          </Col>
          <Col span={12}>
            <div style={{ marginBottom: '0px' }}>
              <Text>Tgl. Jatuh Tempo:</Text>
            </div>
            <Title level={5}>{firstPayment?.trans_date || '-'}</Title>
          </Col>
        </Row>

        <Row>
          <Col span={12}>
            <div style={{ marginBottom: '0px' }}>
              <Text>Gudang:</Text>
            </div>
          </Col>
          <Col span={12}>
            <div style={{ marginBottom: '0px' }}>
              <Text>Tag:</Text>
            </div>
          </Col>
        </Row>
      </Card>

      <Table
        dataSource={data}
        columns={columns}
        rowKey="id"
        pagination={false}
        style={{ marginTop: '20px' }}
      />
      <Row>
        <Col span={24} style={{ textAlign: 'right' }}>
          <Button
            type="primary"
            onClick={handleSave}
            style={{ marginTop: '20px', width: '250px' }}
          >
            BAYAR HUTANG RETUR
          </Button>
        </Col>
      </Row>
    </div>
  )
}

export default SaveReturDetailSourceKledo
