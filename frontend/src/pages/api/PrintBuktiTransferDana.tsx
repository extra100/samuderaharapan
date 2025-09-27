import { Card, Row, Col, Typography, Divider, Tag } from 'antd'
import React, { forwardRef } from 'react'
import { useParams } from 'react-router-dom'
import { useGetDanaPenjualanByIdQuery } from '../../hooks/danaPenjualanHooks'
import { useGetAkunBankLengkapsQueryDb } from '../../hooks/biayaHooks'
import { useGetWarehousesQuery } from '../../hooks/warehouseHooks'
// import terbilang from 'terbilang-js'

const { Title, Text } = Typography

const PrintBuktiTransferDana = forwardRef<HTMLDivElement>((props, ref) => {
  const { ref_number } = useParams<{ ref_number: string }>()
  const { data: detailbyRef } = useGetDanaPenjualanByIdQuery(
    ref_number as string
  )
  const { data: akunBankLengkap } = useGetAkunBankLengkapsQueryDb()
  const { data: gudang } = useGetWarehousesQuery()

  const amount = detailbyRef?.[0]?.amount
  const transDate = detailbyRef?.[0]?.trans_date
  const bankTujuan = detailbyRef?.[0]?.to_bank_account_id
  const bankDari = detailbyRef?.[0]?.from_bank_account_id
  const idWarehouse = detailbyRef?.[0]?.warehouse_id
  const statusId = detailbyRef?.[0]?.status_id

  const getGudangDetail = gudang?.find(
    (gedung: any) => gedung.id === idWarehouse
  )
  const photoGudang = getGudangDetail?.photo ?? 0

  const bankTujuanName =
    akunBankLengkap?.find((bank) => bank.id === bankTujuan)?.name || ''
  const bankDariName =
    akunBankLengkap?.find((bank) => bank.id === bankDari)?.name || ''
  const tagNamesString =
    detailbyRef
      ?.flatMap((item) => item.tages?.map((tag) => tag.name))
      .join(', ') || ''

  const renderStatus = (statusId: number) => {
    const commonStyle: React.CSSProperties = {
      fontSize: 16,
      fontWeight: 'bold',
      padding: '6px 12px',
      border: '2px solid',
      borderRadius: 4,
      display: 'inline-block',
      textTransform: 'uppercase',
    }

    switch (statusId) {
      case 1:
        return (
          <Tag color="gold" style={{ ...commonStyle, borderColor: '#faad14' }}>
            Pending
          </Tag>
        )
      case 2:
        return (
          <Tag color="red" style={{ ...commonStyle, borderColor: '#ff4d4f' }}>
            Rejected
          </Tag>
        )
      case 3:
        return (
          <Tag color="green" style={{ ...commonStyle, borderColor: '#52c41a' }}>
            Approved
          </Tag>
        )
      default:
        return <Tag style={commonStyle}>Unknown</Tag>
    }
  }

  return (
    <div
      ref={ref}
      style={{
        padding: 30,
        maxWidth: 900,
        margin: '0 auto',
        background: '#fff',
        border: '1px solid #e8e8e8',
      }}
    >
      <Row justify="space-between" align="top">
        <Col span={12}>
          <img
            src={photoGudang as any}
            alt="logo"
            style={{ width: 80, marginBottom: 12 }}
          />
          <Title level={4} style={{ margin: 0 }}>
            {bankDariName}
          </Title>
        </Col>
        <Col span={12} style={{ textAlign: 'right' }}>
          <Title level={4} style={{ margin: 0 }}>
            BUKTI TRANSFER
          </Title>
          <Text strong>{ref_number}</Text>
        </Col>
      </Row>

      <Divider style={{ margin: '20px 0' }} />

      <Row style={{ marginBottom: 12 }}>
        <Col span={12}>
          <Text>Tag Terkait:</Text>
          <div style={{ marginTop: 4 }}>
            <Text strong>{tagNamesString}</Text>
          </div>
        </Col>
        <Col span={12} style={{ textAlign: 'right' }}>
          <Text>Tanggal Transfer:</Text>
          <div style={{ marginTop: 4 }}>
            <Text strong>{transDate}</Text>
          </div>
        </Col>
      </Row>

      <Divider />

      <Row style={{ marginBottom: 12 }}>
        <Col span={12}>
          <Text>Jumlah</Text>
        </Col>
        <Col span={12} style={{ textAlign: 'right' }}>
          <Text strong style={{ fontSize: 18 }}>
            {amount?.toLocaleString('id-ID')}
          </Text>
        </Col>
      </Row>

      <Row>
        <Col span={24}>
          <Text>
            Terbilang
            {/* Terbilang: <i>{amount ? terbilang(amount) + ' Rupiah' : ''}</i> */}
          </Text>
        </Col>
      </Row>

      <Divider style={{ margin: '30px 0 20px' }} />

      <Row>
        <Col span={12}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              height: 100,
            }}
          >
            <Text>Checked By:</Text>
            <br />
            <div
              style={{
                transform: 'rotate(-15deg)',
                transformOrigin: 'left top',
                display: 'inline-block',
              }}
            >
              {renderStatus(statusId as any)}
            </div>

            <Text strong style={{ textAlign: 'left' }}>
              {bankTujuanName}
            </Text>
          </div>
        </Col>

        <Col span={12}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              height: 100,
            }}
          >
            <Text>Asked by:</Text>
            <div />
            <Text strong>{bankDariName}</Text>
          </div>
        </Col>
      </Row>
    </div>
  )
})

export default PrintBuktiTransferDana
