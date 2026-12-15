import React, { useCallback, useState } from 'react'

import PatientSearchRequest from '../models/PatientSearchRequest'
import PatientSearchInput from './PatientSearchInput'
import ViewPatientsTable from './ViewPatientsTable'

const SearchPatients: React.FC = () => {
  const [searchRequest, setSearchRequest] = useState<PatientSearchRequest>({ queryString: '' })

  const onSearchRequestChange = useCallback((newSearchRequest: PatientSearchRequest) => {
    setSearchRequest(newSearchRequest)
  }, [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Telemetry Filter & Search Card */}
      <div className="aethera-card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <span className="aethera-unesco-badge">ACTIVE DIRECTORY</span>
              <span style={{ fontSize: '0.72rem', color: '#00e676', fontFamily: 'var(--aethera-font-mono)' }}>
                ● POUCHDB INDEXED
              </span>
            </div>
            <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#ffffff', fontWeight: 700 }}>
              Patient Beneficiary Index
            </h3>
            <p style={{ margin: '0.25rem 0 0', color: '#94a3b8', fontSize: '0.85rem' }}>
              Search across clinical beneficiaries by Name or Medical Record Number (MRN).
            </p>
          </div>
        </div>

        <div style={{ maxWidth: '650px' }}>
          <PatientSearchInput onChange={onSearchRequestChange} />
        </div>
      </div>

      {/* Patient Results Table Card */}
      <div className="aethera-card" style={{ padding: '1.25rem' }}>
        <ViewPatientsTable searchRequest={searchRequest} />
      </div>
    </div>
  )
}

export default SearchPatients
