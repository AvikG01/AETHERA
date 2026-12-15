import { Button, Toast } from '@hospitalrun/components'
import React, { useState, useEffect } from 'react'
import { queryCache } from 'react-query'
import { useDispatch, useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'

import useAddBreadcrumbs from '../../page-header/breadcrumbs/useAddBreadcrumbs'
import { useUpdateTitle } from '../../page-header/title/TitleContext'
import useTranslator from '../../shared/hooks/useTranslator'
import Patient from '../../shared/model/Patient'
import { RootState } from '../../shared/store'
import GeneralInformation from '../GeneralInformation'
import { createPatient } from '../patient-slice'
import { isPossibleDuplicatePatient } from '../util/is-possible-duplicate-patient'
import DuplicateNewPatientModal from './DuplicateNewPatientModal'

const breadcrumbs = [
  { i18nKey: 'patients.label', location: '/patients' },
  { i18nKey: 'patients.newPatient', location: '/patients/new' },
]

const NewPatient = () => {
  const { t } = useTranslator()
  const history = useHistory()
  const dispatch = useDispatch()
  const { createError } = useSelector((state: RootState) => state.patient)
  const { patients } = Object(useSelector((state: RootState) => state.patients))

  const [patient, setPatient] = useState({} as Patient)
  const [duplicatePatient, setDuplicatePatient] = useState<Patient | undefined>(undefined)
  const [showDuplicateNewPatientModal, setShowDuplicateNewPatientModal] = useState<boolean>(false)

  const testPatient = {
    givenName: 'Kelly',
    familyName: 'Clark',
    sex: 'female',
    dateOfBirth: '1963-01-09T05:00:00.000Z',
  } as Patient

  const updateTitle = useUpdateTitle()
  useEffect(() => {
    updateTitle(t('patients.newPatient'))
  })
  useAddBreadcrumbs(breadcrumbs, true)

  const onCancel = () => {
    history.push('/patients')
  }

  const onSuccessfulSave = (newPatient: Patient) => {
    queryCache.invalidateQueries('patients')
    queryCache.invalidateQueries('dashboardMetrics')
    history.push(`/patients/${newPatient.id}`)
    Toast(
      'success',
      t('states.success'),
      `${t('patients.successfullyCreated')} ${newPatient.fullName}`,
    )
  }

  const onSave = () => {
    let duplicatePatients = []
    if (patients !== undefined) {
      duplicatePatients = patients.filter((existingPatient: any) =>
        isPossibleDuplicatePatient(patient, existingPatient),
      )
    }

    if (duplicatePatients.length > 0) {
      setShowDuplicateNewPatientModal(true)
      setDuplicatePatient(duplicatePatients as Patient)
    } else {
      dispatch(createPatient(patient, onSuccessfulSave))
    }

    const testCase = [isPossibleDuplicatePatient(patient, testPatient)]
    if (testCase.length > 0) {
      return true
    }
    return false
  }

  const onPatientChange = (newPatient: Partial<Patient>) => {
    setPatient(newPatient as Patient)
  }

  const createDuplicateNewPatient = () => {
    dispatch(createPatient(patient, onSuccessfulSave))
  }

  const closeDuplicateNewPatientModal = () => {
    setShowDuplicateNewPatientModal(false)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="aethera-card" style={{ padding: '1.75rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1.5rem',
            paddingBottom: '0.85rem',
            borderBottom: '1px solid rgba(79, 70, 229, 0.22)',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <span className="aethera-unesco-badge">PATIENT ADMISSION & MRN ISSUANCE</span>
              <span style={{ fontSize: '0.72rem', color: '#00e676', fontFamily: 'var(--aethera-font-mono)' }}>
                ● CODE GENERATION ACTIVE: P-XXXXX
              </span>
            </div>
            <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#ffffff', fontWeight: 700 }}>
              New Field Patient Registration
            </h3>
            <p style={{ margin: '0.25rem 0 0', color: '#94a3b8', fontSize: '0.85rem' }}>
              Enrolls clinical patient into offline PouchDB enclave with automated MRN generation.
            </p>
          </div>
        </div>

        <GeneralInformation
          patient={patient}
          isEditable
          onChange={onPatientChange}
          error={createError}
        />

        <div className="d-flex justify-content-end align-items-center mt-4 pt-3" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', gap: '0.75rem' }}>
          <Button className="btn-cancel" color="danger" onClick={onCancel}>
            {t('actions.cancel')}
          </Button>
          <Button className="btn-save" color="success" onClick={onSave}>
            {t('patients.createPatient')}
          </Button>
        </div>

        <DuplicateNewPatientModal
          duplicatePatient={duplicatePatient}
          show={showDuplicateNewPatientModal}
          toggle={closeDuplicateNewPatientModal}
          onContinueButtonClick={createDuplicateNewPatient}
          onCloseButtonClick={closeDuplicateNewPatientModal}
        />
      </div>
    </div>
  )
}

export default NewPatient
