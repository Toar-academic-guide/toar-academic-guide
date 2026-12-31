import { CLB_LAW_FOOTER, CLB_LAW_INTRO, CLB_LAW_TABLE_ROWS } from '@/data/admissions/clbLawRoutes';

function isolateNumbers(text: string) {
  return text.split(/(\d+(?:\.\d+)?)/g).map((part, index) =>
    index % 2 ? (
      <bdi dir="ltr" key={index}>
        {part}
      </bdi>
    ) : (
      part
    ),
  );
}

export default function ClbLawAdmissions() {
  return (
    <div className="space-y-4 text-sm leading-6 text-[#35415b]">
      <p className="text-base leading-7 text-slate-800">{CLB_LAW_INTRO}</p>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-right text-sm">
          <thead className="bg-[#eef0ff] text-[#12234a] max-sm:hidden">
            <tr>
              <th scope="col" className="border-b border-slate-200 px-3 py-2.5 font-bold">
                מסלול קבלה
              </th>
              <th scope="col" className="border-b border-slate-200 px-3 py-2.5 font-bold">
                תנאים
              </th>
            </tr>
          </thead>
          <tbody>
            {CLB_LAW_TABLE_ROWS.map((row, index) => (
              <tr
                key={`${row.route}-${index}`}
                className="border-b border-slate-200 even:bg-[#fafaff] max-sm:mb-3 max-sm:block max-sm:rounded-xl max-sm:border max-sm:p-3"
              >
                <th
                  scope="row"
                  className="whitespace-nowrap px-3 py-3 align-top font-bold text-[#12234a] max-sm:block max-sm:px-0 max-sm:pb-1 max-sm:pt-0"
                >
                  {row.route}
                </th>
                <td className="px-3 py-3 align-top max-sm:block max-sm:p-0">
                  {isolateNumbers(row.conditions)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="leading-7 text-slate-700">{CLB_LAW_FOOTER}</p>
    </div>
  );
}
