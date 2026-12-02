import { useMemo } from 'react'
import type { DocumentModel } from '../../lib/document'

function SignatureBlock({ model }: { model: DocumentModel }) {
  const signatures =
    model.signatures.length > 0
      ? model.signatures
      : [
          {
            id: 'placeholder',
            name: 'Nombre del responsable',
            position: 'Cargo',
            school: '',
            campus: model.campus,
          },
        ]

  return (
    <div className={`letter-doc-signatures ${signatures.length === 1 ? 'single' : ''}`}>
      {signatures.map((signer) => (
        <div className="letter-doc-signature" key={signer.id}>
          <div className="letter-doc-signature-line" />
          <div className={`letter-doc-signature-name ${signer.id === 'placeholder' ? 'letter-doc-placeholder' : ''}`}>
            {signer.name || 'Nombre del responsable'}
          </div>
          <div className="letter-doc-signature-position">{signer.position}</div>
          {signer.school && <div className="letter-doc-signature-meta">{signer.school}</div>}
          {signer.campus && <div className="letter-doc-signature-meta">{signer.campus}</div>}
        </div>
      ))}
    </div>
  )
}

export function LetterDocument({
  model,
  id,
  className = '',
}: {
  model: DocumentModel
  id?: string
  className?: string
}) {
  const memoRows = useMemo(() => {
    const rows: Array<{ label: string; values: string[]; strong?: boolean; placeholder?: boolean }> = []
    rows.push({
      label: 'Al',
      values: [
        model.recipientName || 'Nombre del destinatario',
        model.recipientPosition || 'Cargo',
        model.recipientDepartment,
        model.recipientInstitution || '“Institución”',
        'SU DESPACHO',
      ].filter(Boolean),
      placeholder: !model.recipientName,
    })
    if (model.attention) rows.push({ label: 'Atención', values: [model.attention] })
    if (model.via) rows.push({ label: 'Vía', values: [model.via] })
    if (model.showSenderLine && model.senderLine) rows.push({ label: 'De', values: [model.senderLine] })
    rows.push({ label: 'Asunto', values: [model.subject], strong: true })
    return rows
  }, [model])

  return (
    <article id={id} className={`letter-doc ${className}`}>
      <header className="letter-doc-header">{model.header}</header>
      {model.contactLine && <div className="letter-doc-contact">{model.contactLine}</div>}

      <div className="letter-doc-meta">
        <div>{model.city},</div>
        <div>{model.date}</div>
        <div className="letter-doc-code">{model.code}</div>
      </div>

      {model.headerStyle === 'memo' ? (
        <div className="letter-doc-memo">
          {memoRows.map((row, index) => (
            <div key={`${row.label}-${index}`} style={{ display: 'contents' }}>
              <div className="letter-doc-memo-label">{row.label}</div>
              <div className="letter-doc-memo-value">
                {row.values.map((value, valueIndex) => (
                  <div
                    key={`${value}-${valueIndex}`}
                    className={`${row.strong ? 'letter-doc-memo-subject' : ''} ${
                      row.placeholder && valueIndex === 0 ? 'letter-doc-placeholder' : ''
                    }`}
                  >
                    {value}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="letter-doc-recipient">
            <div className="letter-doc-greeting">{model.greeting}</div>
            <div className={`letter-doc-recipient-name ${model.recipientName ? '' : 'letter-doc-placeholder'}`}>
              {model.recipientName || 'Nombre del destinatario'}
            </div>
            <div className={model.recipientPosition ? '' : 'letter-doc-placeholder'}>
              {model.recipientPosition || 'Cargo'}
            </div>
            {model.recipientDepartment && <div>{model.recipientDepartment}</div>}
            <div className={`letter-doc-institution ${model.recipientInstitution ? '' : 'letter-doc-placeholder'}`}>
              {model.recipientInstitution || '“Institución”'}
            </div>
            <div className="letter-doc-despacho">SU DESPACHO.-</div>
            {model.attention && (
              <div className="letter-doc-extra">
                <span className="letter-doc-label">Atención: </span>
                {model.attention}
              </div>
            )}
            {model.via && (
              <div className="letter-doc-extra">
                <span className="letter-doc-label">Vía: </span>
                {model.via}
              </div>
            )}
            {model.showSenderLine && model.senderLine && (
              <div className="letter-doc-extra">
                <span className="letter-doc-label">De: </span>
                {model.senderLine}
              </div>
            )}
          </div>
          <div className="letter-doc-subject">Asunto: {model.subject}</div>
        </>
      )}

      <div className="letter-doc-body">
        {model.bodyParagraphs.length ? (
          model.bodyParagraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
        ) : (
          <p className="letter-doc-empty-body">
            Complete los datos de la solicitud para construir el cuerpo de la carta.
          </p>
        )}
      </div>

      {model.students.length > 0 && (
        <div className="letter-doc-students">
          <div className="letter-doc-students-title">Relación de estudiantes:</div>
          {model.students.map((student, index) => (
            <div className="letter-doc-student-row" key={student.id}>
              <div className="letter-doc-student-index">{index + 1}.</div>
              <div className={`letter-doc-student-name ${student.name ? '' : 'letter-doc-placeholder'}`}>
                {student.name || 'Nombre del estudiante'}
              </div>
              <div className={`letter-doc-student-matricula ${student.matricula ? '' : 'letter-doc-placeholder'}`}>
                {student.matricula || 'Matrícula'}
              </div>
            </div>
          ))}
        </div>
      )}

      {model.legalLine && <div className="letter-doc-legal">{model.legalLine}</div>}

      <div className="letter-doc-signature-zone">
        <div className="letter-doc-atentamente">Atentamente,</div>
        <SignatureBlock model={model} />
      </div>
    </article>
  )
}
