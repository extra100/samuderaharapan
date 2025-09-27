import React, { useEffect, useState } from 'react'
import { Input, Select, Button, Form, Row, Col, message } from 'antd'
import { useGetTypeKontaksQuery } from '../hooks/typeKontakHooks'
import { useAddContactToKledo } from './useAddContactToKledo'
import { useAddContactKeDatabseSendiri } from '../hooks/contactHooks'
import { v4 as uuidv4 } from 'uuid'
import { Contact } from '../types/Contact'
import { useGetoutletsQuery } from '../hooks/outletHooks'
import { useGetWarehousesQuery } from '../hooks/warehouseHooks'

const { Option } = Select

const TambahKontakForm = () => {
  const { data: typeKontaks = [] } = useGetTypeKontaksQuery()
  const { addContact, loading } = useAddContactToKledo()
  const addContactMutation = useAddContactKeDatabseSendiri()
  const { data: dataOutlet } = useGetWarehousesQuery()
  console.log({ dataOutlet })

  const groupOptions = [
    { group_id: 12, name: 'GELORA TRUSS' },
    { group_id: 10, name: 'SAMUDERA PASIFIK' },
    { group_id: 11, name: 'DUNIA GALVALUM' },
    { group_id: 13, name: 'MITRA BAJA' },
    { group_id: 16, name: 'LOGAM NUSANTARA' },
    { group_id: 20, name: 'LOGAM 2' },
    { group_id: 21, name: 'SAPT SHI' },
  ]
  const [form] = Form.useForm()
  const [provinces, setProvinces] = useState<any[]>([])
  const [cities, setCities] = useState<any[]>([])
  const [districts, setDistricts] = useState<any[]>([])
  const [villages, setVillages] = useState<any[]>([])
  const [selectedProvince, setSelectedProvince] = useState<number>()
  const [selectedCity, setSelectedCity] = useState<any>()
  const [selectedDistrict, setSelectedDistrict] = useState<any>()

  useEffect(() => {
    fetch('https://ibnux.github.io/data-indonesia/provinsi.json')
      .then((res) => res.json())
      .then(setProvinces)
  }, [])

  useEffect(() => {
    if (selectedProvince) {
      fetch(
        `https://ibnux.github.io/data-indonesia/kabupaten/${selectedProvince}.json`
      )
        .then((res) => res.json())
        .then(setCities)
      setDistricts([])
      setVillages([])
      setSelectedCity(undefined)
      setSelectedDistrict(undefined)
    }
  }, [selectedProvince])

  useEffect(() => {
    if (selectedCity) {
      fetch(
        `https://ibnux.github.io/data-indonesia/kecamatan/${selectedCity}.json`
      )
        .then((res) => res.json())
        .then(setDistricts)
      setVillages([])
      setSelectedDistrict(undefined)
    }
  }, [selectedCity])

  useEffect(() => {
    if (selectedDistrict) {
      fetch(
        `https://ibnux.github.io/data-indonesia/kelurahan/${selectedDistrict}.json`
      )
        .then((res) => res.json())
        .then(setVillages)
    }
  }, [selectedDistrict])

  const generateUniqueBirthday = () => {
    return `${uuidv4()}/`
  }
  const [selectedGroup, setSelectedGroup] = useState<number | null>(null)
  const [idOutlet, setIdOutlet] = useState<number | null>(null)
  const [outletName, setOutletName] = useState<string>('')

  useEffect(() => {
    if (!selectedGroup || !dataOutlet) return

    const group = groupOptions.find((g) => g.group_id === selectedGroup)
    if (!group) return

    // Cari outlet yang name-nya sama dengan group.name
    const matchedOutlet = dataOutlet.find(
      (outlet: any) =>
        outlet.name.trim().toLowerCase() === group.name.trim().toLowerCase()
    )

    if (matchedOutlet) {
      setIdOutlet(matchedOutlet.id)
      setOutletName(matchedOutlet.name)
    } else {
      setIdOutlet(null)
      setOutletName('')
    }
  }, [selectedGroup, dataOutlet])

  const [isSubmitting, setIsSubmitting] = useState(false)
  const handleSubmit = async (values: any) => {
    setIsSubmitting(true)

    const uniqueValue = generateUniqueBirthday()

    // Payload untuk Kledo
    const payloadKledo = {
      type_id: Number(values.tipe_kontak),
      group_id: values.group_id,
      salutation_id: values.sapaan,
      name: values.nama,
      company: values.perusahaan || null,
      address: null,
      birthday: null,
      city_id: null,
      country_id: 1,
      district_id: null,
      email: null,
      finance_contact_emails: [],
      npwp: values.npwp || null,
      phone: values.telepon || null,
      province_id: null,
      shipping_addresses: [
        { address: `${uniqueValue} ${values.alamat_pengiriman || ''}` },
      ],
      village_id: null,
    }

    try {
      const result = await addContact(payloadKledo)

      if (result?.success && result.data?.data) {
        const kledoData = result.data.data

        if (!kledoData.id) {
          message.error('ID Kledo tidak tersedia, simpan dibatalkan.')
          setIsSubmitting(false)
          return
        }

        const payloadDB: Contact = {
          id: kledoData.id,
          id_outlet: idOutlet || 0,

          outlet_name: outletName || '',

          type_id: kledoData.type_id || values.tipe_kontak,
          group_id: kledoData.group_id || values.group_id,
          salutation_id: kledoData.salutation_id || values.sapaan,
          name: kledoData.name || values.nama,
          company: kledoData.company || values.perusahaan || null,
          address: kledoData.address || null,
          birthday: kledoData.birthday || null,
          city_id: kledoData.city_id || values.kota,
          country_id: kledoData.country_id || 1,
          district_id: kledoData.district_id || values.kecamatan,
          email: kledoData.email || null,
          finance_contact_emails: kledoData.finance_contact_emails || [],
          npwp: kledoData.npwp || values.npwp || null,
          phone: kledoData.phone || values.telepon || null,
          province_id: kledoData.province_id || values.provinsi,
          shipping_addresses: kledoData.shipping_addresses || [
            { address: `${uniqueValue} ${values.alamat_pengiriman || ''}` },
          ],
          village_id: kledoData.village_id || values.kelurahan,
        }

        addContactMutation.mutate(payloadDB, {
          onSuccess: () => {
            message.success(result.message || 'Kontak berhasil disimpan!')
            form.resetFields()
            setIsSubmitting(false)
          },
          onError: (error: any) => {
            message.error(error?.message || 'Gagal menyimpan ke DB sendiri.')
            setIsSubmitting(false)
          },
        })
      } else {
        message.error(result?.message || 'Gagal menyimpan kontak ke Kledo.')
        setIsSubmitting(false)
      }
    } catch (error: any) {
      console.error('💥 Error:', error)
      if (error?.message?.includes('401')) {
        message.error(
          'Unauthorized: Token expired atau invalid. Silakan login lagi.'
        )
      } else {
        message.error(
          error?.message || 'Terjadi kesalahan saat menyimpan kontak.'
        )
      }
      setIsSubmitting(false)
    }
  }

  return (
    <Form
      form={form}
      layout="vertical"
      style={{ padding: 24, maxWidth: 800, margin: 'auto' }}
      onFinish={handleSubmit}
    >
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            label="Tipe Kontak"
            name="tipe_kontak"
            rules={[{ required: true }]}
          >
            <Select
              placeholder="Pilih tipe kontak"
              showSearch
              optionFilterProp="children"
            >
              {typeKontaks.map((item: any) => (
                <Option key={item.id} value={item.id}>
                  {item.type_kontak}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="Grup" name="group_id" rules={[{ required: true }]}>
            <Select
              placeholder="Pilih grup"
              showSearch
              optionFilterProp="children"
              onChange={(value) => setSelectedGroup(value)}
            >
              {groupOptions.map((group) => (
                <Option key={group.group_id} value={group.group_id}>
                  {group.name}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Col>

        <Col span={6}>
          <Form.Item label="Sapaan" name="sapaan" rules={[{ required: true }]}>
            <Select placeholder="Sapaan">
              <Option value={1}>Tuan</Option>
              <Option value={2}>Nyonya</Option>
            </Select>
          </Form.Item>
        </Col>
        <Col span={18}>
          <Form.Item label="Nama" name="nama" rules={[{ required: true }]}>
            <Input placeholder="Nama" />
          </Form.Item>
        </Col>

        <Col span={12}>
          <Form.Item label="Perusahaan" name="perusahaan">
            <Input placeholder="Perusahaan" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="Telepon" name="telepon">
            <Input placeholder="Telepon" />
          </Form.Item>
        </Col>

        <Col span={24}>
          <Form.Item label="Negara">
            <Select defaultValue="Indonesia" disabled>
              <Option value="Indonesia">Indonesia</Option>
            </Select>
          </Form.Item>
        </Col>

        <Col span={12}>
          <Form.Item label="Provinsi" name="provinsi">
            <Select
              placeholder="Provinsi"
              onChange={(val) => setSelectedProvince(val)}
              showSearch
              optionFilterProp="children"
            >
              {provinces.map((prov) => (
                <Option key={prov.id} value={prov.id}>
                  {prov.nama}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="Kota" name="kota">
            <Select
              placeholder="Kota"
              onChange={(val) => setSelectedCity(val)}
              disabled={!cities.length}
              showSearch
              optionFilterProp="children"
            >
              {cities.map((city) => (
                <Option key={city.id} value={city.id}>
                  {city.nama}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Col>

        <Col span={12}>
          <Form.Item label="Kecamatan" name="kecamatan">
            <Select
              placeholder="Kecamatan"
              onChange={(val) => setSelectedDistrict(val)}
              disabled={!districts.length}
              showSearch
              optionFilterProp="children"
            >
              {districts.map((d) => (
                <Option key={d.id} value={d.id}>
                  {d.nama}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="Kelurahan" name="kelurahan">
            <Select
              placeholder="Kelurahan"
              disabled={!villages.length}
              showSearch
              optionFilterProp="children"
            >
              {villages.map((v) => (
                <Option key={v.id} value={v.id}>
                  {v.nama}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Col>

        <Col span={24}>
          <Form.Item label="Alamat Pengiriman" name="alamat_pengiriman">
            <Input placeholder="Alamat Pengiriman" />
          </Form.Item>
        </Col>

        <Col span={24}>
          <Form.Item label="NPWP" name="npwp">
            <Input placeholder="NPWP" />
          </Form.Item>
        </Col>

        <Col span={24} style={{ textAlign: 'right' }}>
          <Button style={{ marginRight: 8 }}>Batal</Button>
          <Button
            type="primary"
            htmlType="submit"
            loading={isSubmitting}
            disabled={isSubmitting}
          >
            + Tambah
          </Button>
        </Col>
      </Row>
    </Form>
  )
}

export default TambahKontakForm
