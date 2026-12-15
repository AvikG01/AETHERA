import { Select, Label, Button, Container, Row, Column } from '@hospitalrun/components'
import React, { useEffect, useState } from 'react'
import { useHistory } from 'react-router-dom'

import { useButtonToolbarSetter } from '../../page-header/button-toolbar/ButtonBarProvider'
import { useUpdateTitle } from '../../page-header/title/TitleContext'
import { SelectOption } from '../../shared/components/input/SelectOption'
import useTranslator from '../../shared/hooks/useTranslator'
import IncidentFilter from '../IncidentFilter'
import ViewIncidentsTable from './ViewIncidentsTable'

const ViewIncidents = () => {
  const { t } = useTranslator()
  const history = useHistory()
  const setButtonToolBar = useButtonToolbarSetter()
  const updateTitle = useUpdateTitle()
  useEffect(() => {
    updateTitle(t('incidents.reports.label'))
  })
  const [searchFilter, setSearchFilter] = useState(IncidentFilter.reported)

  useEffect(() => {
    setButtonToolBar([
      <Button
        key="newIncidentButton"
        outlined
        color="success"
        icon="add"
        onClick={() => history.push('/incidents/new')}
      >
        {t('incidents.reports.new')}
      </Button>,
    ])

    return () => {
      setButtonToolBar([])
    }
  }, [setButtonToolBar, t, history])

  const filterOptions: SelectOption[] = Object.values(IncidentFilter).map((filter) => ({
    label: t(`incidents.status.${filter}`),
    value: `${filter}`,
  }))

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
              <span className="aethera-unesco-badge">CLINICAL GOVERNANCE</span>
              <span style={{ fontSize: '0.72rem', color: '#ff1744', fontFamily: 'var(--aethera-font-mono)' }}>
                ● SAFETY OCCURRENCE REGISTER
              </span>
            </div>
            <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#ffffff', fontWeight: 700 }}>
              Hospital Incident Reports & Safety Auditing
            </h3>
            <p style={{ margin: '0.25rem 0 0', color: '#94a3b8', fontSize: '0.85rem' }}>
              Document, investigate, and review departmental occurrences to ensure clinical safety compliance.
            </p>
          </div>
        </div>

        <Container>
          <Row>
            <Column md={3} lg={2}>
              <Label text={t('incidents.filterTitle')} title="type" />
              <Select
                id="type"
                options={filterOptions}
                defaultSelected={filterOptions.filter(({ value }) => value === searchFilter)}
                onChange={(values) => setSearchFilter(values[0] as IncidentFilter)}
                disabled={false}
              />
            </Column>
          </Row>
          <Row>
            <ViewIncidentsTable searchRequest={{ status: searchFilter }} />
          </Row>
        </Container>
      </div>
    </div>
  )
}

export default ViewIncidents
