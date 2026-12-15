import { queryCache } from 'react-query'

import {
  invalidateEntityQueries,
  initializeLiveReplication,
} from '../../../shared/config/liveReplication'

describe('liveReplication & continuous React Query synchronization', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.spyOn(queryCache, 'invalidateQueries').mockImplementation(() => Promise.resolve())
  })

  it('invalidates patient and dashboard queries on patient document change', () => {
    invalidateEntityQueries('patient_2_00000000-0000-0000-0000-000000000001')

    expect(queryCache.invalidateQueries).toHaveBeenCalledWith('patients')
    expect(queryCache.invalidateQueries).toHaveBeenCalledWith('patient')
    expect(queryCache.invalidateQueries).toHaveBeenCalledWith('dashboardMetrics')
  })

  it('invalidates appointment and dashboard queries on appointment document change', () => {
    invalidateEntityQueries('appointment_2_11111111-1111-1111-1111-111111111111')

    expect(queryCache.invalidateQueries).toHaveBeenCalledWith('appointments')
    expect(queryCache.invalidateQueries).toHaveBeenCalledWith('appointment')
    expect(queryCache.invalidateQueries).toHaveBeenCalledWith('dashboardMetrics')
  })

  it('invalidates lab and dashboard queries on lab document change', () => {
    invalidateEntityQueries('lab_2_22222222-2222-2222-2222-222222222222')

    expect(queryCache.invalidateQueries).toHaveBeenCalledWith('labs')
    expect(queryCache.invalidateQueries).toHaveBeenCalledWith('lab')
    expect(queryCache.invalidateQueries).toHaveBeenCalledWith('dashboardMetrics')
  })

  it('invalidates medication and dashboard queries on medication document change', () => {
    invalidateEntityQueries('medication_2_33333333-3333-3333-3333-333333333333')

    expect(queryCache.invalidateQueries).toHaveBeenCalledWith('medications')
    expect(queryCache.invalidateQueries).toHaveBeenCalledWith('medication')
    expect(queryCache.invalidateQueries).toHaveBeenCalledWith('dashboardMetrics')
  })

  it('invalidates incident and dashboard queries on incident document change', () => {
    invalidateEntityQueries('incident_2_44444444-4444-4444-4444-444444444444')

    expect(queryCache.invalidateQueries).toHaveBeenCalledWith('incidents')
    expect(queryCache.invalidateQueries).toHaveBeenCalledWith('incident')
    expect(queryCache.invalidateQueries).toHaveBeenCalledWith('dashboardMetrics')
  })

  it('invalidates imaging and dashboard queries on imaging document change', () => {
    invalidateEntityQueries('imaging_2_55555555-5555-5555-5555-555555555555')

    expect(queryCache.invalidateQueries).toHaveBeenCalledWith('imagings')
    expect(queryCache.invalidateQueries).toHaveBeenCalledWith('imaging')
    expect(queryCache.invalidateQueries).toHaveBeenCalledWith('dashboardMetrics')
  })

  it('safely handles empty or undefined document IDs', () => {
    invalidateEntityQueries(undefined)
    expect(queryCache.invalidateQueries).not.toHaveBeenCalled()
  })

  it('registers live replication listeners on localDb and syncHandler', () => {
    const mockOnChanges = jest.fn().mockReturnThis()
    const mockLocalDb = {
      changes: jest.fn().mockReturnValue({
        on: mockOnChanges,
      }),
    }

    const mockOnSync = jest.fn().mockReturnThis()
    const mockSyncHandler = {
      on: mockOnSync,
    }

    // Temporarily bypass NODE_ENV test guard to verify registration logic
    const originalEnv = process.env.NODE_ENV
    ;(process.env as any).NODE_ENV = 'development'

    try {
      initializeLiveReplication(mockLocalDb, mockSyncHandler)
      expect(mockLocalDb.changes).toHaveBeenCalledWith({
        live: true,
        since: 'now',
        include_docs: false,
      })
      expect(mockOnChanges).toHaveBeenCalledWith('change', expect.any(Function))
      expect(mockOnSync).toHaveBeenCalledWith('change', expect.any(Function))
    } finally {
      ;(process.env as any).NODE_ENV = originalEnv
    }
  })
})
