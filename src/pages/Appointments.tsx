import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, CalendarDays, MapPinned, Video } from 'lucide-react'
import { useStore } from '../lib/store'
import { Button, Card, Empty, Field, inputCls, Modal, PageHeader, StatusChip, Timeline } from '../components/ui'
import type { Appointment } from '../lib/types'

export const apptSteps = ['Requested', 'Confirmed', 'Completed']
export function apptProgress(s: Appointment['status']) {
  if (s === 'Requested') return { current: 0, failed: false }
  if (s === 'Confirmed' || s === 'Rescheduled') return { current: 1, failed: false }
  if (s === 'Disrupted') return { current: 1, failed: true }
  if (s === 'Completed') return { current: 3, failed: false }
  return { current: 1, failed: true }
}

export function AppointmentCard({ a, onCancel }: { a: Appointment; onCancel?: () => void }) {
  const pr = apptProgress(a.status)
  const steps = a.status === 'Cancelled' || a.status === 'No-show' ? ['Requested', a.status] : a.status === 'Disrupted' ? ['Requested', 'Doctor unavailable'] : apptSteps
  const cur = ['Cancelled', 'No-show', 'Disrupted'].includes(a.status) ? 1 : pr.current
  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-bold text-navy">{a.providerName}</h3>
          <p className="mt-1 flex items-center gap-2 text-sm text-slate-600"><CalendarDays size={16} />{a.date} at {a.slot}
            <span className="inline-flex items-center gap-1">{a.mode === 'online' ? <Video size={16} /> : <MapPinned size={16} />}{a.mode === 'online' ? 'Online' : 'In person'}</span></p>
          <p className="mt-1 text-sm text-slate-500">Reason: {a.reason}</p>
        </div>
        <StatusChip status={a.status} />
      </div>
      <div className="mt-4"><Timeline steps={steps} current={cur} failed={a.status === 'Cancelled' || a.status === 'No-show' || a.status === 'Disrupted'} /></div>
      {a.status === 'Rescheduled' && <p className="mt-2 text-sm text-slate-600">The doctor rescheduled this appointment to the date and time above.</p>}
      {a.status === 'Disrupted' && <p className="mt-3 flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"><AlertTriangle size={18} className="mt-0.5 shrink-0" />Your doctor became unavailable. This booking has been released. Choose another doctor and time below; this same appointment will move to your new selection.</p>}
      {onCancel && ['Requested', 'Confirmed', 'Rescheduled'].includes(a.status) && (
        <div className="mt-4"><Button variant="danger" size="sm" onClick={onCancel}>Cancel appointment</Button></div>
      )}
    </Card>
  )
}

export default function Appointments() {
  const { appointments, me, providers, rebookAppointment, setAppointmentStatus, toast } = useStore()
  const [target, setTarget] = useState<string | null>(null)
  const [rebookId, setRebookId] = useState<string | null>(null)
  const [providerId, setProviderId] = useState('')
  const [mode, setMode] = useState<'online' | 'offline' | ''>('')
  const [date, setDate] = useState('')
  const [slot, setSlot] = useState('')
  const [rebookError, setRebookError] = useState('')
  const availableDoctors = providers.filter((p) => p.kind === 'doctor' && p.verified && !p.suspended && !p.unavailable)
  const selectedProvider = availableDoctors.find((p) => p.id === providerId)
  const mine = appointments.filter((a) => a.patientId === me?.id)
  return (
    <div>
      <PageHeader title="My appointments" subtitle="Status updates from the doctor appear here." action={<Link to="/explore"><Button icon={CalendarDays}>Book new</Button></Link>} />
      {mine.length === 0 ? (
        <Empty icon={CalendarDays} title="No appointments yet" text="Find a doctor and request a sample slot." action={<Link to="/explore"><Button>Find a doctor</Button></Link>} />
      ) : (
        <div className="space-y-4">{mine.map((a) => <div key={a.id}><AppointmentCard a={a} onCancel={() => setTarget(a.id)} />{a.status === 'Disrupted' && <div className="mt-2 flex justify-end"><Button onClick={() => { setRebookId(a.id); setProviderId(availableDoctors[0]?.id ?? ''); setMode(''); setDate(''); setSlot(''); setRebookError('') }}>Choose another doctor or time</Button></div>}</div>)}</div>
      )}
      <Modal open={!!rebookId} title="Choose a new appointment" onClose={() => setRebookId(null)}>
        <div className="space-y-3">
          <p className="text-sm text-slate-600">The disrupted booking was released. Your existing appointment record will be updated when you choose a replacement.</p>
          {availableDoctors.length === 0 ? <p role="status" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">No doctors are available right now. Please check again shortly.</p> : <>
            <Field label="Doctor" required><select className={inputCls} value={providerId} onChange={(e) => { setProviderId(e.target.value); setMode(''); setSlot('') }}>{availableDoctors.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.specialty} · {p.area}</option>)}</select></Field>
            {selectedProvider && <>
              <Field label="Consultation type" required><select className={inputCls} value={mode} onChange={(e) => setMode(e.target.value as 'online' | 'offline' | '')}><option value="">Choose</option>{selectedProvider.modes.map((m) => <option key={m} value={m}>{m === 'online' ? 'Online' : 'In person'}</option>)}</select></Field>
              <Field label="New date" required><input type="date" className={inputCls} min={new Date().toISOString().slice(0, 10)} value={date} onChange={(e) => { setDate(e.target.value); setSlot('') }} /></Field>
              <Field label="New time" required><select className={inputCls} value={slot} onChange={(e) => setSlot(e.target.value)}><option value="">Choose an open slot</option>{selectedProvider.slots.map((s) => { const taken = appointments.some((a) => a.id !== rebookId && a.providerId === selectedProvider.id && a.date === date && a.slot === s && ['Requested', 'Confirmed', 'Rescheduled'].includes(a.status)); return <option key={s} value={s} disabled={taken}>{s}{taken ? ' · booked' : ''}</option> })}</select></Field>
            </>}
          </>}
          {rebookError && <p role="alert" className="text-sm font-medium text-red-700">{rebookError}</p>}
          <div className="flex justify-end gap-2 pt-2"><Button variant="secondary" onClick={() => setRebookId(null)}>Close</Button><Button disabled={!rebookId || !selectedProvider || !mode || !date || !slot} onClick={() => { if (!rebookId || !mode) return; const error = rebookAppointment(rebookId, { providerId, mode, date, slot }); if (error) return setRebookError(error); setRebookId(null); toast('success', 'Your existing appointment was moved. The previous slot is released.') }}>Confirm new appointment</Button></div>
        </div>
      </Modal>
      <Modal open={!!target} title="Cancel this appointment?" onClose={() => setTarget(null)}>
        <p className="text-sm text-slate-600">The doctor will be notified and the slot will be released.</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setTarget(null)}>Keep it</Button>
          <Button variant="danger" onClick={() => { if (target) setAppointmentStatus(target, 'Cancelled'); setTarget(null); toast('success', 'Appointment cancelled.') }}>Cancel appointment</Button>
        </div>
      </Modal>
    </div>
  )
}
