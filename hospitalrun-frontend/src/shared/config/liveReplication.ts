import { queryCache } from 'react-query'

/**
 * Parses relational-pouch and PouchDB document IDs and invalidates matching React Query caches.
 * Relational-pouch format: {entity}_{schemaVersion}_{uuid} (e.g. 'patient_2_00000000-0000-...')
 */
export function invalidateEntityQueries(docId?: string) {
  if (!docId) return

  const lowerId = docId.toLowerCase()

  if (lowerId.startsWith('patient')) {
    queryCache.invalidateQueries('patients')
    queryCache.invalidateQueries('patient')
  } else if (lowerId.startsWith('appointment')) {
    queryCache.invalidateQueries('appointments')
    queryCache.invalidateQueries('appointment')
  } else if (lowerId.startsWith('lab')) {
    queryCache.invalidateQueries('labs')
    queryCache.invalidateQueries('lab')
  } else if (lowerId.startsWith('medication')) {
    queryCache.invalidateQueries('medications')
    queryCache.invalidateQueries('medication')
  } else if (lowerId.startsWith('incident')) {
    queryCache.invalidateQueries('incidents')
    queryCache.invalidateQueries('incident')
  } else if (lowerId.startsWith('imaging')) {
    queryCache.invalidateQueries('imagings')
    queryCache.invalidateQueries('imaging')
  }

  // Invalidate real-time dashboard metrics and recent queues
  queryCache.invalidateQueries('dashboardMetrics')
}

/**
 * Binds the continuous live replication pipeline to React Query caches and window telemetry events.
 */
export function initializeLiveReplication(localDb: any, syncHandler?: any) {
  if (process.env.NODE_ENV === 'test' || !localDb) {
    return
  }

  try {
    // 1. Continuous local change listener for instant local-first UI updates
    localDb
      .changes({
        live: true,
        since: 'now',
        include_docs: false,
      })
      .on('change', (change: any) => {
        invalidateEntityQueries(change.id)
      })
      .on('error', (err: any) => {
        console.warn('PouchDB live changes feed warning:', err)
      })

    // 2. Two-way replication event listener for remote CouchDB sync updates
    if (syncHandler) {
      syncHandler
        .on('change', (info: any) => {
          if (info && info.change && info.change.docs) {
            info.change.docs.forEach((doc: any) => {
              invalidateEntityQueries(doc._id || doc.id)
            })
          }
        })
        .on('active', () => {
          window.dispatchEvent(new CustomEvent('aethera:sync:active'))
        })
        .on('paused', () => {
          window.dispatchEvent(new CustomEvent('aethera:sync:paused'))
        })
        .on('error', (err: any) => {
          console.warn('Continuous live replication sync warning:', err)
          window.dispatchEvent(new CustomEvent('aethera:sync:error', { detail: err }))
        })
    }
  } catch (err) {
    console.warn('Live replication initialization notice:', err)
  }
}
