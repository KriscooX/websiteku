import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import './App.css'

function App() {
  const [session, setSession] = useState(null)
  const [mode, setMode] = useState('login')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [kos, setKos] = useState(null)
  const [rooms, setRooms] = useState([])
  const [activePage, setActivePage] = useState('beranda')
  const [paymentHistory, setPaymentHistory] = useState([])
  const [showTenantModal, setShowTenantModal] = useState(false)
const [selectedRoom, setSelectedRoom] = useState(null)
const [tenantForm, setTenantForm] = useState({
  fullName: '',
  phone: '',
  note: '',
  startDate: new Date().toISOString().split('T')[0],
  rentDuration: '1',
  customRentDuration: '',
  paymentStatus: 'belum',
})
const [showPaymentModal, setShowPaymentModal] = useState(false)
const [selectedPaymentRoom, setSelectedPaymentRoom] = useState(null)
const [paymentForm, setPaymentForm] = useState({
  paymentDate: new Date().toISOString().split('T')[0],
  amount: '',
  paymentMethod: 'Tunai',
  rentDuration: '1',
  customRentDuration: '',
  notes: '',
})
const [showCheckoutModal, setShowCheckoutModal] = useState(false)
const [selectedCheckoutRoom, setSelectedCheckoutRoom] = useState(null)
const [checkoutForm, setCheckoutForm] = useState({
  endDate: new Date().toISOString().split('T')[0],
})
const [showEditTenantModal, setShowEditTenantModal] = useState(false)
const [selectedEditTenantRoom, setSelectedEditTenantRoom] = useState(null)
const [editTenantForm, setEditTenantForm] = useState({
  fullName: '',
  phone: '',
  address: '',
  startDate: '',
  notes: '',
})
const [showEditRoomModal, setShowEditRoomModal] = useState(false)
const [selectedEditRoom, setSelectedEditRoom] = useState(null)
const [editRoomForm, setEditRoomForm] = useState({
  roomCode: '',
  roomType: 'kecil',
  monthlyPrice: '',
  facilities: '',
  notes: '',
})
const [showAddRoomModal, setShowAddRoomModal] = useState(false)
const [roomForm, setRoomForm] = useState({
  roomType: 'kecil',
  roomCode: '',
  monthlyPrice: '',
  facilities: '',
  notes: '',
})
const [showDeleteRoomModal, setShowDeleteRoomModal] = useState(false)
const [selectedDeleteRoom, setSelectedDeleteRoom] = useState(null)
const [showMoveRoomModal, setShowMoveRoomModal] = useState(false)
const [selectedMoveRoom, setSelectedMoveRoom] = useState(null)
const [moveRoomForm, setMoveRoomForm] = useState({
  targetRoomId: '',
})
const [settingsForm, setSettingsForm] = useState({
  name: 'Kos Ayko',
  address: '',
  phone: '',
  largeRoomPrice: 1000000,
  smallRoomPrice: 950000,
})

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    password: '',
    kosName: 'Kos Ayko',
    address: 'Jl. Ampel Gading Raya',
    kosPhone: '08126969696',
    largePrice: 1000000,
    smallPrice: 950000,
  })
  const [roomFilter, setRoomFilter] = useState('semua')
  const [showAdvancedRoomFilter, setShowAdvancedRoomFilter] = useState(false)
  const [openRoomMenuId, setOpenRoomMenuId] = useState(null)

  useEffect(() => {
  const hash = window.location.hash

  if (hash.includes('error_code=otp_expired')) {
    setMode('forgot')
    setMessage('Link reset password sudah kedaluwarsa. Silakan minta link baru.')
    window.history.replaceState(null, '', '/')
  }

  if (hash.includes('type=recovery')) {
    setMode('reset')
  }

  supabase.auth.getSession().then(({ data }) => {
    setSession(data.session)

    if (data.session && mode !== 'reset') {
      loadKosData()
    }
  })

  const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
    setSession(session)

    if (event === 'PASSWORD_RECOVERY') {
      setMode('reset')
      setMessage('')
      return
    }

    if (session && mode !== 'reset') {
      setMessage('')
      loadKosData()
    }
  })

  return () => {
    listener.subscription.unsubscribe()
  }
}, [])

  function formatDate(value) {
    if (!value) return '-'

    return new Date(`${value}T00:00:00`).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    })
  }

  function getRentMonths(formData) {
    const months =
      formData.rentDuration === 'custom'
        ? Number(formData.customRentDuration)
        : Number(formData.rentDuration)

    return Number.isFinite(months) && months > 0 ? months : 1
  }

  function getRentTotal(room, formData) {
    const monthlyPrice = Number(room?.monthly_price || 0)
    const months = getRentMonths(formData)

    return monthlyPrice * months
  }

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  async function loadKosData() {
  setLoading(true)

  let { data: kosData, error: kosError } = await supabase
    .from('kos')
    .select('*')
    .maybeSingle()

  if (kosError) {
    setMessage(kosError.message)
    setLoading(false)
    return
  }

  if (!kosData) {
    const { error: createError } = await supabase.rpc('create_initial_kos', {
      p_name: 'Kos Ayko',
      p_address: 'Jl. Ampel Gading Raya',
      p_phone: '0812696969',
      p_large_room_price: 1000000,
      p_small_room_price: 950000,
    })

    if (createError) {
      setMessage(createError.message)
      setLoading(false)
      return
    }

    const { data: newKosData, error: newKosError } = await supabase
      .from('kos')
      .select('*')
      .maybeSingle()

    if (newKosError) {
      setMessage(newKosError.message)
      setLoading(false)
      return
    }

    kosData = newKosData
  }

  setKos(kosData)

  setSettingsForm({
  name: kosData.name || 'Kos Ayko',
  address: kosData.address || '',
  phone: kosData.phone || '',
  largeRoomPrice: kosData.large_room_price || 1000000,
  smallRoomPrice: kosData.small_room_price || 750000,
})

  const { data: roomData, error: roomError } = await supabase
    .from('v_rooms_overview')
    .select('*')
    .order('room_code')

  if (roomError) {
    setMessage(roomError.message)
  } else {
    const historyRoomIds = new Set()

    const { data: occupancyHistory } = await supabase
      .from('occupancies')
      .select('room_id')

    const { data: billHistory } = await supabase
      .from('bills')
      .select('room_id, occupancy_id, amount, due_date, status, updated_at, created_at')

    const { data: paymentHistoryRooms } = await supabase
      .from('payments')
      .select('room_id')

    ;(occupancyHistory || []).forEach((item) => {
      if (item.room_id) historyRoomIds.add(item.room_id)
    })

    ;(billHistory || []).forEach((item) => {
      if (item.room_id) historyRoomIds.add(item.room_id)
    })

    ;(paymentHistoryRooms || []).forEach((item) => {
      if (item.room_id) historyRoomIds.add(item.room_id)
    })

    const latestBillByRoom = new Map()
    const latestBillByOccupancy = new Map()

    ;(billHistory || []).forEach((bill) => {
      if (!bill.room_id) return

      const billTime = new Date(bill.due_date || bill.updated_at || bill.created_at || 0).getTime()
      const existingRoomBill = latestBillByRoom.get(bill.room_id)
      const existingRoomTime = existingRoomBill
        ? new Date(existingRoomBill.due_date || existingRoomBill.updated_at || existingRoomBill.created_at || 0).getTime()
        : 0

      if (!existingRoomBill || billTime >= existingRoomTime) {
        latestBillByRoom.set(bill.room_id, bill)
      }

      if (bill.occupancy_id) {
        const existingOccupancyBill = latestBillByOccupancy.get(bill.occupancy_id)
        const existingOccupancyTime = existingOccupancyBill
          ? new Date(existingOccupancyBill.due_date || existingOccupancyBill.updated_at || existingOccupancyBill.created_at || 0).getTime()
          : 0

        if (!existingOccupancyBill || billTime >= existingOccupancyTime) {
          latestBillByOccupancy.set(bill.occupancy_id, bill)
        }
      }
    })

    const tenantIds = [
      ...new Set((roomData || []).map((room) => room.tenant_id).filter(Boolean)),
    ]

    const tenantNoteMap = new Map()

    if (tenantIds.length > 0) {
      const { data: tenantData } = await supabase
        .from('tenants')
        .select('id, address, notes')
        .in('id', tenantIds)

      ;(tenantData || []).forEach((tenant) => {
        tenantNoteMap.set(tenant.id, tenant.notes || tenant.address || '')
      })
    }

    const enrichedRooms = (roomData || []).map((room) => {
      const latestBill = latestBillByOccupancy.get(room.occupancy_id) || latestBillByRoom.get(room.room_id)

      return {
        ...room,
        current_bill_amount: room.current_bill_amount || latestBill?.amount || 0,
        current_bill_due_date: room.current_bill_due_date || latestBill?.due_date || null,
        current_bill_status: room.current_bill_status || latestBill?.status || null,
        has_history: historyRoomIds.has(room.room_id),
        tenant_note: tenantNoteMap.get(room.tenant_id) || '',
      }
    })

    setRooms(enrichedRooms)
  }

  await loadPaymentHistory()

  setLoading(false)
}

async function loadPaymentHistory() {
  const { data, error } = await supabase
    .from('payments')
    .select(`
      id,
      payment_date,
      amount,
      payment_method,
      notes,
      created_at,
      bills (
        bill_month,
        rooms (
          room_code
        ),
        tenants (
          full_name
        )
      )
    `)
    .order('payment_date', { ascending: false })

  if (error) {
    console.error(error.message)
    setPaymentHistory([])
  } else {
    setPaymentHistory(data || [])
  }
}

  async function handleRegister(e) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          full_name: form.fullName,
          phone: form.phone,
        },
      },
    })

    if (error) {
      setMessage(error.message)
    } else {
      setMessage('Akun berhasil dibuat. Silakan login.')
      setMode('login')
    }

    setLoading(false)
  }

  async function handleLogin(e) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    const { error } = await supabase.auth.signInWithPassword({
      email: form.email,
      password: form.password,
    })

    if (error) {
      setMessage(error.message)
    } else {
      setMessage('')
      await loadKosData()
    }

    setLoading(false)
  }

  async function handleForgotPassword(e) {
  e.preventDefault()
  setLoading(true)
  setMessage('')

  const { error } = await supabase.auth.resetPasswordForEmail(form.email, {
    redirectTo: 'http://localhost:5173',
  })

  if (error) {
    setMessage(error.message)
  } else {
    setMessage('Link reset password sudah dikirim ke email kamu.')
  }

  setLoading(false)
}

async function handleUpdatePassword(e) {
  e.preventDefault()
  setLoading(true)
  setMessage('')

  if (newPassword.length < 6) {
    setMessage('Password minimal 6 karakter.')
    setLoading(false)
    return
  }

  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  })

  if (error) {
    setMessage(error.message)
  } else {
    setMessage('Password berhasil diubah. Silakan login ulang.')
    setNewPassword('')
    setMode('login')
    await supabase.auth.signOut()
    setSession(null)
    window.history.replaceState(null, '', '/')
  }

  setLoading(false)
}

  async function handleCreateKos(e) {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    const { error } = await supabase.rpc('create_initial_kos', {
      p_name: form.kosName,
      p_address: form.address,
      p_phone: form.kosPhone,
      p_large_room_price: Number(form.largePrice),
      p_small_room_price: Number(form.smallPrice),
    })

    if (error) {
      setMessage(error.message)
    } else {
      setMessage('Data kos dan 6 kamar berhasil dibuat.')
      await loadKosData()
    }

    setLoading(false)
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    setSession(null)
    setKos(null)
    setRooms([])
    setMessage('')
  }

  function openTenantModal(room) {
  setSelectedRoom(room)
  setTenantForm({
    fullName: '',
    phone: '',
    note: '',
    startDate: new Date().toISOString().split('T')[0],
    rentDuration: '1',
    customRentDuration: '',
    paymentStatus: 'belum',
  })
  setMessage('')
  setShowTenantModal(true)
}

function closeTenantModal() {
  setShowTenantModal(false)
  setSelectedRoom(null)
  setMessage('')
}

function handleTenantChange(e) {
  const { name, value } = e.target
  setTenantForm((prev) => ({
    ...prev,
    [name]: value,
  }))
}

async function handleAddTenant(e) {
  e.preventDefault()
  setLoading(true)
  setMessage('')

  if (!selectedRoom) {
    setMessage('Kamar belum dipilih.')
    setLoading(false)
    return
  }

  const rentMonths = getRentMonths(tenantForm)

  const { error } = await supabase.rpc('add_tenant_to_room', {
    p_room_id: selectedRoom.room_id,
    p_full_name: tenantForm.fullName,
    p_phone: tenantForm.phone,
    p_address: null,
    p_start_date: tenantForm.startDate,
    p_rent_months: rentMonths,
    p_initial_bill_status: tenantForm.paymentStatus,
    p_payment_method: 'Tunai',
    p_notes: tenantForm.note || null,
  })

  if (error) {
    setMessage(error.message)
  } else {
    setMessage('Penghuni berhasil ditambahkan.')
    setShowTenantModal(false)
    setSelectedRoom(null)
    await loadKosData()
  }

  setLoading(false)
}

function getDefaultRoomPrice(roomType) {
  if (roomType === 'besar') {
    return settingsForm.largeRoomPrice || kos?.large_room_price || 1000000
  }

  return settingsForm.smallRoomPrice || kos?.small_room_price || 950000
}

function getNextRoomCode(roomType) {
  const prefix = roomType === 'besar' ? 'B' : 'K'

  const numbers = rooms
    .filter((room) => room.room_type === roomType)
    .map((room) => String(room.room_code || '').toUpperCase())
    .filter((code) => code.startsWith(prefix))
    .map((code) => Number(code.replace(prefix, '')))
    .filter((number) => Number.isFinite(number))

  const nextNumber = numbers.length > 0 ? Math.max(...numbers) + 1 : 1

  return `${prefix}${String(nextNumber).padStart(2, '0')}`
}

function openAddRoomModal() {
  const defaultType = 'kecil'

  setRoomForm({
    roomType: defaultType,
    roomCode: getNextRoomCode(defaultType),
    monthlyPrice: getDefaultRoomPrice(defaultType),
    facilities: '',
    notes: '',
  })
  setMessage('')
  setShowAddRoomModal(true)
}

function closeAddRoomModal() {
  setShowAddRoomModal(false)
  setMessage('')
}

function toggleRoomMenu(roomId) {
  setOpenRoomMenuId((currentId) => (currentId === roomId ? null : roomId))
}

function closeRoomMenu() {
  setOpenRoomMenuId(null)
}

function handleRoomFormChange(e) {
  const { name, value } = e.target

  if (name === 'roomType') {
    setRoomForm((prev) => ({
      ...prev,
      roomType: value,
      roomCode: getNextRoomCode(value),
      monthlyPrice: getDefaultRoomPrice(value),
    }))
    return
  }

  setRoomForm((prev) => ({
    ...prev,
    [name]: value,
  }))
}

async function handleAddRoom(e) {
  e.preventDefault()
  setLoading(true)
  setMessage('')

  if (!kos?.id) {
    setMessage('Data kos belum tersedia.')
    setLoading(false)
    return
  }

  const roomCode = roomForm.roomCode.trim().toUpperCase()
  const monthlyPrice = Number(roomForm.monthlyPrice)

  if (!roomCode) {
    setMessage('Nomor kamar wajib diisi.')
    setLoading(false)
    return
  }

  if (!monthlyPrice || monthlyPrice <= 0) {
    setMessage('Harga sewa kamar harus lebih dari 0.')
    setLoading(false)
    return
  }

  const isDuplicate = rooms.some(
    (room) => String(room.room_code || '').toUpperCase() === roomCode
  )

  if (isDuplicate) {
    setMessage('Nomor kamar sudah ada. Gunakan nomor kamar lain.')
    setLoading(false)
    return
  }

  const { error } = await supabase.from('rooms').insert({
    kos_id: kos.id,
    room_code: roomCode,
    room_type: roomForm.roomType,
    monthly_price: monthlyPrice,
    facilities: roomForm.facilities || null,
  })

  if (error) {
    setMessage(error.message)
  } else {
    setMessage(`Kamar ${roomCode} berhasil ditambahkan.`)
    setShowAddRoomModal(false)
    await loadKosData()
  }

  setLoading(false)
}

function openDeleteRoomModal(room) {
  setSelectedDeleteRoom(room)
  setMessage('')
  setShowDeleteRoomModal(true)
}

function closeDeleteRoomModal() {
  setShowDeleteRoomModal(false)
  setSelectedDeleteRoom(null)
  setMessage('')
}

async function handleDeleteRoom() {
  setLoading(true)
  setMessage('')

  if (!selectedDeleteRoom?.room_id) {
    setMessage('Data kamar tidak ditemukan.')
    setLoading(false)
    return
  }

  const { error } = await supabase.rpc('delete_room_if_safe', {
    p_room_id: selectedDeleteRoom.room_id,
  })

  if (error) {
    setMessage(error.message)
  } else {
    setMessage(`Kamar ${selectedDeleteRoom.room_code} berhasil dihapus.`)
    setShowDeleteRoomModal(false)
    setSelectedDeleteRoom(null)
    await loadKosData()
  }

  setLoading(false)
}

