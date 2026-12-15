import React, { useState, useEffect } from 'react'

import useTranslator from '../../hooks/useTranslator'
import { useNetworkStatus } from './useNetworkStatus'

export const NetworkStatusMessage: React.FC = () => {
  const { t } = useTranslator()
  const { isOnline, wasOffline } = useNetworkStatus()
  const [shouldRender, setShouldRender] = useState(false)
  const [isDismissing, setIsDismissing] = useState(false)

  useEffect(() => {
    if (!isOnline) {
      setShouldRender(true)
      setIsDismissing(false)
    } else if (isOnline && wasOffline) {
      setShouldRender(true)
      setIsDismissing(false)
      const timer = setTimeout(() => {
        setIsDismissing(true)
        setTimeout(() => setShouldRender(false), 800)
      }, 4500)
      return () => clearTimeout(timer)
    }
  }, [isOnline, wasOffline])

  if (!shouldRender) {
    return null
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: '74px',
        right: '24px',
        zIndex: 2000,
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0.65rem 1.25rem',
        borderRadius: '10px',
        background: isOnline ? 'rgba(12, 28, 22, 0.92)' : 'rgba(38, 20, 10, 0.92)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: `1px solid ${
          isOnline ? 'rgba(0, 230, 118, 0.4)' : 'rgba(255, 179, 0, 0.4)'
        }`,
        boxShadow: `0 8px 30px rgba(0, 0, 0, 0.6), 0 0 20px ${
          isOnline ? 'rgba(0, 230, 118, 0.25)' : 'rgba(255, 179, 0, 0.25)'
        }`,
        color: '#ffffff',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: '0.78rem',
        fontWeight: 600,
        letterSpacing: '0.04em',
        transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        opacity: isDismissing ? 0 : 1,
        transform: isDismissing ? 'translateY(-12px)' : 'translateY(0)',
      }}
    >
      <div
        style={{
          width: '10px',
          height: '10px',
          borderRadius: '50%',
          backgroundColor: isOnline ? '#00e676' : '#ffb300',
          boxShadow: `0 0 12px ${isOnline ? '#00e676' : '#ffb300'}`,
          animation: 'pulse 1.8s infinite',
        }}
      />
      <div>
        <span style={{ color: isOnline ? '#00e676' : '#ffb300', textTransform: 'uppercase' }}>
          {isOnline ? 'UNESCO MESH: RESTORED' : 'FIELD RESILIENCE: OFFLINE'}
        </span>{' '}
        <span style={{ color: '#94a3b8' }}>
          — {isOnline ? t('networkStatus.online') : t('networkStatus.offline')}
        </span>
      </div>
    </div>
  )
}
