import { Calendar, Button } from '@hospitalrun/components'
import React, { useEffect, useState } from 'react'
import { useHistory } from 'react-router-dom'

import useAddBreadcrumbs from '../../page-header/breadcrumbs/useAddBreadcrumbs'
import { useButtonToolbarSetter } from '../../page-header/button-toolbar/ButtonBarProvider'
import { useUpdateTitle } from '../../page-header/title/TitleContext'
import Loading from '../../shared/components/Loading'
import PatientRepository from '../../shared/db/PatientRepository'
import useTranslator from '../../shared/hooks/useTranslator'
import Appointment from '../../shared/model/Appointment'
import useAppointments from '../hooks/useAppointments'

interface Event {
  id: string
  start: Date
  end: Date
  title: string
  allDay: boolean
}

const breadcrumbs = [{ i18nKey: 'scheduling.appointments.label', location: '/appointments' }]

const ViewAppointments = () => {
  const { t } = useTranslator()
  const history = useHistory()
  const updateTitle = useUpdateTitle()
  useEffect(() => {
    updateTitle(t('scheduling.appointments.label'))
  })
  const { data: appointments, isLoading } = useAppointments()
  const [events, setEvents] = useState<Event[]>([])
  const setButtonToolBar = useButtonToolbarSetter()
  useAddBreadcrumbs(breadcrumbs, true)

  useEffect(() => {
    setButtonToolBar([
      <Button
        key="newAppointmentButton"
        outlined
        color="success"
        icon="appointment-add"
        onClick={() => history.push('/appointments/new')}
      >
        {t('scheduling.appointments.new')}
      </Button>,
    ])

    return () => {
      setButtonToolBar([])
    }
  }, [setButtonToolBar, history, t])

  useEffect(() => {
    if (appointments && !isLoading) {
      appointments.map(async (appointment: Appointment) => {
        const patient = await PatientRepository.find(appointment.patient)
        setEvents((eventsArray) => [
          ...eventsArray,
          {
            id: appointment.id,
            start: new Date(appointment.startDateTime),
            end: new Date(appointment.endDateTime),
            title: patient && patient.fullName ? patient.fullName : '',
            allDay: false,
          },
        ])
      })
    }
    return () => {
      setEvents([])
    }
  }, [appointments, isLoading])

  if (isLoading || appointments === undefined) {
    return <Loading />
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="aethera-card" style={{ padding: '1.25rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1.25rem',
            paddingBottom: '0.75rem',
            borderBottom: '1px solid rgba(79, 70, 229, 0.2)',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <span className="aethera-unesco-badge">MASTER SCHEDULE</span>
              <span style={{ fontSize: '0.72rem', color: '#00e676', fontFamily: 'var(--aethera-font-mono)' }}>
                ● {events.length} ACTIVE BOOKINGS
              </span>
            </div>
            <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#ffffff', fontWeight: 700 }}>
              Clinical Consultations & Triage Calendar
            </h3>
          </div>
        </div>

        <Calendar
          events={events}
          onEventClick={(event) => {
            history.push(`/appointments/${event.id}`)
          }}
        />
      </div>
    </div>
  )
}

export default ViewAppointments
