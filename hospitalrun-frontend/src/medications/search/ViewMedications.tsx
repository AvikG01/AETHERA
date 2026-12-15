import { Button, Container, Row } from '@hospitalrun/components'
import React, { useEffect, useCallback, useState } from 'react'
import { useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'

import { useButtonToolbarSetter } from '../../page-header/button-toolbar/ButtonBarProvider'
import { useUpdateTitle } from '../../page-header/title/TitleContext'
import useTranslator from '../../shared/hooks/useTranslator'
import Permissions from '../../shared/model/Permissions'
import { RootState } from '../../shared/store'
import MedicationSearchRequest from '../models/MedicationSearchRequest'
import MedicationRequestSearch from './MedicationRequestSearch'
import MedicationRequestTable from './MedicationRequestTable'

const ViewMedications = () => {
  const { t } = useTranslator()
  const history = useHistory()
  const setButtons = useButtonToolbarSetter()
  const updateTitle = useUpdateTitle()
  useEffect(() => {
    updateTitle(t('medications.label'))
  })
  const { permissions } = useSelector((state: RootState) => state.user)

  const getButtons = useCallback(() => {
    const buttons: React.ReactNode[] = []

    if (permissions.includes(Permissions.RequestMedication)) {
      buttons.push(
        <Button
          icon="add"
          onClick={() => history.push('/medications/new')}
          outlined
          color="success"
          key="medication.requests.new"
        >
          {t('medications.requests.new')}
        </Button>,
      )
    }

    return buttons
  }, [permissions, history, t])

  useEffect(() => {
    setButtons(getButtons())
    return () => {
      setButtons([])
    }
  }, [getButtons, setButtons])

  const [searchRequest, setSearchRequest] = useState<MedicationSearchRequest>({
    text: '',
    status: 'all',
  })

  const onSearchRequestChange = (newSearchRequest: MedicationSearchRequest) => {
    setSearchRequest(newSearchRequest)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="aethera-card" style={{ padding: '1.5rem' }}>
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
              <span className="aethera-unesco-badge">PHARMACY DISPENSARY</span>
              <span style={{ fontSize: '0.72rem', color: '#00e676', fontFamily: 'var(--aethera-font-mono)' }}>
                ● MEDICATION REPOSITORY ACTIVE
              </span>
            </div>
            <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#ffffff', fontWeight: 700 }}>
              Prescription Orders & Pharmacy Worklist
            </h3>
            <p style={{ margin: '0.25rem 0 0', color: '#94a3b8', fontSize: '0.85rem' }}>
              Track authorized drug regimens, dispensing status, and clinical prescription requests.
            </p>
          </div>
        </div>

        <Container>
          <MedicationRequestSearch searchRequest={searchRequest} onChange={onSearchRequestChange} />
          <Row>
            <MedicationRequestTable searchRequest={searchRequest} />
          </Row>
        </Container>
      </div>
    </div>
  )
}

export default ViewMedications
