import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getInspections, InspectionListItem } from '../services/api';

export const InspectionHistory: React.FC = () => {
  const [inspections, setInspections] = useState<InspectionListItem[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    getInspections().then(setInspections).catch(() => {
      setError('Unable to load inspection history from the backend.');
    });
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Inspection History</h1>
        <p className="text-xs text-slate-500 mt-1">Stored inspection records from SQLite</p>
      </div>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3">Inspection</th>
              <th className="px-4 py-3">Vehicle</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Result</th>
              <th className="px-4 py-3">Samples</th>
              <th className="px-4 py-3">Report</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {inspections.map((inspection) => (
              <tr key={inspection.inspection_id}>
                <td className="px-4 py-3 font-semibold text-slate-800">
                  <Link className="text-blue-700 hover:underline" to={`/inspection/result?inspectionId=${inspection.inspection_id}`}>
                    {inspection.inspection_id}
                  </Link>
                </td>
                <td className="px-4 py-3">{inspection.vehicle_number}</td>
                <td className="px-4 py-3">{inspection.location ?? '—'}</td>
                <td className="px-4 py-3">{inspection.status}</td>
                <td className="px-4 py-3">{inspection.result ?? '—'}</td>
                <td className="px-4 py-3">{inspection.sample_count ?? 0}</td>
                <td className="px-4 py-3">{inspection.has_report ? 'Available' : 'Not generated'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InspectionHistory;
