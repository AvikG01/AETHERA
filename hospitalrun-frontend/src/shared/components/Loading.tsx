import { Spinner } from '@hospitalrun/components'
import React from 'react'

interface LoadingProps {
  message?: string
}

const Loading: React.FC<LoadingProps> = ({ message = 'Loading records from IndexedDB buffer...' }) => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
      gap: '0.85rem',
      width: '100%',
    }}
  >
    <Spinner color="#00e5ff" loading size={15} type="BeatLoader" />
    <span
      style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: '0.78rem',
        color: '#94a3b8',
        letterSpacing: '0.04em',
        textTransform: 'uppercase',
      }}
    >
      {message}
    </span>
  </div>
)

export default Loading
