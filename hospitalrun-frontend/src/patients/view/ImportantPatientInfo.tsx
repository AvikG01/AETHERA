import { Row, Table, Button, Typography } from '@hospitalrun/components'
import React, { CSSProperties, useState } from 'react'
import { useSelector } from 'react-redux'
import { useHistory } from 'react-router-dom'

import useTranslator from '../../shared/hooks/useTranslator'
import Allergy from '../../shared/model/Allergy'
import Diagnosis from '../../shared/model/Diagnosis'
import Patient from '../../shared/model/Patient'
import Permissions from '../../shared/model/Permissions'
import { RootState } from '../../shared/store'
import { formatDate } from '../../shared/util/formatDate'
import NewAllergyModal from '../allergies/NewAllergyModal'
import AddCarePlanModal from '../care-plans/AddCarePlanModal'
import AddDiagnosisModal from '../diagnoses/AddDiagnosisModal'
import usePatientAllergies from '../hooks/usePatientAllergies'
import AddVisitModal from '../visits/AddVisitModal'

interface Props {
  patient: Patient
}

const getPatientCode = (p: Patient): string => {
  if (p) {
    return p.code
  }

  return ''
}

const ImportantPatientInfo = (props: Props) => {
  const { patient } = props
  const { t } = useTranslator()
  const history = useHistory()
  const { permissions } = useSelector((state: RootState) => state.user)
  const [showNewAllergyModal, setShowNewAllergyModal] = useState(false)
  const [showDiagnosisModal, setShowDiagnosisModal] = useState(false)
  const [showAddCarePlanModal, setShowAddCarePlanModal] = useState(false)
  const [showAddVisitModal, setShowAddVisitModal] = useState(false)
  const { data, status } = usePatientAllergies(patient.id)

  const headerRowStyle: CSSProperties = {
    minHeight: '3.5rem',
    marginBottom: '1.25rem',
    gap: '0.75rem',
  }

  const middleRowStyle: CSSProperties = {
    minHeight: '3rem',
    marginBottom: '1.25rem',
    gap: '1rem',
  }

  const headerInfoStyle: CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
    color: '#e2e8f0',
    backgroundColor: 'rgba(12, 20, 39, 0.85)',
    border: '1px solid rgba(0, 229, 255, 0.22)',
    borderRadius: '10px',
    padding: '0.5rem 0.85rem',
    fontSize: '0.85rem',
    textAlign: 'center',
    justifyContent: 'center',
    height: '100%',
    boxShadow: '0 4px 14px rgba(0, 0, 0, 0.25)',
  }

  const headerInfoPatientNameStyle: CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    color: '#00e5ff',
    textAlign: 'left',
    justifyContent: 'center',
    height: '100%',
    padding: '0.25rem 0.5rem',
    fontWeight: 700,
  }

  const headerAddVisitButtonStyle: CSSProperties = {
    height: '2.5rem',
  }

  const middleRowSectionStyle: CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    background: 'rgba(12, 20, 39, 0.7)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    borderRadius: '12px',
    padding: '1rem',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.28)',
  }

  const tableContainerStyle: CSSProperties = {
    fontSize: '0.875rem',
    background: '#070d1c',
    borderRadius: '8px',
    overflow: 'hidden',
    border: '1px solid rgba(255, 255, 255, 0.06)',
    marginTop: '0.5rem',
    marginBottom: '0.75rem',
  }

  return (
    <div>
      <Row style={headerRowStyle}>
        <div className="col-2">
          <div style={headerInfoPatientNameStyle}>
            <h3>{patient.fullName}</h3>
          </div>
        </div>
        <div className="col-2">
          <div style={headerInfoStyle}>
            <strong>{t('patient.code')}</strong>
            <h6>{getPatientCode(patient)}</h6>
          </div>
        </div>
        <div className="col-2">
          <div style={headerInfoStyle} className="patient-sex">
            <strong>{t('patient.sex')}</strong>
            <h6>{patient.sex}</h6>
          </div>
        </div>
        <div className="col-2">
          <div style={headerInfoStyle} className="patient-dateOfBirth">
            <strong>{t('patient.dateOfBirth')}</strong>
            <h6>
              {patient.dateOfBirth
                ? formatDate(patient.dateOfBirth)
                : t('patient.unknownDateOfBirth')}
            </h6>
          </div>
        </div>

        <div className="col d-flex justify-content-end align-items-center">
          {permissions.includes(Permissions.AddVisit) && (
            <Button
              outlined
              color="success"
              icon="add"
              iconLocation="left"
              style={headerAddVisitButtonStyle}
              onClick={() => setShowAddVisitModal(true)}
            >
              {t('patient.visits.new')}
            </Button>
          )}
        </div>
      </Row>

      <Row style={middleRowStyle}>
        <div className="col allergies-section" style={middleRowSectionStyle}>
          <Typography variant="h5">{t('patient.allergies.label')}</Typography>
          <div className="border border-primary" style={tableContainerStyle}>
            <Table
              tableClassName="table table-hover table-sm m-0"
              onRowClick={() => history.push(`/patients/${patient.id}/allergies`)}
              getID={(row) => row.id}
              columns={[{ label: t('patient.allergies.allergyName'), key: 'name' }]}
              data={data && status !== 'loading' ? (data as Allergy[]) : []}
            />
          </div>
          {permissions.includes(Permissions.AddAllergy) && (
            <Button
              size="small"
              color="primary"
              icon="add"
              iconLocation="left"
              onClick={() => setShowNewAllergyModal(true)}
            >
              {t('patient.allergies.new')}
            </Button>
          )}
        </div>

        <div className="col diagnoses-section" style={middleRowSectionStyle}>
          <Typography variant="h5">{t('patient.diagnoses.label')}</Typography>
          <div className="border border-primary" style={tableContainerStyle}>
            <Table
              tableClassName="table table-hover table-sm m-0"
              onRowClick={(row) => history.push(`/patients/${patient.id}/diagnoses/${row.id}`)}
              getID={(row) => row.id}
              columns={[
                { label: t('patient.diagnoses.diagnosisName'), key: 'name' },
                {
                  label: t('patient.diagnoses.diagnosisDate'),
                  key: 'diagnosisDate',
                  formatter: (row) => formatDate(row.diagnosisDate),
                },
                { label: t('patient.diagnoses.status'), key: 'status' },
              ]}
              data={patient.diagnoses ? (patient.diagnoses as Diagnosis[]) : []}
            />
          </div>
          {permissions.includes(Permissions.AddDiagnosis) && (
            <Button
              size="small"
              color="primary"
              icon="add"
              iconLocation="left"
              onClick={() => setShowDiagnosisModal(true)}
            >
              {t('patient.diagnoses.new')}
            </Button>
          )}
        </div>

        <div className="col carePlan-section" style={middleRowSectionStyle}>
          <Typography variant="h5">{t('patient.carePlan.label')}</Typography>
          <div className="border border-primary" style={tableContainerStyle}>
            <Table
              tableClassName="table table-hover table-sm m-0"
              onRowClick={(row) => history.push(`/patients/${patient.id}/care-plans/${row.id}`)}
              getID={(row) => row.id}
              data={patient.carePlans || []}
              columns={[
                { label: t('patient.carePlan.title'), key: 'title' },
                {
                  label: t('patient.carePlan.startDate'),
                  key: 'startDate',
                  formatter: (row) => formatDate(row.startDate),
                },
                {
                  label: t('patient.carePlan.endDate'),
                  key: 'endDate',
                  formatter: (row) => formatDate(row.endDate),
                },
                { label: t('patient.carePlan.status'), key: 'status' },
              ]}
            />
          </div>
          {permissions.includes(Permissions.AddCarePlan) && (
            <Button
              size="small"
              color="primary"
              icon="add"
              iconLocation="left"
              onClick={() => setShowAddCarePlanModal(true)}
            >
              {t('patient.carePlan.new')}
            </Button>
          )}
        </div>
      </Row>

      <NewAllergyModal
        show={showNewAllergyModal}
        onCloseButtonClick={() => setShowNewAllergyModal(false)}
        patientId={patient.id}
      />

      <AddDiagnosisModal
        show={showDiagnosisModal}
        onCloseButtonClick={() => setShowDiagnosisModal(false)}
        patient={patient}
      />

      <AddCarePlanModal
        show={showAddCarePlanModal}
        onCloseButtonClick={() => setShowAddCarePlanModal(false)}
        patient={patient}
      />

      <AddVisitModal
        show={showAddVisitModal}
        onCloseButtonClick={() => setShowAddVisitModal(false)}
        patientId={patient.id}
      />
    </div>
  )
}

export default ImportantPatientInfo
