import React, { useState } from 'react'
import { DatePicker, Select, Button, Table, Form } from 'antd'
import dayjs from 'dayjs'
import type { ColumnsType } from 'antd/es/table'
import { useGetTransaksisQuerymuWithwarehouseIdstartDateendDatecontactId } from '../../hooks/transactionHooks'

const { RangePicker } = DatePicker

type Item = {
  id: number
  name: string
  qty: number
}

type Transaction = {
  id: number
  contact_id: number
  items: Item[]
}

export const TransactionItemsViewer: React.FC = () => {
  const [warehouseId, setWarehouseId] = useState<number | null>(null)
  const [contactId, setContactId] = useState<string | null>(null)
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(
    null
  )
  const [form] = Form.useForm()

  const startDate = dateRange?.[0]?.format('YYYY-MM-DD') ?? null
  const endDate = dateRange?.[1]?.format('YYYY-MM-DD') ?? null

  const {
    data: transactions,
    refetch,
    isFetching,
  } = useGetTransaksisQuerymuWithwarehouseIdstartDateendDatecontactId(
    warehouseId,
    startDate,
    endDate,
    contactId
  )
  //hanya yg di dalam nested items
  //   const items: Item[] = (transactions ?? []).flatMap((trx) => trx.items)
  // const items: (Item & { trans_date: string })[] = (transactions ?? []).flatMap(
  //   (trx) =>
  //     trx.items.map((item) => ({
  //       ...item,
  //       trans_date: trx.trans_date,
  //       memo: trx.memo,
  //     }))
  // )

  const columns: ColumnsType<Item> = [
    {
      title: 'Tanggal',
      dataIndex: 'trans_date',
      key: 'trans_date',
    },
    {
      title: 'Inv',
      dataIndex: 'memo',
      key: 'memo',
    },
    {
      title: 'Nama Item',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Qty',
      dataIndex: 'qty',
      key: 'qty',
    },
  ]

  return (
    <div className="p-4">
      <Form form={form} layout="inline" className="mb-4">
        <Form.Item label="Warehouse">
          <Select
            placeholder="Pilih Warehouse"
            style={{ width: 160 }}
            onChange={(val) => setWarehouseId(val)}
            allowClear
          >
            <Select.Option value={11}>BAJA NTB</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item label="Tanggal">
          <RangePicker onChange={(val) => setDateRange(val as any)} />
        </Form.Item>

        <Form.Item label="Contact ID">
          <Select
            showSearch
            placeholder="Masukkan Contact ID"
            style={{ width: 180 }}
            onChange={(val) => setContactId(val)}
            allowClear
            options={[{ label: 'Contact 3950', value: 3606 }]}
          />
        </Form.Item>

        <Form.Item>
          <Button type="primary" onClick={() => refetch()} loading={isFetching}>
            Cari
          </Button>
        </Form.Item>
      </Form>

      <Table columns={columns} dataSource={transactions as any} rowKey="id" />
    </div>
  )
}
export default TransactionItemsViewer
