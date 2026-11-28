import { Fragment } from 'react';
import { springRegistration } from '@/data/registrationDates';

export function RegistrationText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\d+(?:[.:–-]\d+)*)/g).map((part, i) =>
        /^\d/.test(part) ? (
          <bdi key={i} dir="ltr" style={{ whiteSpace: 'nowrap' }}>
            {part}
          </bdi>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}
export function SpringRegistrationTable({
  className,
  showUnknown = false,
}: {
  className: string;
  showUnknown?: boolean;
}) {
  const missing = showUnknown ? 'לא פורסם' : '';
  return (
    <table className={className}>
      <caption>
        סמסטר ב&apos; תשפ&quot;ז (פברואר–מרץ <bdi dir="ltr">2027</bdi>)
      </caption>
      <thead>
        <tr>
          {[
            'מוסד',
            'פתיחת הרשמה',
            'סיום הרשמה רגילה',
            'מועד פסיכומטרי אחרון תקף',
            'תחילת הסמסטר',
          ].map((x) => (
            <th scope="col" key={x}>
              {x}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {springRegistration.map((row) => (
          <tr key={row.id}>
            <th scope="row">{row.institution}</th>
            <td data-label="פתיחת הרשמה">
              <RegistrationText text={row.opens ?? missing} />
              {row.opensNotes?.map((x) => (
                <small key={x}>
                  <RegistrationText text={x} />
                </small>
              ))}
            </td>
            <td data-label="סיום הרשמה רגילה">
              <RegistrationText text={row.closes ?? missing} />
              {row.closeNotes?.map((x) => (
                <small key={x}>
                  <RegistrationText text={x} />
                </small>
              ))}
            </td>
            <td data-label="מועד פסיכומטרי אחרון תקף">
              <RegistrationText
                text={
                  row.lastPsychometric ??
                  (row.id === 'tau' ? '' : row.id === 'openu' && showUnknown ? '—' : missing)
                }
              />
            </td>
            <td data-label="תחילת הסמסטר">
              <RegistrationText text={row.semesterStart ?? missing} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