function openPaymentModal(room) {
  if (!room.current_bill_id) {
    setMessage('Tagihan bulan ini belum tersedia untuk kamar ini.')
    return
  }

  const isRenewalPayment = room.current_bill_status === 'lunas'

  setSelectedPaymentRoom(room)
  setPaymentForm({
    paymentDate: new Date().toISOString().split('T')[0],
    amount: isRenewalPayment
      ? Number(room.monthly_price || 0)
      : room.current_bill_amount || room.monthly_price || '',
    paymentMethod: 'Tunai',
    rentDuration: '1',
    customRentDuration: '',
    notes: '',
  })
  setMessage('')
  setShowPaymentModal(true)
}

function closePaymentModal() {
  setShowPaymentModal(false)
  setSelectedPaymentRoom(null)
  setMessage('')
}

function handlePaymentChange(e) {
  const { name, value } = e.target

  setPaymentForm((prev) => {
    const nextForm = {
      ...prev,
      [name]: value,
    }

    // Saat Perpanjang Sewa, nominal otomatis mengikuti
    // harga bulanan kamar x lama sewa yang dipilih.
    if (
      selectedPaymentRoom?.current_bill_status === 'lunas' &&
      (name === 'rentDuration' || name === 'customRentDuration')
    ) {
      nextForm.amount = getRentTotal(selectedPaymentRoom, nextForm)
    }

    return nextForm
  })
}

async function handleRecordPayment(e) {
  e.preventDefault()
  setLoading(true)
  setMessage('')

  if (!selectedPaymentRoom?.current_bill_id) {
    setMessage('Tagihan tidak ditemukan.')
    setLoading(false)
    return
  }

  // Lama sewa hanya dipakai saat status tagihan sudah lunas,
  // yaitu ketika owner sedang memperpanjang masa sewa.
  // Kalau status masih belum bayar, pembayaran hanya melunasi tagihan berjalan
  // dan jatuh tempo/sewa sampai tetap mengikuti data saat Isi Kamar.
  const isRenewalPayment = selectedPaymentRoom.current_bill_status === 'lunas'
  const rentMonths = isRenewalPayment ? getRentMonths(paymentForm) : 1

  const { error } = await supabase.rpc('record_payment', {
    p_bill_id: selectedPaymentRoom.current_bill_id,
    p_payment_date: paymentForm.paymentDate,
    p_amount: Number(paymentForm.amount),
    p_payment_method: paymentForm.paymentMethod,
    p_notes: paymentForm.notes || null,
    p_rent_months: rentMonths,
  })

  if (error) {
    setMessage(error.message)
  } else {
    setMessage(selectedPaymentRoom.current_bill_status === 'lunas' ? 'Sewa berhasil diperpanjang.' : 'Pembayaran berhasil dicatat.')
    setShowPaymentModal(false)
    setSelectedPaymentRoom(null)
    await loadKosData()
  }

  setLoading(false)
}

function openCheckoutModal(room) {
  if (!room.occupancy_id) {
    setMessage('Data penghuni tidak ditemukan.')
    return
  }

  setSelectedCheckoutRoom(room)
  setCheckoutForm({
    endDate: new Date().toISOString().split('T')[0],
  })
  setMessage('')
  setShowCheckoutModal(true)
}

function closeCheckoutModal() {
  setShowCheckoutModal(false)
  setSelectedCheckoutRoom(null)
  setMessage('')
}

function handleCheckoutChange(e) {
  const { name, value } = e.target

  setCheckoutForm((prev) => ({
    ...prev,
    [name]: value,
  }))
}

async function handleCheckoutTenant(e) {
  e.preventDefault()
  setLoading(true)
  setMessage('')

  if (!selectedCheckoutRoom?.occupancy_id) {
    setMessage('Data hunian tidak ditemukan.')
    setLoading(false)
    return
  }

  const { error } = await supabase.rpc('checkout_tenant', {
    p_occupancy_id: selectedCheckoutRoom.occupancy_id,
    p_end_date: checkoutForm.endDate,
  })

  if (error) {
    setMessage(error.message)
  } else {
    setMessage('Penghuni berhasil dikeluarkan dan kamar menjadi kosong.')
    setShowCheckoutModal(false)
    setSelectedCheckoutRoom(null)
    await loadKosData()
  }

  setLoading(false)
}

function openEditTenantModal(room) {
  if (!room.tenant_id || !room.occupancy_id) {
    setMessage('Data penghuni tidak ditemukan.')
    return
  }

  setSelectedEditTenantRoom(room)
  setEditTenantForm({
    fullName: room.tenant_name || '',
    phone: room.tenant_phone || '',
    startDate: room.start_date || new Date().toISOString().split('T')[0],
    notes: room.tenant_note || '',
  })
  setMessage('')
  setShowEditTenantModal(true)
}

function closeEditTenantModal() {
  setShowEditTenantModal(false)
  setSelectedEditTenantRoom(null)
  setMessage('')
}

function handleEditTenantChange(e) {
  const { name, value } = e.target

  setEditTenantForm((prev) => ({
    ...prev,
    [name]: value,
  }))
}

async function handleUpdateTenant(e) {
  e.preventDefault()
  setLoading(true)
  setMessage('')

  if (!selectedEditTenantRoom?.tenant_id) {
    setMessage('Data penghuni tidak ditemukan.')
    setLoading(false)
    return
  }

  const { error: tenantError } = await supabase
    .from('tenants')
    .update({
      full_name: editTenantForm.fullName,
      phone: editTenantForm.phone,
      address: null,
      notes: editTenantForm.notes || null,
    })
    .eq('id', selectedEditTenantRoom.tenant_id)

  if (tenantError) {
    setMessage(tenantError.message)
    setLoading(false)
    return
  }

  const { error: occupancyError } = await supabase
    .from('occupancies')
    .update({
      start_date: editTenantForm.startDate,
    })
    .eq('id', selectedEditTenantRoom.occupancy_id)

  if (occupancyError) {
    setMessage(occupancyError.message)
  } else {
    setMessage('Data penghuni berhasil diperbarui.')
    setShowEditTenantModal(false)
    setSelectedEditTenantRoom(null)
    await loadKosData()
  }

  setLoading(false)
}

function openEditRoomModal(room) {
  setSelectedEditRoom(room)
  setEditRoomForm({
    roomCode: room.room_code || '',
    roomType: room.room_type || 'kecil',
    monthlyPrice: room.monthly_price || '',
    facilities: room.facilities || '',
    notes: room.notes || '',
  })
  setMessage('')
  setShowEditRoomModal(true)
}

function closeEditRoomModal() {
  setShowEditRoomModal(false)
  setSelectedEditRoom(null)
  setMessage('')
}

function handleEditRoomChange(e) {
  const { name, value } = e.target

  setEditRoomForm((prev) => ({
    ...prev,
    [name]: value,
  }))
}

async function handleUpdateRoom(e) {
  e.preventDefault()
  setLoading(true)
  setMessage('')

  if (!selectedEditRoom?.room_id) {
    setMessage('Data kamar tidak ditemukan.')
    setLoading(false)
    return
  }

  const { error: roomError } = await supabase
    .from('rooms')
    .update({
      room_code: editRoomForm.roomCode,
      room_type: editRoomForm.roomType,
      monthly_price: Number(editRoomForm.monthlyPrice),
      facilities: editRoomForm.facilities,
    })
    .eq('id', selectedEditRoom.room_id)

  if (roomError) {
    setMessage(roomError.message)
    setLoading(false)
    return
  }

  if (
    selectedEditRoom.current_bill_id &&
    selectedEditRoom.current_bill_status === 'belum'
  ) {
    await supabase
      .from('bills')
      .update({
        amount: Number(editRoomForm.monthlyPrice),
      })
      .eq('id', selectedEditRoom.current_bill_id)
  }

  setMessage('Data kamar berhasil diperbarui.')
  setShowEditRoomModal(false)
  setSelectedEditRoom(null)
  await loadKosData()
  setLoading(false)
}

function openMoveRoomModal(room) {
  if (!room.occupancy_id) {
    setMessage('Data hunian tidak ditemukan.')
    return
  }

  const emptyRooms = rooms.filter((item) => item.room_status === 'kosong')

  if (emptyRooms.length === 0) {
    setMessage('Tidak ada kamar kosong untuk pindah kamar.')
    return
  }

  setSelectedMoveRoom(room)
  setMoveRoomForm({
    targetRoomId: emptyRooms[0].room_id,
  })
  setMessage('')
  setShowMoveRoomModal(true)
}

function closeMoveRoomModal() {
  setShowMoveRoomModal(false)
  setSelectedMoveRoom(null)
  setMessage('')
}

function handleMoveRoomChange(e) {
  const { name, value } = e.target

  setMoveRoomForm((prev) => ({
    ...prev,
    [name]: value,
  }))
}

