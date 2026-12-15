import { Button, Container, Row } from '@hospitalrun/components'
import React, { useState, useEffect, useCallback } from 'react'
import { useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'

import { useButtonToolbarSetter } from '../../page-header/button-toolbar/ButtonBarProvider'
import { useUpdateTitle } from '../../page-header/title/TitleContext'
import useTranslator from '../../shared/hooks/useTranslator'
import Permissions from '../../shared/model/Permissions'
import { RootState } from '../../shared/store'
import ImagingSearchRequest from '../model/ImagingSearchRequest'
import ImagingRequestTable from './ImagingRequestTable'

const ViewImagings = () => {
  const { t } = useTranslator()
  const { permissions } = useSelector((state: RootState) => state.user)
  const history = useHistory()
  const setButtons = useButtonToolbarSetter()
  const updateTitle = useUpdateTitle()
  useEffect(() => {
    updateTitle(t('imagings.label'))
  })
  const [searchRequest, setSearchRequest] = useState<ImagingSearchRequest>({
    status: 'all',
    text: '',
  })

  const getButtons = useCallback(() => {
    const buttons: React.ReactNode[] = []

    if (permissions.includes(Permissions.RequestImaging)) {
      buttons.push(
        <Button
          icon="add"
          onClick={() => history.push('/imaging/new')}
          outlined
          color="success"
          key="imaging.requests.new"
        >
          {t('imagings.requests.new')}
        </Button>,
      )
    }

    return buttons
  }, [permissions, history, t])

  useEffect(() => {
    setSearchRequest((previousRequest) => ({ ...previousRequest, status: 'all' }))
  }, [])

  useEffect(() => {
    setButtons(getButtons())
    return () => {
      setButtons([])
    }
  }, [getButtons, setButtons])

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
              <span className="aethera-unesco-badge">RADIOLOGY & SCANS</span>
              <span style={{ fontSize: '0.72rem', color: '#00e676', fontFamily: 'var(--aethera-font-mono)' }}>
                ● IMAGING REPOSITORY ACTIVE
              </span>
            </div>
            <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#ffffff', fontWeight: 700 }}>
              Diagnostic Imaging & Radiology Worklist
            </h3>
            <p style={{ margin: '0.25rem 0 0', color: '#94a3b8', fontSize: '0.85rem' }}>
              Review ultrasound, X-ray, CT scan orders, and radiological findings.
            </p>
          </div>
        </div>

        <Container>
          <Row>
            <ImagingRequestTable searchRequest={searchRequest} />
          </Row>
        </Container>
      </div>
    </div>
  )
}

export default ViewImagings
