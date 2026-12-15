import { LineGraph, Spinner } from '@hospitalrun/components'
import React, { useEffect, useState } from 'react'

import { useUpdateTitle } from '../../page-header/title/TitleContext'
import useTranslator from '../../shared/hooks/useTranslator'
import useIncidents from '../hooks/useIncidents'
import IncidentFilter from '../IncidentFilter'
import IncidentSearchRequest from '../model/IncidentSearchRequest'

const VisualizeIncidents = () => {
  const { t } = useTranslator()
  const updateTitle = useUpdateTitle()
  useEffect(() => {
    updateTitle(t('incidents.visualize.view'))
  })
  const searchFilter = IncidentFilter.reported
  const searchRequest: IncidentSearchRequest = { status: searchFilter }
  const { data, isLoading } = useIncidents(searchRequest)
  const [incident, setIncident] = useState(0)
  const [showGraph, setShowGraph] = useState(false)
  const [monthlyIncidents, setMonthlyIncidents] = useState(Array(12).fill(0))

  const getIncidentMonth = (reportedOn: string) =>
    // reportedOn: "2020-08-12T19:53:30.153Z"
    Number(reportedOn.slice(5, 7)) - 1

  useEffect(() => {
    if (data === undefined || isLoading) {
      // incidents data not loaded yet, do nothing
    } else {
      const totalIncidents: number = data.length
      if (totalIncidents > incident) {
        const incidentMonth = getIncidentMonth(data[incident].reportedOn)
        setMonthlyIncidents((prevIncidents) =>
          prevIncidents.map((value, index) => (index === incidentMonth ? value + 1 : value)),
        )
        setIncident(incident + 1)
      } else if (totalIncidents === incident) {
        // incidents data finished processing
        setShowGraph(true)
      }
    }
  }, [data, monthlyIncidents, isLoading, incident])

  return !showGraph ? (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
      <Spinner type="DotLoader" loading />
    </div>
  ) : (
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
            <span className="aethera-unesco-badge">EPIDEMIOLOGICAL SURVEILLANCE</span>
            <span style={{ fontSize: '0.72rem', color: '#00e676', fontFamily: 'var(--aethera-font-mono)' }}>
              ● LIVE TREND VECTOR
            </span>
          </div>
          <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#ffffff', fontWeight: 700 }}>
            Annual Adverse Incident Chronology
          </h3>
          <p style={{ margin: '0.25rem 0 0', color: '#94a3b8', fontSize: '0.85rem' }}>
            Aggregated monthly incident telemetry across all field healthcare zones.
          </p>
        </div>
      </div>
      <div style={{ background: '#070d1c', borderRadius: '10px', padding: '1rem', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
        <LineGraph
          datasets={[
            {
              backgroundColor: 'rgba(0, 229, 255, 0.15)',
              borderColor: '#00e5ff',
              data: [
                {
                  x: 'January',
                  y: monthlyIncidents[0],
                },
                {
                  x: 'February',
                  y: monthlyIncidents[1],
                },
                {
                  x: 'March',
                  y: monthlyIncidents[2],
                },
                {
                  x: 'April',
                  y: monthlyIncidents[3],
                },
                {
                  x: 'May',
                  y: monthlyIncidents[4],
                },
                {
                  x: 'June',
                  y: monthlyIncidents[5],
                },
                {
                  x: 'July',
                  y: monthlyIncidents[6],
                },
                {
                  x: 'August',
                  y: monthlyIncidents[7],
                },
                {
                  x: 'September',
                  y: monthlyIncidents[8],
                },
                {
                  x: 'October',
                  y: monthlyIncidents[9],
                },
                {
                  x: 'November',
                  y: monthlyIncidents[10],
                },
                {
                  x: 'December',
                  y: monthlyIncidents[11],
                },
              ],
              label: 'Incidents Telemetry',
            },
          ]}
          title="Reported Incidents Over Time"
          xAxes={[
            {
              label: 'Months',
              type: 'category',
            },
          ]}
          yAxes={[
            {
              label: 'Occurrences',
              type: 'linear',
            },
          ]}
        />
      </div>
    </div>
  )
}

export default VisualizeIncidents