function handleSettingsChange(e) {
  const { name, value } = e.target

  setSettingsForm((prev) => ({
    ...prev,
    [name]: value,
  }))
}

async function handleUpdateSettings(e) {
  e.preventDefault()
  setLoading(true)
  setMessage('')

  if (!kos?.id) {
    setMessage('Data kos tidak ditemukan.')
    setLoading(false)
    return
  }

  const { error } = await supabase
    .from('kos')
    .update({
      name: settingsForm.name,
      address: settingsForm.address,
      phone: settingsForm.phone,
      large_room_price: Number(settingsForm.largeRoomPrice),
      small_room_price: Number(settingsForm.smallRoomPrice),
    })
    .eq('id', kos.id)

  if (error) {
    setMessage(error.message)
  } else {
    setMessage('Pengaturan Kos Ayko berhasil diperbarui.')
    await loadKosData()
  }

  setLoading(false)
}

async function handleMoveRoom(e) {
  e.preventDefault()
  setLoading(true)
  setMessage('')

  if (!selectedMoveRoom?.occupancy_id) {
    setMessage('Data hunian tidak ditemukan.')
    setLoading(false)
    return
  }

  if (!moveRoomForm.targetRoomId) {
    setMessage('Pilih kamar tujuan terlebih dahulu.')
    setLoading(false)
    return
  }

  const targetRoom = rooms.find((room) => room.room_id === moveRoomForm.targetRoomId)

  if (!targetRoom || targetRoom.room_status !== 'kosong') {
    setMessage('Kamar tujuan tidak tersedia.')
    setLoading(false)
    return
  }

  const { error: occupancyError } = await supabase
    .from('occupancies')
    .update({
      room_id: moveRoomForm.targetRoomId,
    })
    .eq('id', selectedMoveRoom.occupancy_id)

  if (occupancyError) {
    setMessage(occupancyError.message)
    setLoading(false)
    return
  }

  if (
    selectedMoveRoom.current_bill_id &&
    selectedMoveRoom.current_bill_status !== 'lunas'
  ) {
    await supabase
      .from('bills')
      .update({
        room_id: moveRoomForm.targetRoomId,
        amount: Number(targetRoom.monthly_price),
      })
      .eq('id', selectedMoveRoom.current_bill_id)
  }

  setMessage('Penghuni berhasil dipindahkan ke kamar baru.')
  setShowMoveRoomModal(false)
  setSelectedMoveRoom(null)
  await loadKosData()
  setLoading(false)
}

async function handleGenerateBills() {
  setLoading(true)
  setMessage('')

  const { error } = await supabase.rpc('generate_monthly_bills')

  if (error) {
    setMessage(error.message)
  } else {
    setMessage('Tagihan bulan ini berhasil dibuat atau sudah tersedia.')
    await loadKosData()
  }

  setLoading(false)
}

function formatPhoneForCSV(value) {
  const phone = String(value || '').trim()

  if (!phone) return '-'

  // Dipaksa sebagai teks agar Excel/Sheets tidak mengubah nomor HP
  // menjadi 8.12E+10 atau menghapus angka 0 di depan.
  return `="${phone}"`
}

function formatCurrencyForCSV(value) {
  const amount = Number(value || 0)

  if (!amount) return '-'

  // Dipaksa sebagai teks agar Excel tidak menampilkan ######
  // ketika kolom nominal terlalu sempit.
  return `="Rp ${amount.toLocaleString('id-ID')}"`
}

function formatDateForCSV(value) {
  if (!value) return '-'

  return `="${formatDate(value)}"`
}

