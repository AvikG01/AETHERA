import { Row, Column } from '@hospitalrun/components'
import React, { useEffect } from 'react'

import { useUpdateTitle } from '../page-header/title/TitleContext'
import LanguageSelector from '../shared/components/input/LanguageSelector'
import useTranslator from '../shared/hooks/useTranslator'

const Settings: React.FC = () => {
  const { t } = useTranslator()
  const updateTitle = useUpdateTitle()

  useEffect(() => {
    updateTitle(t('settings.label') || 'System Settings')
  }, [updateTitle, t])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '900px' }}>
      <div className="aethera-card" style={{ padding: '1.75rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '0.35rem',
          }}
        >
          <span className="aethera-unesco-badge">AETHERA NODE CONFIG</span>
          <span style={{ fontSize: '0.72rem', color: '#00e676', fontFamily: 'var(--aethera-font-mono)' }}>
            ● RUNTIME ONLINE
          </span>
        </div>
        <h3 style={{ margin: 0, fontSize: '1.35rem', color: '#ffffff', fontWeight: 700 }}>
          Language & Field Node Preferences
        </h3>
        <p style={{ margin: '0.25rem 0 1.5rem', color: '#94a3b8', fontSize: '0.88rem' }}>
          Configure operational language for clinical terminology, diagnosis dictionaries, and local interface prompts.
        </p>

        <Row>
          <Column xs={12} sm={8}>
            <LanguageSelector />
          </Column>
        </Row>
      </div>

      <div className="aethera-card" style={{ padding: '1.5rem' }}>
        <h4 style={{ margin: '0 0 1rem', fontSize: '1.05rem', color: '#ffffff', fontWeight: 600 }}>
          🌐 UNESCO Tele-Health Node Diagnostics
        </h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
          <div style={{ padding: '0.75rem 1rem', borderRadius: '8px', background: 'rgba(6, 11, 24, 0.5)' }}>
            <div style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase' }}>Database Target</div>
            <div style={{ fontSize: '0.9rem', color: '#00e5ff', fontFamily: 'var(--aethera-font-mono)', marginTop: '0.2rem' }}>
              http://localhost:5984
            </div>
          </div>
          <div style={{ padding: '0.75rem 1rem', borderRadius: '8px', background: 'rgba(6, 11, 24, 0.5)' }}>
            <div style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase' }}>Active Replica</div>
            <div style={{ fontSize: '0.9rem', color: '#00e676', fontFamily: 'var(--aethera-font-mono)', marginTop: '0.2rem' }}>
              hospitalrun (partitioned=false)
            </div>
          </div>
          <div style={{ padding: '0.75rem 1rem', borderRadius: '8px', background: 'rgba(6, 11, 24, 0.5)' }}>
            <div style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase' }}>Auth Module</div>
            <div style={{ fontSize: '0.9rem', color: '#f1f5f9', fontFamily: 'var(--aethera-font-mono)', marginTop: '0.2rem' }}>
              PBKDF2 Session Engine
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings
