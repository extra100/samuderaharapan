import {
  Form,
  Input,
  DatePicker,
  Select,
  Upload,
  Button,
  Row,
  Col,
  Divider,
  InputNumber,
} from 'antd'
import { UploadOutlined } from '@ant-design/icons'
import React, { useState, useEffect, useContext } from 'react'
import UserContext from '../../contexts/UserContext'

import { useGetWarehousesQuery } from '../../hooks/warehouseHooks'
import { useGetAkunBanksQueryDb } from '../../hooks/akunBankHooks'
import { useGetTagsQueryDb } from '../../hooks/tagHooks'
import { v4 as uuidv4 } from 'uuid'
import { useAddDanaPenjualanMutation } from '../../hooks/danaPenjualanHooks'
import { useGetBiayaCategory1Query } from '../../hooks/biayaHooks'
import dayjs from 'dayjs'
import { useNavigate } from 'react-router-dom'

const { Option } = Select

const TransferDanaForm: React.FC = () => {
  const navigate = useNavigate()

  const addPosMutation = useAddDanaPenjualanMutation()

  const [form] = Form.useForm()
  const userContext = useContext(UserContext)
  const { user } = userContext || {}
  const [refNumber, setRefNumber] = useState<string>('')
  console.log({ refNumber })
  useEffect(() => {
    if (user) {
      setSelectedWarehouseId(user.id_outlet)

      const newRefNumber = generateShortInvoiceId(user.id_outlet)
      setRefNumber(newRefNumber)
    }
  }, [user])

  const generateShortInvoiceId = (idOutlet: string): string => {
    const uuid = uuidv4()
    const timestamp = Date.now()
    const last4OfUUID = uuid.substr(uuid.length - 4)
    const shortNumber = parseInt(last4OfUUID, 16) % 10000

    return `TX-${idOutlet}-${timestamp}-${String(shortNumber).padStart(5, '0')}`
  }

  useEffect(() => {
    if (user) {
      const newRefNumber = generateShortInvoiceId(user.id_outlet)
      setRefNumber(newRefNumber)
      form.setFieldsValue({ nomor: newRefNumber })
    }
  }, [user])

  const { data: gudangdb } = useGetWarehousesQuery()
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<any | null>(
    null
  )
  useEffect(() => {
    if (user) {
      setSelectedWarehouseId(user.id_outlet)
    }
  }, [user])

  const [warehouseName, setWarehouseName] = useState<string | null>(null)
  const getWarehouseName = () => {
    if (!gudangdb || !selectedWarehouseId) return null
    const selectedWarehouse = gudangdb.find(
      (warehouse: { id: number; name: string }) =>
        warehouse.id === Number(selectedWarehouseId)
    )
    return selectedWarehouse ? selectedWarehouse.name : null
  }
  useEffect(() => {
    const name = getWarehouseName()
    setWarehouseName(name)
  }, [gudangdb, selectedWarehouseId])

  // const { data: akunBanks } = useGetAkunBanksQueryDb()
  const { data: akunBanks } = useGetBiayaCategory1Query()

  console.log({ akunBanks })
  const [bankAccountName, setBankAccountName] = useState<string | null>(null)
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

  useEffect(() => {
    if (bankAccountName) {
      form.setFieldsValue({ dari: bankAccountName })
    }
  }, [bankAccountName, form])

  const { data: tagDb } = useGetTagsQueryDb()
  const [tagName, setTagName] = useState<string[] | null>(null)
  const [selectTag, setSelectag] = useState<any[]>([])
  console.log({ selectTag })

  const handleTag = (value: any[]) => {
    setSelectag(value)
  }
  const getTagName = () => {
    if (!tagDb || !warehouseName) return null
    const matchingTags = tagDb.filter(
      (tag: { name: string }) => tag.name === warehouseName
    )
    // return matchingTags.length > 0 ? matchingTags.map((tag) => tag.name) : null
    return matchingTags.length > 0 ? matchingTags.map((tag) => tag.id) : null
  }
  useEffect(() => {
    const names = getTagName()
    setTagName(names as any)
  }, [warehouseName, tagDb])
  useEffect(() => {
    if (tagName) {
      form.setFieldsValue({ tag: tagName })
    }
  }, [tagName, form])

  const handleSubmit = (values: any) => {
    const payload = {
      id: 212,
      amount: Number(values.total),
      from_bank_account_id:
        akunBanks?.find((a) => a.name === values.dari)?.id || 0,
      to_bank_account_id: akunBanks?.find((a) => a.name === values.ke)?.id || 0,
      ref_number: values.nomor,
      memo: values.keterangan || '',
      trans_date: dayjs(values.tanggal).format('YYYY-MM-DD'),
      due_date: dayjs(values.tanggal).format('YYYY-MM-DD'),
      sales_id: null,
      status_id: 1,
      createdAt: new Date().toISOString(),
      term_id: 0,
      reason_id: 'unvoid',
      jalur: 'TRANSFER',
      trans_time: dayjs().format('HH:mm:ss'),
      message: '',
      warehouse_id: Number(user?.id_outlet || 0),
      warehouses: [
        {
          warehouse_id: Number(user?.id_outlet || 0),
          name: warehouseName || '',
        },
      ],
      tages:
        tagDb
          ?.filter((tag) => values.tag.includes(tag.id))
          .map((tag) => ({
            id: tag.id,
            name: tag.name,
          })) || [],
      attachment: values.attachment?.map((file: any) => file.name) || [],
    }

    console.log('Payload yang dikirim:', payload)

    addPosMutation.mutate(payload as any, {
      onSuccess: () => {
        console.log('Berhasil menyimpan data transfer dana')
        form.resetFields()
        navigate(`/terimatransferdetail/${values.nomor}`)
      },
      onError: (error: any) => {
        console.error('Gagal menyimpan data:', error)
      },
    })
  }

  const [tanggal, setTanggal] = useState<string>(dayjs().format('YYYY/MM/DD'))
  useEffect(() => {
    form.setFieldsValue({ tanggal: dayjs(tanggal, 'YYYY/MM/DD') })
  }, [tanggal])
  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleSubmit}
      style={{ maxWidth: 500, margin: '0 auto', fontSize: '20px' }}
    >
      <Row gutter={16}>
        <Col span={24}>
          <Form.Item
            label="Dari"
            name="dari"
            rules={[{ required: true, message: 'Silakan pilih akun asal' }]}
          >
            <Select
              showSearch
              style={{ width: '100%' }}
              optionFilterProp="children"
              filterOption={(input: any, option: any) =>
                option?.children?.toLowerCase().includes(input.toLowerCase())
              }
            >
              {akunBanks?.map((e) => (
                <Select.Option key={e.id} value={e.name}>
                  {e.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Col>

        <Col span={24}>
          <Form.Item
            label="Ke"
            name="ke"
            rules={[{ required: true, message: 'Silakan pilih akun tujuan' }]}
          >
            <Select
              showSearch
              style={{ width: '100%' }}
              optionFilterProp="children"
              filterOption={(input: any, option: any) =>
                option?.children?.toLowerCase().includes(input.toLowerCase())
              }
            >
              {akunBanks?.map((e) => (
                <Select.Option key={e.id} value={e.name}>
                  {e.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="Nomor" name="nomor">
            <Input readOnly />
          </Form.Item>
        </Col>

        <Col span={12}>
          <Form.Item
            label="Total"
            name="total"
            rules={[{ required: true, message: 'Total wajib diisi' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              defaultValue={undefined}
              formatter={(value: any) =>
                `Rp ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
              }
              parser={(value) => value!.replace(/Rp\s?|\./g, '')}
            />
          </Form.Item>
        </Col>

        <Col span={12}>
          <Form.Item
            label="Tanggal Transaksi"
            name="tanggal"
            rules={[{ required: true, message: 'Pilih tanggal transaksi' }]}
          >
            <DatePicker
              style={{ width: '100%' }}
              format="YYYY/MM/DD"
              value={dayjs(tanggal, 'YYYY/MM/DD')}
              onChange={(date, dateString) => setTanggal(dateString as any)}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label="Tag"
            name="tag"
            rules={[{ required: true, message: 'Silakan pilih akun tujuan' }]}
          >
            <Select
              mode="multiple"
              placeholder="Tag"
              showSearch
              optionFilterProp="label"
              filterOption={(input: any, option: any) =>
                option?.label?.toLowerCase().includes(input.toLowerCase())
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
          </Form.Item>
        </Col>

        <Col span={24}>
          <Form.Item label="Keterangan" name="keterangan">
            <Input />
          </Form.Item>
        </Col>

        <Col span={24}>
          <Divider />
          <Form.Item
            label="Attachment"
            name="attachment"
            valuePropName="fileList"
            getValueFromEvent={(e) => e.fileList}
          >
            <Upload.Dragger
              name="files"
              beforeUpload={() => false}
              multiple={false}
              maxCount={1}
            >
              <p className="ant-upload-drag-icon">
                <UploadOutlined />
              </p>
              <p>Klik atau seret file ke area ini untuk mengunggah</p>
              <p style={{ fontSize: '12px' }}>File size maksimal 10 MB</p>
            </Upload.Dragger>
          </Form.Item>
        </Col>

        <Col span={24} style={{ textAlign: 'right' }}>
          <Button style={{ marginRight: 8 }}>Batal</Button>
          <Button type="primary" htmlType="submit">
            Transfer
          </Button>
        </Col>
      </Row>
    </Form>
  )
}

export default TransferDanaForm
