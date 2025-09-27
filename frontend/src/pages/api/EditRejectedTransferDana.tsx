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
import { useParams } from 'react-router-dom'

import UserContext from '../../contexts/UserContext'

import { useGetWarehousesQuery } from '../../hooks/warehouseHooks'
import { useGetAkunBanksQueryDb } from '../../hooks/akunBankHooks'
import { useGetTagsQueryDb } from '../../hooks/tagHooks'
import { v4 as uuidv4 } from 'uuid'
import { useAddDanaPenjualanMutation } from '../../hooks/danaPenjualanHooks'
import { useGetBiayaCategory1Query } from '../../hooks/biayaHooks'
import dayjs from 'dayjs'

import {
  useGetDanaPenjualanByIdQuery,
  useUpdateDanaPenjualanMutation,
} from '../../hooks/danaPenjualanHooks'
import { useGetAkunBankLengkapsQueryDb } from '../../hooks/biayaHooks'
const { Option } = Select

const EditRejectedTransferDana: React.FC = () => {
  const { data: akunBankLengkap } = useGetAkunBankLengkapsQueryDb()
  const { ref_number } = useParams<{ ref_number: string }>()
  const { data: detailbyRef, refetch } = useGetDanaPenjualanByIdQuery(
    ref_number as string
  )
  const { mutate: updateTransderDana } = useUpdateDanaPenjualanMutation()
  const amount = detailbyRef?.[0]?.amount
  const transDate = detailbyRef?.[0]?.trans_date
  const bankTujuan = detailbyRef?.[0]?.to_bank_account_id
  const bankDari = detailbyRef?.[0]?.from_bank_account_id
  const statusId = detailbyRef?.[0]?.status_id
  const bankTujuanName =
    akunBankLengkap?.find((bank) => bank.id === bankTujuan)?.name || ''
  const bankDariName =
    akunBankLengkap?.find((bank) => bank.id === bankDari)?.name || ''
  const tagNamesString =
    detailbyRef
      ?.flatMap((item) => item.tages?.map((tag) => tag.name))
      .join(', ') || ''
  const addPosMutation = useAddDanaPenjualanMutation()

  const [form] = Form.useForm()
  const userContext = useContext(UserContext)
  const { user } = userContext || {}
  const [refNumber, setRefNumber] = useState<string>('')
  console.log({ refNumber })

  useEffect(() => {
    if (detailbyRef && detailbyRef.length > 0) {
      const detail = detailbyRef[0]

      form.setFieldsValue({
        dari:
          akunBanks?.find((a) => a.id === detail.from_bank_account_id)?.name ||
          '',
        ke:
          akunBanks?.find((a) => a.id === detail.to_bank_account_id)?.name ||
          '',
        nomor: detail.ref_number,
        total: Number(detail.amount),
        tanggal: dayjs(detail.trans_date),
        keterangan: detail.memo,
        tag: detail.tages?.map((tag: any) => tag.id) || [],
      })

      setSelectag(detail.tages?.map((tag: any) => tag.id) || []) // agar selectTag tetap sinkron
      setTanggal(dayjs(detail.trans_date).format('YYYY/MM/DD'))
    }
  }, [detailbyRef, akunBankLengkap, form])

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
    const refNumber = values.nomor

    const payload = {
      ref_number: refNumber, // <- Penting! ini digunakan di endpoint
      amount: Number(values.total),
      from_bank_account_id:
        akunBanks?.find((a) => a.name === values.dari)?.id || 0,
      to_bank_account_id: akunBanks?.find((a) => a.name === values.ke)?.id || 0,
      memo: values.keterangan || '',
      trans_date: dayjs(values.tanggal).format('YYYY-MM-DD'),
      due_date: dayjs(values.tanggal).format('YYYY-MM-DD'),
      sales_id: null,
      status_id: 1,
      createdAt: new Date().toISOString(),
      term_id: 0,
      reason_id: 'unvoid',
      jalur: 'TRANSFER',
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

    // ✅ Ini penting: memanggil update mutation
    updateTransderDana(payload as any)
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

export default EditRejectedTransferDana
