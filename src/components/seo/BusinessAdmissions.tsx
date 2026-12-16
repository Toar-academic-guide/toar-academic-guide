import Link from 'next/link';
import { CLB_BUSINESS_ID } from '@/lib/publicCataloguePages';

const answer =
  'תנאי הקבלה למנהל עסקים משתנים בין המוסדות. במכללות: בפרס קבלה אוטומטית מממוצע 95 ומן המניין מ־85, במכללת ניהול מממוצע משוקלל 85, במרכז האקדמי למשפט ולעסקים קבלה ישירה מ־85 עם 85 ב־3 יחידות מתמטיקה, ובנתניה מממוצע משוקלל 78. מעל גיל 30, בפרס מתקבלים אוטומטית עם בגרות מלאה, ובלי בגרות אחרי מכינת 30+; בנתניה אחרי מכינת 30+ בממוצע 70.';

interface BusinessConditions {
  requirements: string[];
  additional: string[];
}

// Public copy shared by the hub and the programme pages. The CLB catalogue
// notes describe a different route and must not be mixed into these conditions.
export const businessConditions: Readonly<Record<string, BusinessConditions | undefined>> = {
  '/programs/peres_business': {
    requirements: [
      'ממוצע בגרות 95 ומעלה: קבלה אוטומטית כסטודנטים מן המניין.',
      'ממוצע בגרות 85–95: קבלה מן המניין. המעבר לשנה ב׳ מותנה בממוצע 70 לפחות בקורסי הליבה של סמסטר א׳.',
      'מעל גיל 30 עם בגרות מלאה: קבלה אוטומטית.',
      'מעל גיל 30 בלי תעודת בגרות: קבלה אחרי מעבר מכינה לבני 30+.',
    ],
    additional: [
      'עד 10% מהמתקבלים לתוכנית יכולים להתקבל כמועמדים חריגים, על בסיס נסיבות חיים חריגות.',
    ],
  },
  '/programs/netanya_business': {
    requirements: [
      'בגרות מלאה בממוצע משוקלל 78 לפחות, או תעודה שוות ערך מחו״ל, או תעודת הנדסאי בממוצע משוקלל 80 לפחות. מתקבלים גם בעלי תואר אקדמי מוכר מישראל או מחו״ל.',
      'מתמטיקה: 60 לפחות ב־4 או 5 יחידות, או 75 לפחות ב־3 יחידות.',
      'ממוצע בגרות 72–78, או 3 יחידות מתמטיקה בציון 60–75: קבלה בכפוף לריאיון אישי.',
      'מכינה קדם־אקדמית: ממוצע 75 לפחות וציון 75 לפחות במתמטיקה. מכינה ייעודית לבני 30+: ממוצע 70 לפחות.',
    ],
    additional: [
      'בעלי 3 יחידות מתמטיקה (בכל ציון) ובעלי 4 יחידות בציון 60–75 לומדים קורס הכנה במתמטיקה בסמסטר א׳, וציון המעבר בו 70.',
      'המכללה מקבלת עד 10% מהמתקבלים בכל תוכנית גם בלי ממוצע הציונים הנדרש (קבלה חריגה).',
    ],
  },
  [`/programs/${CLB_BUSINESS_ID}`]: {
    requirements: [
      'קבלה ישירה: ממוצע בגרות 85 וציון 85 ב־3 יחידות מתמטיקה.',
      'קבלה על תנאי: ממוצע בגרות 80 ומעבר שנה א׳ בממוצע 70, או ממוצע בגרות 70 ומעבר שנה א׳ בממוצע 75. הקבלה על תנאי כוללת גם ריאיון קבלה ותגבור במתמטיקה.',
      'מכינה ייעודית במדעי הרוח והחברה: סמסטריאלית בממוצע משוקלל 80, שנתית בממוצע משוקלל 70, ובשתיהן ציון 60 לפחות בכל מקצוע.',
      'לא נדרש ציון פסיכומטרי.',
    ],
    additional: [],
  },
};

function admissionText(text: string) {
  return text.split(/(\d+–\d+|\d+[+%])/).map((part, index) =>
    index % 2 ? (
      <bdi dir="ltr" key={index}>
        {part}
      </bdi>
    ) : (
      part
    ),
  );
}

export function BusinessAnswer() {
  return <p className="mt-4 max-w-3xl leading-7 text-slate-700">{admissionText(answer)}</p>;
}

function Conditions({ items }: { items: string[] }) {
  return (
    <ul className="list-outside list-disc space-y-1 ps-4 leading-6 marker:text-[#6554b8]">
      {items.map((item) => (
        <li key={item}>{admissionText(item)}</li>
      ))}
    </ul>
  );
}

export function BusinessAdmissions({
  conditions,
  institution,
  href,
}: {
  conditions: BusinessConditions;
  institution: string;
  href?: string;
}) {
  return (
    <div>
      {href && (
        <h3 className="font-semibold">
          <Link href={href} className="text-[#6554b8] underline underline-offset-4">
            {institution}
          </Link>
        </h3>
      )}
      <div className="mt-3 text-sm text-[#35415b]">
        <Conditions items={conditions.requirements} />
        {conditions.additional.length > 0 && (
          <>
            <p className="mb-1 mt-3 font-semibold">תנאים נוספים</p>
            <Conditions items={conditions.additional} />
          </>
        )}
      </div>
    </div>
  );
}