async function exportReportCSV() {
  if (!rooms || rooms.length === 0) {
    setMessage('Belum ada data kamar untuk diexport.')
    return
  }

  const today = new Date().toLocaleDateString('id-ID')
  const roomIds = rooms.map((room) => room.room_id).filter(Boolean)
  const tenantIds = rooms.map((room) => room.tenant_id).filter(Boolean)

  const latestBillByRoom = new Map()
  const latestBillByOccupancy = new Map()
  const tenantNoteById = new Map()

  if (roomIds.length > 0) {
    const { data: billData } = await supabase
      .from('bills')
      .select('room_id, occupancy_id, amount, due_date, status, updated_at, created_at')
      .in('room_id', roomIds)

    ;(billData || []).forEach((bill) => {
      if (!bill.room_id) return

      const existing = latestBillByRoom.get(bill.room_id)
      const existingTime = existing
        ? new Date(existing.due_date || existing.updated_at || existing.created_at || 0).getTime()
        : 0
      const billTime = new Date(bill.due_date || bill.updated_at || bill.created_at || 0).getTime()

      if (!existing || billTime >= existingTime) {
        latestBillByRoom.set(bill.room_id, bill)
      }

      if (bill.occupancy_id) {
        const existingOccupancyBill = latestBillByOccupancy.get(bill.occupancy_id)
        const existingOccupancyTime = existingOccupancyBill
          ? new Date(existingOccupancyBill.due_date || existingOccupancyBill.updated_at || existingOccupancyBill.created_at || 0).getTime()
          : 0

        if (!existingOccupancyBill || billTime >= existingOccupancyTime) {
          latestBillByOccupancy.set(bill.occupancy_id, bill)
        }
      }
    })
  }

  if (tenantIds.length > 0) {
    const { data: tenantData } = await supabase
      .from('tenants')
      .select('id, address, notes')
      .in('id', tenantIds)

    ;(tenantData || []).forEach((tenant) => {
      tenantNoteById.set(tenant.id, tenant.notes || tenant.address || '')
    })
  }

  const rows = [
    ['Laporan Pengelolaan Kos'],
    ['Nama Kos', kos?.name || 'Kos Ayko'],
    ['Alamat Kos', kos?.address || '-'],
    ['No WhatsApp Pengelola', formatPhoneForCSV(kos?.phone)],
    ['Email Admin', session?.user?.email || '-'],
    ['Tanggal Export', today],
    [],
    [
      'Kamar',
      'Tipe Kamar',
      'Harga Bulanan',
      'Status Kamar',
      'Nama Penghuni',
      'Nomor HP',
      'Catatan Penghuni',
      'Status Bayar',
      'Nominal Tagihan',
      'Sewa Sampai',
    ],
  ]

  rooms.forEach((room) => {
    const latestBill = latestBillByOccupancy.get(room.occupancy_id) || latestBillByRoom.get(room.room_id)
    const tenantNote = room.tenant_note || tenantNoteById.get(room.tenant_id) || '-'
    const billAmount = room.current_bill_amount || latestBill?.amount || 0
    const rentEndDate = room.current_bill_due_date || latestBill?.due_date || '-'
    const billStatus = room.current_bill_status || latestBill?.status || '-'

    rows.push([
      room.room_code || '-',
      room.room_type || '-',
      formatCurrencyForCSV(room.monthly_price),
      room.room_status || '-',
      room.tenant_name || '-',
      formatPhoneForCSV(room.tenant_phone),
      tenantNote || '-',
      billStatus,
      formatCurrencyForCSV(billAmount),
      formatDateForCSV(rentEndDate),
    ])
  })

  const csvContent = rows
    .map((row) =>
      row
        .map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`)
        .join(';')
    )
    .join('\n')

  const blob = new Blob(['\uFEFF' + csvContent], {
    type: 'text/csv;charset=utf-8;',
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = `laporan-${kos?.name || 'kos-ayko'}-${new Date()
    .toISOString()
    .split('T')[0]}.csv`

  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)

  setMessage('Laporan berhasil diexport.')
}

function printReport() {
  setMessage('')
  window.print()
}

  const totalRooms = rooms.length
  const occupiedRooms = rooms.filter((room) => room.room_status === 'terisi').length
  const emptyRooms = rooms.filter((room) => room.room_status === 'kosong').length
  const unpaidRooms = rooms.filter((room) => room.current_bill_status === 'belum').length

if (mode === 'reset') {
  return (
    <div className="app">
      <div className="auth-card">
        <h1>ApsKos Admin</h1>
        <p className="subtitle">Buat password baru untuk akun kamu.</p>

        <form className="form" onSubmit={handleUpdatePassword}>
          <label>Password Baru</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Minimal 6 karakter"
            required
          />

          <button disabled={loading}>
            {loading ? 'Menyimpan...' : 'Simpan Password Baru'}
          </button>

          {message && <p className="message">{message}</p>}
        </form>

        <button
          className="link-btn"
          onClick={() => {
            setMode('login')
            setMessage('')
            window.history.replaceState(null, '', '/')
          }}
        >
          Kembali ke login
        </button>
      </div>
    </div>
  )
}

  if (session && kos) {
  const pageTitle =
    activePage === 'beranda'
      ? 'Beranda'
      : activePage === 'kamar'
      ? 'Kamar & Penghuni'
      : activePage === 'keuangan'
      ? 'Keuangan'
      : activePage === 'laporan'
      ? 'Laporan'
      : 'Pengaturan'

  const filteredRooms = rooms.filter((room) => {
  if (roomFilter === 'semua') return true
  if (roomFilter === 'terisi') return room.room_status === 'terisi'
  if (roomFilter === 'kosong') return room.room_status === 'kosong'
  if (roomFilter === 'besar') return room.room_type === 'besar'
  if (roomFilter === 'kecil') return room.room_type === 'kecil'
  if (roomFilter === 'belum') return room.current_bill_status === 'belum'
  if (roomFilter === 'lunas') return room.current_bill_status === 'lunas'
  return true
})

  return (
    <div className="layout">
      <aside className="sidebar">
        <h2>ApsKos Admin</h2>

        <button
          className={activePage === 'beranda' ? 'menu active' : 'menu'}
          onClick={() => setActivePage('beranda')}
        >
          Beranda
        </button>

        <button
          className={activePage === 'kamar' ? 'menu active' : 'menu'}
          onClick={() => setActivePage('kamar')}
        >
          Kamar & Penghuni
        </button>

        <button
          className={activePage === 'keuangan' ? 'menu active' : 'menu'}
          onClick={() => setActivePage('keuangan')}
        >
          Keuangan
        </button>

        <button
          className={activePage === 'laporan' ? 'menu active' : 'menu'}
          onClick={() => setActivePage('laporan')}
        >
          Laporan
        </button>

        <div className="bottom-menu">
          <button
            className={activePage === 'pengaturan' ? 'menu active' : 'menu'}
            onClick={() => setActivePage('pengaturan')}
          >
            Pengaturan
          </button>

          <button className="logout" onClick={handleLogout}>
            Keluar
          </button>
        </div>
      </aside>

      <main className="content">
        <div className="topbar">
          <div>
            <h1>{pageTitle}</h1>
            <p>{kos.name} • {session.user.email}</p>
          </div>
        </div>

        {activePage === 'beranda' && (
          <>
            <section className="stats">
              <div className="stat-card">
                <p>Total Kamar</p>
                <h2>{totalRooms}</h2>
                <span>2 besar, 4 kecil</span>
              </div>

              <div className="stat-card">
                <p>Kamar Terisi</p>
                <h2>{occupiedRooms}</h2>
                <span>{emptyRooms} kamar kosong</span>
              </div>

              <div className="stat-card">
                <p>Kamar Kosong</p>
                <h2>{emptyRooms}</h2>
                <span>Siap diisi penghuni</span>
              </div>

              <div className="stat-card">
                <p>Belum Bayar</p>
                <h2>{unpaidRooms}</h2>
                <span>Tagihan aktif</span>
              </div>
            </section>

            <section className="panel">
              <div className="panel-header">
                <h2>Ringkasan Kamar</h2>
                <button onClick={() => setActivePage('kamar')}>
                  Lihat Kamar
                </button>
              </div>

              <div className="room-grid">
                {rooms.map((room) => (
                  <div className="room-card" key={room.room_id}>
                    <div className="room-top">
                      <h3>{room.room_code}</h3>
                      <span className={room.room_status === 'terisi' ? 'badge green' : 'badge red'}>
                        {room.room_status}
                      </span>
                    </div>

                    <p className="room-type">
                      Kamar {room.room_type} • Rp {Number(room.monthly_price).toLocaleString('id-ID')}
                    </p>

                    {room.room_status === 'terisi' ? (
                      <>
                        <p><b>Penghuni:</b> {room.tenant_name}</p>
                        <p><b>Status bayar:</b> {room.current_bill_status || '-'}</p>
                      </>
                    ) : (
                      <p className="empty-text">Belum ada penghuni</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {activePage === 'kamar' && (
          <section className="panel">
            <div className="panel-header">
  <h2>Daftar Kamar & Penghuni</h2>
  <button onClick={openAddRoomModal}>Tambah Kamar</button>
</div>

<div className="filter-bar">
  <button
    className={roomFilter === 'semua' ? 'filter-btn active' : 'filter-btn'}
    onClick={() => {
      setRoomFilter('semua')
      setShowAdvancedRoomFilter(false)
    }}
  >
    Semua
  </button>

  <button
    className={roomFilter === 'kosong' ? 'filter-btn active' : 'filter-btn'}
    onClick={() => {
      setRoomFilter('kosong')
      setShowAdvancedRoomFilter(false)
    }}
  >
    Kosong
  </button>

  <button
    className={roomFilter === 'terisi' ? 'filter-btn active' : 'filter-btn'}
    onClick={() => {
      setRoomFilter('terisi')
      setShowAdvancedRoomFilter(false)
    }}
  >
    Terisi
  </button>

  <div className="advanced-filter">
    <button
      type="button"
      className={['besar', 'kecil', 'belum', 'lunas'].includes(roomFilter) ? 'filter-btn active' : 'filter-btn'}
      onClick={() => setShowAdvancedRoomFilter((prev) => !prev)}
    >
      Filter Lainnya
    </button>

    {showAdvancedRoomFilter && (
      <div className="advanced-filter-menu">
        <p className="advanced-filter-title">Tipe Kamar</p>
        <button type="button" onClick={() => { setRoomFilter('besar'); setShowAdvancedRoomFilter(false) }}>Kamar Besar</button>
        <button type="button" onClick={() => { setRoomFilter('kecil'); setShowAdvancedRoomFilter(false) }}>Kamar Kecil</button>

        <p className="advanced-filter-title">Status Bayar</p>
        <button type="button" onClick={() => { setRoomFilter('belum'); setShowAdvancedRoomFilter(false) }}>Belum Bayar</button>
        <button type="button" onClick={() => { setRoomFilter('lunas'); setShowAdvancedRoomFilter(false) }}>Lunas</button>

        <button
          type="button"
          className="advanced-filter-reset"
          onClick={() => {
            setRoomFilter('semua')
            setShowAdvancedRoomFilter(false)
          }}
        >
          Reset Filter
        </button>
      </div>
    )}
  </div>

  {['besar', 'kecil', 'belum', 'lunas'].includes(roomFilter) && (
    <span className="active-filter-label">
      Aktif: {roomFilter === 'besar'
        ? 'Kamar Besar'
        : roomFilter === 'kecil'
        ? 'Kamar Kecil'
        : roomFilter === 'belum'
        ? 'Belum Bayar'
        : 'Lunas'}
    </span>
  )}
</div>

            <div className="room-grid">
              {filteredRooms.map((room) => (
                <div className="room-card" key={room.room_id}>
                  <div className="room-top">
                    <h3>{room.room_code}</h3>

                    <div className="room-top-actions">
                      <span className={room.room_status === 'terisi' ? 'badge green' : 'badge red'}>
                        {room.room_status}
                      </span>

                      <div className="room-menu-wrapper">
                        <button
                          type="button"
                          className="room-menu-trigger"
                          onClick={() => toggleRoomMenu(room.room_id)}
                          aria-label={`Menu aksi kamar ${room.room_code}`}
                        >
                          ⋮
                        </button>

                        {openRoomMenuId === room.room_id && (
                          <div className="room-menu-dropdown">
                            {room.room_status === 'terisi' ? (
                              <>
                                <button
                                  type="button"
                                  className="room-menu-item"
                                  onClick={() => {
                                    closeRoomMenu()
                                    openEditTenantModal(room)
                                  }}
                                >
                                  Edit Penghuni
                                </button>

                                <button
                                  type="button"
                                  className="room-menu-item"
                                  onClick={() => {
                                    closeRoomMenu()
                                    openMoveRoomModal(room)
                                  }}
                                >
                                  Pindah Kamar
                                </button>

                                <button
                                  type="button"
                                  className="room-menu-item"
                                  onClick={() => {
                                    closeRoomMenu()
                                    openEditRoomModal(room)
                                  }}
                                >
                                  Edit Kamar
                                </button>

                                <div className="room-menu-divider"></div>

                                <button
                                  type="button"
                                  className="room-menu-item danger"
                                  onClick={() => {
                                    closeRoomMenu()
                                    openCheckoutModal(room)
                                  }}
                                >
                                  Penghuni Keluar
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  className="room-menu-item"
                                  onClick={() => {
                                    closeRoomMenu()
                                    openEditRoomModal(room)
                                  }}
                                >
                                  Edit Kamar
                                </button>

                                {!room.has_history && (
                                  <>
                                    <div className="room-menu-divider"></div>

                                    <button
                                      type="button"
                                      className="room-menu-item danger"
                                      onClick={() => {
                                        closeRoomMenu()
                                        openDeleteRoomModal(room)
                                      }}
                                    >
                                      Hapus Kamar
                                    </button>
                                  </>
                                )}
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  {filteredRooms.length === 0 && (
  <p className="empty-filter-text">
    Tidak ada kamar yang sesuai dengan filter ini.
  </p>
)}

                  <p className="room-type">
                    Kamar {room.room_type} • Rp {Number(room.monthly_price).toLocaleString('id-ID')}
                  </p>

                  {room.room_status === 'terisi' ? (
                    <>
  <p><b>Nama:</b> {room.tenant_name}</p>
  <p><b>No HP:</b> {room.tenant_phone || '-'}</p>
  <p><b>Status Bayar:</b> {room.current_bill_status || '-'}</p>
  <p>
    <b>Sewa Sampai:</b>{' '}
    {formatDate(room.current_bill_due_date)}
  </p>
  {room.tenant_note && (
    <p><b>Catatan:</b> {room.tenant_note}</p>
  )}
</>
  ) : (
  <>
  <p className="empty-text">Kamar masih kosong</p>

  <div className="room-actions">
    <button
      className="small-action"
      onClick={() => openTenantModal(room)}
    >
      Isi Kamar
    </button>
  </div>
</>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {activePage === 'keuangan' && (
  <>
    <section className="panel">
      <div className="panel-header">
        <h2>Keuangan Bulan Ini</h2>

      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Kamar</th>
              <th>Penghuni</th>
              <th>Nominal</th>
              <th>Status</th>
              <th>Sewa Sampai</th>
              <th>Aksi</th>
            </tr>
          </thead>

          <tbody>
            {rooms
              .filter((room) => room.room_status === 'terisi')
              .map((room) => (
                <tr key={room.room_id}>
                  <td>{room.room_code}</td>
                  <td>{room.tenant_name}</td>
                  <td>
                    Rp {Number(room.current_bill_amount || room.monthly_price).toLocaleString('id-ID')}
                  </td>
                  <td>
                    <span className={room.current_bill_status === 'lunas' ? 'badge green' : 'badge red'}>
                      {room.current_bill_status || 'belum'}
                    </span>
                  </td>
                  <td>{formatDate(room.current_bill_due_date)}</td>
                  <td>
                    <button
                      className="table-action"
                      onClick={() => openPaymentModal(room)}
                    >
                      {room.current_bill_status === 'lunas' ? 'Perpanjang Sewa' : 'Catat Bayar'}
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </section>

    <section className="panel payment-history-panel">
      <div className="panel-header">
        <h2>Riwayat Pembayaran</h2>
      </div>

      <div className="table-wrap payment-history-scroll">
        <table>
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Kamar</th>
              <th>Penghuni</th>
              <th>Nominal</th>
              <th>Metode</th>
              <th>Catatan</th>
            </tr>
          </thead>

          <tbody>
            {paymentHistory.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty-table">
                  Belum ada riwayat pembayaran.
                </td>
              </tr>
            ) : (
              paymentHistory.map((payment) => (
                <tr key={payment.id}>
                  <td>{payment.payment_date || '-'}</td>
                  <td>{payment.bills?.rooms?.room_code || '-'}</td>
                  <td>{payment.bills?.tenants?.full_name || '-'}</td>
                  <td>
                    Rp {Number(payment.amount || 0).toLocaleString('id-ID')}
                  </td>
                  <td>{payment.payment_method || '-'}</td>
                  <td>{payment.notes === 'Pembayaran awal saat penghuni masuk.' ? '-' : payment.notes || '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  </>
)}


        {activePage === 'laporan' && (
          <>
            <section className="stats">
              <div className="stat-card">
                <p>Total Kamar</p>
                <h2>{totalRooms}</h2>
                <span>Jumlah kamar Kos Ayko</span>
              </div>

              <div className="stat-card">
                <p>Terisi</p>
                <h2>{occupiedRooms}</h2>
                <span>Kamar memiliki penghuni</span>
              </div>

              <div className="stat-card">
                <p>Kosong</p>
                <h2>{emptyRooms}</h2>
                <span>Kamar belum ditempati</span>
              </div>

              <div className="stat-card">
                <p>Belum Bayar</p>
                <h2>{unpaidRooms}</h2>
                <span>Perlu dicatat pembayarannya</span>
              </div>
            </section>

            <section className="panel">
              <div className="panel-header">
                <h2>Laporan Status Kamar</h2>

            <div className="panel-actions">
                <button onClick={exportReportCSV}>Export</button>
                <button onClick={printReport}>Print</button>
              </div>
            </div>

            <div className="report-header">
              <h3>{kos.name}</h3>
              <p>Alamat: {kos.address || '-'}</p>
              <p>No WhatsApp Pengelola: {kos.phone || '-'}</p>
              <p>Admin: {session.user.email}</p>
              <p>Tanggal laporan: {new Date().toLocaleDateString('id-ID')}</p>
            </div>

            <div className="report-summary">
              <div>
                <span>Total Kamar</span>
                <strong>{totalRooms}</strong>
              </div>
              <div>
                <span>Terisi</span>
                <strong>{occupiedRooms}</strong>
              </div>
              <div>
                <span>Kosong</span>
                <strong>{emptyRooms}</strong>
              </div>
              <div>
                <span>Belum Bayar</span>
                <strong>{unpaidRooms}</strong>
              </div>
            </div>

              <div className="table-wrap report-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Kamar</th>
                      <th>Tipe</th>
                      <th>Penghuni</th>
                      <th>No HP</th>
                      <th>Harga Bulanan</th>
                      <th>Nominal Tagihan</th>
                      <th>Sewa Sampai</th>
                      <th>Status Kamar</th>
                      <th>Status Bayar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rooms.map((room) => (
                      <tr key={room.room_id}>
                        <td>{room.room_code}</td>
                        <td>{room.room_type}</td>
                        <td>{room.tenant_name || '-'}</td>
                        <td>{room.tenant_phone || '-'}</td>
                        <td>Rp {Number(room.monthly_price || 0).toLocaleString('id-ID')}</td>
                        <td>Rp {Number(room.current_bill_amount || 0).toLocaleString('id-ID')}</td>
                        <td>{formatDate(room.current_bill_due_date)}</td>
                        <td>{room.room_status}</td>
                        <td>{room.current_bill_status || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {activePage === 'pengaturan' && (
  <section className="panel">
    <div className="panel-header">
      <h2>Pengaturan Kos Ayko</h2>
    </div>

    <form className="settings-form" onSubmit={handleUpdateSettings}>
      <div className="settings-grid">
        <div className="setting-input-card">
          <label>Nama Kos</label>
          <input
            name="name"
            value={settingsForm.name}
            onChange={handleSettingsChange}
            placeholder="Nama kos"
            required
          />
        </div>

        <div className="setting-input-card">
          <label>Email Admin</label>
          <input
            value={session.user.email}
            disabled
          />
        </div>

        <div className="setting-input-card">
          <label>Alamat Kos</label>
          <input
            name="address"
            value={settingsForm.address}
            onChange={handleSettingsChange}
            placeholder="Alamat Kos Ayko"
          />
        </div>

        <div className="setting-input-card">
          <label>No WhatsApp Pengelola</label>
          <input
            name="phone"
            value={settingsForm.phone}
            onChange={handleSettingsChange}
            placeholder="08xxxxxxxxxx"
          />
        </div>

        <div className="setting-input-card">
          <label>Tarif Umum Kamar Besar</label>
          <input
            name="largeRoomPrice"
            type="number"
            value={settingsForm.largeRoomPrice}
            onChange={handleSettingsChange}
            placeholder="1000000"
          />
        </div>

        <div className="setting-input-card">
          <label>Tarif Umum Kamar Kecil</label>
          <input
            name="smallRoomPrice"
            type="number"
            value={settingsForm.smallRoomPrice}
            onChange={handleSettingsChange}
            placeholder="950000"
          />
        </div>
      </div>

      <div className="settings-note">
        <b>Catatan:</b> Tarif umum dipakai untuk mengisi otomatis harga saat tambah kamar baru. Harga kamar yang sudah ada tidak berubah, kecuali diubah melalui tombol <b>Edit Kamar</b>.
      </div>

      <button className="settings-save-btn" disabled={loading}>
        {loading ? 'Menyimpan...' : 'Simpan Pengaturan'}
      </button>

      {message && <p className="message">{message}</p>}
    </form>
  </section>
)}
        {showDeleteRoomModal && selectedDeleteRoom && (
  <div className="modal-overlay">
    <div className="modal-card">
      <div className="modal-header">
        <div>
          <h2>Hapus Kamar</h2>
          <p>
            Kamar dipilih: {selectedDeleteRoom.room_code} • Kamar {selectedDeleteRoom.room_type}
          </p>
        </div>

        <button className="close-btn" onClick={closeDeleteRoomModal}>
          ×
        </button>
      </div>

      <div className="form">
        <p className="warning-text">
          Kamar ini belum pernah dipakai. Jika dihapus, kamar akan hilang dari daftar kamar.
          Pastikan kamar ini memang salah dibuat atau tidak diperlukan lagi.
        </p>

        <div className="modal-actions">
          <button type="button" className="cancel-btn" onClick={closeDeleteRoomModal}>
            Batal
          </button>

          <button type="button" className="danger-btn" disabled={loading} onClick={handleDeleteRoom}>
            {loading ? 'Menghapus...' : 'Hapus Kamar'}
          </button>
        </div>

        {message && <p className="message">{message}</p>}
      </div>
    </div>
  </div>
)}

        {showAddRoomModal && (
  <div className="modal-overlay">
    <div className="modal-card">
      <div className="modal-header">
        <div>
          <h2>Tambah Kamar</h2>
          <p>Pilih tipe kamar, lalu sistem akan membuat nomor kamar berikutnya.</p>
        </div>

        <button className="close-btn" onClick={closeAddRoomModal}>
          ×
        </button>
      </div>

      <form className="form" onSubmit={handleAddRoom}>
        <label>Tipe Kamar</label>
        <select
          name="roomType"
          value={roomForm.roomType}
          onChange={handleRoomFormChange}
          required
        >
          <option value="besar">Kamar Besar</option>
          <option value="kecil">Kamar Kecil</option>
        </select>

        <label>Nomor Kamar</label>
        <input
          name="roomCode"
          value={roomForm.roomCode}
          onChange={handleRoomFormChange}
          placeholder="Contoh: B03 atau K05"
          required
        />
        <p className="field-help">Nomor kamar dibuat otomatis, tetapi tetap bisa diubah jika diperlukan.</p>

        <label>Harga Sewa Bulanan</label>
        <input
          name="monthlyPrice"
          type="number"
          value={roomForm.monthlyPrice}
          onChange={handleRoomFormChange}
          placeholder="Contoh: 950000"
          required
        />

        <label>Fasilitas</label>
        <input
          name="facilities"
          value={roomForm.facilities}
          onChange={handleRoomFormChange}
          placeholder="Opsional, contoh: Kasur, lemari, WiFi"
        />


        <div className="modal-actions">
          <button type="button" className="cancel-btn" onClick={closeAddRoomModal}>
            Batal
          </button>

          <button disabled={loading}>
            {loading ? 'Menyimpan...' : 'Simpan Kamar'}
          </button>
        </div>

        {message && <p className="message">{message}</p>}
      </form>
    </div>
  </div>
)}

        {showTenantModal && selectedRoom && (
  <div className="modal-overlay">
    <div className="modal-card">
      <div className="modal-header">
        <div>
          <h2>Isi Kamar</h2>
          <p>
            Kamar dipilih: {selectedRoom.room_code} • Kamar {selectedRoom.room_type}
          </p>
        </div>

        <button className="close-btn" onClick={closeTenantModal}>
          ×
        </button>
      </div>

      <form className="form" onSubmit={handleAddTenant}>
        <label>Nama Penghuni</label>
        <input
          name="fullName"
          value={tenantForm.fullName}
          onChange={handleTenantChange}
          placeholder="Masukkan nama penghuni"
          required
        />

        <label>Nomor HP</label>
        <input
          name="phone"
          value={tenantForm.phone}
          onChange={handleTenantChange}
          placeholder="08xxxxxxxxxx"
        />

        <label>Catatan Penghuni</label>
        <input
          name="note"
          value={tenantForm.note}
          onChange={handleTenantChange}
          placeholder="Opsional, contoh: mahasiswa, kerja shift, asal daerah"
        />

        <label>Tanggal Masuk</label>
        <input
          name="startDate"
          type="date"
          value={tenantForm.startDate}
          onChange={handleTenantChange}
          required
        />

        <label>Lama Sewa</label>
        <select
          name="rentDuration"
          value={tenantForm.rentDuration}
          onChange={handleTenantChange}
        >
          <option value="1">1 bulan</option>
          <option value="6">6 bulan</option>
          <option value="12">12 bulan</option>
          <option value="custom">Lainnya</option>
        </select>

        {tenantForm.rentDuration === 'custom' && (
          <>
            <label>Jumlah Bulan</label>
            <input
              name="customRentDuration"
              type="number"
              min="1"
              value={tenantForm.customRentDuration}
              onChange={handleTenantChange}
              placeholder="Contoh: 3"
              required
            />
          </>
        )}

        <p className="modal-helper">
          Total sewa: Rp {Number(getRentTotal(selectedRoom, tenantForm)).toLocaleString('id-ID')}
          {' '}({getRentMonths(tenantForm)} bulan × Rp {Number(selectedRoom?.monthly_price || 0).toLocaleString('id-ID')})
        </p>

        <label>Status Pembayaran</label>
        <select
          name="paymentStatus"
          value={tenantForm.paymentStatus}
          onChange={handleTenantChange}
        >
          <option value="belum">Belum Bayar</option>
          <option value="lunas">Lunas</option>
        </select>

        <div className="modal-actions">
          <button type="button" className="cancel-btn" onClick={closeTenantModal}>
            Batal
          </button>

          <button disabled={loading}>
            {loading ? 'Menyimpan...' : 'Simpan Penghuni'}
          </button>
        </div>

        {message && <p className="message">{message}</p>}
      </form>
    </div>
  </div>
)}

{showPaymentModal && selectedPaymentRoom && (
  <div className="modal-overlay">
    <div className="modal-card">
      <div className="modal-header">
        <div>
          <h2>{selectedPaymentRoom.current_bill_status === 'lunas' ? 'Perpanjang Sewa' : 'Catat Pembayaran'}</h2>
          <p>
            {selectedPaymentRoom.room_code} • {selectedPaymentRoom.tenant_name}
          </p>
        </div>

        <button className="close-btn" onClick={closePaymentModal}>
          ×
        </button>
      </div>

      <form className="form" onSubmit={handleRecordPayment}>
        <p className="modal-helper">
          {selectedPaymentRoom.current_bill_status === 'lunas'
            ? 'Pilih lama sewa untuk memperpanjang masa sewa dari tanggal sewa sampai saat ini.'
            : 'Pembayaran ini hanya melunasi tagihan berjalan. Masa sewa tetap sesuai saat kamar diisi.'}
        </p>

        <label>Tanggal Bayar</label>
        <input
          name="paymentDate"
          type="date"
          value={paymentForm.paymentDate}
          onChange={handlePaymentChange}
          required
        />

        <label>Nominal Bayar</label>
        <input
          name="amount"
          type="number"
          value={paymentForm.amount}
          onChange={handlePaymentChange}
          required
        />

        <label>Metode Pembayaran</label>
        <select
          name="paymentMethod"
          value={paymentForm.paymentMethod}
          onChange={handlePaymentChange}
        >
          <option value="Tunai">Tunai</option>
          <option value="Transfer">Transfer</option>
          <option value="QRIS">QRIS</option>
        </select>

        {selectedPaymentRoom.current_bill_status === 'lunas' && (
          <>
            <label>Lama Sewa</label>
            <select
              name="rentDuration"
              value={paymentForm.rentDuration}
              onChange={handlePaymentChange}
            >
              <option value="1">1 bulan</option>
              <option value="6">6 bulan</option>
              <option value="12">12 bulan</option>
              <option value="custom">Lainnya</option>
            </select>

            {paymentForm.rentDuration === 'custom' && (
              <>
                <label>Jumlah Bulan</label>
                <input
                  name="customRentDuration"
                  type="number"
                  min="1"
                  value={paymentForm.customRentDuration}
                  onChange={handlePaymentChange}
                  placeholder="Contoh: 3"
                  required
                />
              </>
            )}
          </>
        )}

                {selectedPaymentRoom.current_bill_status === 'lunas' && (
          <p className="modal-helper">
            Total perpanjangan: Rp {Number(getRentTotal(selectedPaymentRoom, paymentForm)).toLocaleString('id-ID')}
            {' '}({getRentMonths(paymentForm)} bulan × Rp {Number(selectedPaymentRoom?.monthly_price || 0).toLocaleString('id-ID')})
          </p>
        )}

<label>Catatan Pembayaran</label>
        <input
          name="notes"
          value={paymentForm.notes}
          onChange={handlePaymentChange}
          placeholder="Opsional"
        />

        <div className="modal-actions">
          <button type="button" className="cancel-btn" onClick={closePaymentModal}>
            Batal
          </button>

          <button disabled={loading}>
            {loading ? 'Menyimpan...' : selectedPaymentRoom.current_bill_status === 'lunas' ? 'Simpan Perpanjangan' : 'Simpan Pembayaran'}
          </button>
        </div>

        {message && <p className="message">{message}</p>}
      </form>
    </div>
  </div>
)}

{showCheckoutModal && selectedCheckoutRoom && (
  <div className="modal-overlay">
    <div className="modal-card">
      <div className="modal-header">
        <div>
          <h2>Penghuni Keluar</h2>
          <p>
            {selectedCheckoutRoom.room_code} • {selectedCheckoutRoom.tenant_name}
          </p>
        </div>

        <button className="close-btn" onClick={closeCheckoutModal}>
          ×
        </button>
      </div>

      <form className="form" onSubmit={handleCheckoutTenant}>
        <p className="warning-text">
          Data penghuni tidak akan dihapus, tetapi status hunian akan diakhiri.
          Setelah disimpan, kamar akan berubah menjadi kosong.
        </p>

        <label>Tanggal Keluar</label>
        <input
          name="endDate"
          type="date"
          value={checkoutForm.endDate}
          onChange={handleCheckoutChange}
          required
        />

        <div className="modal-actions">
          <button type="button" className="cancel-btn" onClick={closeCheckoutModal}>
            Batal
          </button>

          <button className="danger-btn" disabled={loading}>
            {loading ? 'Memproses...' : 'Simpan Penghuni Keluar'}
          </button>
        </div>

        {message && <p className="message">{message}</p>}
      </form>
    </div>
  </div>
)}

{showEditTenantModal && selectedEditTenantRoom && (
  <div className="modal-overlay">
    <div className="modal-card">
      <div className="modal-header">
        <div>
          <h2>Edit Penghuni</h2>
          <p>
            {selectedEditTenantRoom.room_code} • {selectedEditTenantRoom.tenant_name}
          </p>
        </div>

        <button className="close-btn" onClick={closeEditTenantModal}>
          ×
        </button>
      </div>

      <form className="form" onSubmit={handleUpdateTenant}>
        <label>Nama Penghuni</label>
        <input
          name="fullName"
          value={editTenantForm.fullName}
          onChange={handleEditTenantChange}
          placeholder="Nama penghuni"
          required
        />

        <label>Nomor HP</label>
        <input
          name="phone"
          value={editTenantForm.phone}
          onChange={handleEditTenantChange}
          placeholder="08xxxxxxxxxx"
        />


        <label>Tanggal Masuk</label>
        <input
          name="startDate"
          type="date"
          value={editTenantForm.startDate}
          onChange={handleEditTenantChange}
          required
        />

        <label>Catatan Penghuni</label>
        <input
          name="notes"
          value={editTenantForm.notes}
          onChange={handleEditTenantChange}
          placeholder="Opsional, contoh: mahasiswa, kerja shift, asal daerah"
        />

        <div className="modal-actions">
          <button type="button" className="cancel-btn" onClick={closeEditTenantModal}>
            Batal
          </button>

          <button disabled={loading}>
            {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>

        {message && <p className="message">{message}</p>}
      </form>
    </div>
  </div>
)}

{showEditRoomModal && selectedEditRoom && (
  <div className="modal-overlay">
    <div className="modal-card">
      <div className="modal-header">
        <div>
          <h2>Edit Kamar</h2>
          <p>
            Kamar dipilih: {selectedEditRoom.room_code} • Kamar {selectedEditRoom.room_type}
          </p>
        </div>

        <button className="close-btn" onClick={closeEditRoomModal}>
          ×
        </button>
      </div>

      <form className="form" onSubmit={handleUpdateRoom}>
        <label>Nomor Kamar</label>
        <input
          name="roomCode"
          value={editRoomForm.roomCode}
          onChange={handleEditRoomChange}
          placeholder="Contoh: K01"
          required
        />

        <label>Tipe Kamar</label>
        <select
          name="roomType"
          value={editRoomForm.roomType}
          onChange={handleEditRoomChange}
          required
        >
          <option value="besar">Kamar Besar</option>
          <option value="kecil">Kamar Kecil</option>
        </select>

        <label>Harga Sewa Bulanan</label>
        <input
          name="monthlyPrice"
          type="number"
          value={editRoomForm.monthlyPrice}
          onChange={handleEditRoomChange}
          placeholder="Contoh: 750000"
          required
        />

        <label>Fasilitas</label>
        <input
          name="facilities"
          value={editRoomForm.facilities}
          onChange={handleEditRoomChange}
          placeholder="Contoh: Kasur, lemari, WiFi"
        />


        <div className="modal-actions">
          <button type="button" className="cancel-btn" onClick={closeEditRoomModal}>
            Batal
          </button>

          <button disabled={loading}>
            {loading ? 'Menyimpan...' : 'Simpan Kamar'}
          </button>
        </div>

        {message && <p className="message">{message}</p>}
      </form>
    </div>
  </div>
)}

{showMoveRoomModal && selectedMoveRoom && (
  <div className="modal-overlay">
    <div className="modal-card">
      <div className="modal-header">
        <div>
          <h2>Pindah Kamar</h2>
          <p>
            {selectedMoveRoom.tenant_name} dari kamar {selectedMoveRoom.room_code}
          </p>
        </div>

        <button className="close-btn" onClick={closeMoveRoomModal}>
          ×
        </button>
      </div>

      <form className="form" onSubmit={handleMoveRoom}>
        <p className="warning-text">
          Penghuni akan dipindahkan ke kamar kosong yang dipilih. Data penghuni tetap sama,
          hanya kamar aktifnya yang berubah.
        </p>

        <label>Kamar Tujuan</label>
        <select
          name="targetRoomId"
          value={moveRoomForm.targetRoomId}
          onChange={handleMoveRoomChange}
          required
        >
          {rooms
            .filter((room) => room.room_status === 'kosong')
            .map((room) => (
              <option key={room.room_id} value={room.room_id}>
                {room.room_code} - Kamar {room.room_type} - Rp {Number(room.monthly_price).toLocaleString('id-ID')}
              </option>
            ))}
        </select>

        <div className="modal-actions">
          <button type="button" className="cancel-btn" onClick={closeMoveRoomModal}>
            Batal
          </button>

          <button disabled={loading}>
            {loading ? 'Memindahkan...' : 'Simpan Pindah Kamar'}
          </button>
        </div>

        {message && <p className="message">{message}</p>}
      </form>
    </div>
  </div>
)}
      </main>
    </div>
  )
}

  if (session && !kos) {
  return (
    <div className="app">
      <div className="auth-card">
        <h1>ApsKos Admin</h1>
        <p className="subtitle">Menyiapkan dashboard Kos Ayko...</p>
        {message && <p className="message">{message}</p>}
      </div>
    </div>
  )
}

  return (
  <div className="auth-layout">
    <div className="auth-left">
      <div className="brand-dot">A</div>

      <h1>ApsKos Admin</h1>

      <h2>Kelola administrasi Kos Ayko dengan lebih rapi.</h2>

      <p>
        Sistem pengelolaan khusus Kos Ayko untuk membantu pemilik kos mencatat
        kamar, penghuni, pembayaran, dan laporan secara sederhana.
      </p>

      <div className="building-illustration">
        <div className="building building-small"></div>
        <div className="building building-big"></div>
      </div>
    </div>

    <div className="auth-right">
      <div className="auth-card">
        <h1>ApsKos Admin</h1>

        <p className="subtitle">
          {mode === 'login'
            ? 'Masuk untuk mengelola kos.'
            : mode === 'register'
            ? 'Daftar sebagai admin Kos Ayko.'
            : 'Masukkan email untuk reset password.'}
        </p>

        <form
          className="form"
          onSubmit={
            mode === 'login'
              ? handleLogin
              : mode === 'register'
              ? handleRegister
              : handleForgotPassword
          }
        >
          {mode === 'register' && (
            <>
              <label>Nama Pemilik</label>
              <input
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                placeholder="Masukkan nama"
              />

              <label>Nomor HP</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="08xxxxxxxxxx"
              />
            </>
          )}

          <label>Email</label>
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="admin@email.com"
            required
          />

          {mode !== 'forgot' && (
            <>
              <label>Password</label>
              <input
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Minimal 6 karakter"
                required
              />
            </>
          )}

          <button disabled={loading}>
            {loading
              ? 'Memproses...'
              : mode === 'login'
              ? 'Masuk'
              : mode === 'register'
              ? 'Daftar'
              : 'Kirim Link Reset Password'}
          </button>

          {message && <p className="message">{message}</p>}
        </form>

        <div className="auth-links">
          {mode === 'login' && (
            <button
              className="link-btn"
              onClick={() => {
                setMessage('')
                setMode('forgot')
              }}
            >
              Lupa password?
            </button>
          )}

          <button
            className="link-btn"
            onClick={() => {
              setMessage('')
              setMode(mode === 'login' ? 'register' : 'login')
            }}
          >
            {mode === 'login'
              ? 'Belum punya akun? Daftar'
              : 'Sudah punya akun? Masuk'}
          </button>
        </div>
      </div>
    </div>
  </div>
)
}

export default App