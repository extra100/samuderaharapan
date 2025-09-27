import {
  Button,
  Card,
  Col,
  Input,
  Row,
  Space,
  Typography,
  Dropdown,
  Menu,
} from 'antd'
import {
  PlusOutlined,
  PrinterOutlined,
  BankOutlined,
  CreditCardOutlined,
  SearchOutlined,
  BarChartOutlined,
  MoreOutlined,
} from '@ant-design/icons'
import { useGetBiayaCategory1Query } from '../../hooks/biayaHooks'
import { useNavigate } from 'react-router-dom'
import React, { useState, useContext } from 'react'
import UserContext from '../../contexts/UserContext'

const { Title, Text } = Typography

const menu = (
  <Menu
    items={[
      {
        key: '1',
        label: 'Opsi Lain',
      },
    ]}
  />
)

const KasBankPage = () => {
  const userContext = useContext(UserContext)
  const { user } = userContext || {}
  let idOutletLoggedIn: number = 0
  if (user) {
    idOutletLoggedIn = Number(user.id_outlet)
  }
  // console.log('idOutletLoggedIn', idOutletLoggedIn)
  const { data: akunBanks } = useGetBiayaCategory1Query()
  // console.log('akunBanks', akunBanks)
  const navigate = useNavigate()

  const [searchText, setSearchText] = useState('')
  const akunListRaw =
    akunBanks?.filter((item: any) =>
      idOutletLoggedIn === 2 ? true : item.id_outlet === idOutletLoggedIn
    ) ?? []

  const akunList = akunListRaw.filter((item: any) => {
    const keyword = searchText.toLowerCase()
    return (
      item.name?.toLowerCase().includes(keyword) ||
      item.ref_code?.toLowerCase().includes(keyword)
    )
  })
  return (
    <div style={{ padding: 24, background: '#f5f7fa', minHeight: '100vh' }}>
      <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
        <Col>
          <Title level={3} style={{ margin: 0 }}>
            Kas & Bank
          </Title>
        </Col>
        <Col>
          <Space>
            <Button icon={<BarChartOutlined />}>Laporan</Button>
            <Button>Panduan</Button>
            <Button type="primary" icon={<PlusOutlined />}>
              Tambah Kas & Bank
            </Button>
            <Button icon={<PrinterOutlined />}>Print</Button>
            <Dropdown overlay={menu}>
              <Button icon={<MoreOutlined />} />
            </Dropdown>
          </Space>
        </Col>
      </Row>

      <Row style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Input
            placeholder="Cari"
            prefix={<SearchOutlined />}
            style={{ borderRadius: 6 }}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </Col>
      </Row>
      <Space direction="vertical" style={{ width: '100%' }} size="middle">
        {akunList.map((item: any) => (
          <Card
            key={item.id || item.ref_code}
            style={{
              borderRadius: 10,
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            }}
            bodyStyle={{ padding: '16px 24px' }}
          >
            <Row justify="space-between" align="middle">
              <Col>
                <Text strong>
                  {item.name} {item.id}
                </Text>
                <div style={{ color: '#6b7280' }}>{item.ref_code}</div>
              </Col>
              <Col>
                <Space>
                  <Col>
                    <Space>
                      <Button
                        type="default"
                        icon={<CreditCardOutlined />}
                        onClick={() =>
                          item.name.toLowerCase().includes('kas kecil')
                            ? navigate(`/kaskecil/${item.id}`)
                            : navigate(`/kaspenjualan/${item.id}`)
                        }
                      >
                        Atur Akun
                      </Button>
                    </Space>
                  </Col>
                </Space>
              </Col>
            </Row>
          </Card>
        ))}
      </Space>
    </div>
  )
}

export default KasBankPage
