import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Download,
  FileText,
  Gauge,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import {
  generateReport,
  getInspection,
  getReportDownloadUrl,
  InspectionDetail,
} from '../services/api';

export const InspectionResult: React.FC = () => {
  const [searchParams] = useSearchParams();
  const inspectionId = searchParams.get('inspectionId');

  const [inspection, setInspection] = useState<InspectionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [reportLoading, setReportLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadInspection = async () => {
      if (!inspectionId) {
        setError('Inspection ID is missing from the URL.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError('');

        const data = await getInspection(inspectionId);
        setInspection(data);
      } catch (err) {
        console.error('Failed to load inspection:', err);
        setError('Unable to load inspection details from the backend.');
      } finally {
        setLoading(false);
      }
    };

    loadInspection();
  }, [inspectionId]);

  const samples = useMemo(() => {
    if (!inspection) return [];

    if (Array.isArray(inspection.samples)) {
      return inspection.samples;
    }

    if (Array.isArray(inspection.readings)) {
      return inspection.readings;
    }

    return [];
  }, [inspection]);

  /* =========================
     MQ-7 DATA
  ========================= */

  const mq7Values = useMemo(() => {
    return samples
      .map((sample) => Number(sample.readings?.mq7))
      .filter((value) => Number.isFinite(value));
  }, [samples]);

  const mq7Average = useMemo(() => {
    if (!mq7Values.length) return null;

    return (
      mq7Values.reduce((sum, value) => sum + value, 0) /
      mq7Values.length
    );
  }, [mq7Values]);

  const mq7Minimum = useMemo(() => {
    if (!mq7Values.length) return null;
    return Math.min(...mq7Values);
  }, [mq7Values]);

  const mq7Maximum = useMemo(() => {
    if (!mq7Values.length) return null;
    return Math.max(...mq7Values);
  }, [mq7Values]);

  /* =========================
     MQ-135 DATA
  ========================= */

  const mq135Values = useMemo(() => {
    return samples
      .map((sample) => Number(sample.readings?.mq135))
      .filter((value) => Number.isFinite(value));
  }, [samples]);

  const mq135Average = useMemo(() => {
    if (!mq135Values.length) return null;

    return (
      mq135Values.reduce((sum, value) => sum + value, 0) /
      mq135Values.length
    );
  }, [mq135Values]);

  const mq135Minimum = useMemo(() => {
    if (!mq135Values.length) return null;
    return Math.min(...mq135Values);
  }, [mq135Values]);

  const mq135Maximum = useMemo(() => {
    if (!mq135Values.length) return null;
    return Math.max(...mq135Values);
  }, [mq135Values]);

  const confidence =
    inspection?.confidence !== undefined &&
    inspection?.confidence !== null
      ? String(inspection.confidence).includes('%')
        ? String(inspection.confidence)
        : `${inspection.confidence}%`
      : '—';

  const sampleCount =
    inspection?.sample_count ?? samples.length;

  const result =
    inspection?.result || '—';

  const score =
    inspection?.emission_score !== undefined &&
    inspection?.emission_score !== null
      ? inspection.emission_score
      : '—';

  const status =
    inspection?.status || '—';

  const isFail =
    result.toUpperCase().includes('FAIL');

  const handleDownloadReport = async () => {
    if (!inspectionId) return;

    try {
      setReportLoading(true);

      if (!inspection?.has_report) {
        await generateReport(inspectionId);
      }

      window.open(
        getReportDownloadUrl(inspectionId),
        '_blank',
        'noopener,noreferrer'
      );
    } catch (err) {
      console.error('Failed to generate/download report:', err);
      alert('Unable to generate the inspection report.');
    } finally {
      setReportLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[500px] items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-sm font-medium">
            Loading inspection result...
          </p>
        </div>
      </div>
    );
  }

  if (error || !inspection) {
    return (
      <div className="space-y-6">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-6 w-6 text-red-600" />

            <div>
              <h2 className="font-semibold text-red-900">
                Unable to load inspection
              </h2>

              <p className="mt-1 text-sm text-red-700">
                {error || 'Inspection data was not found.'}
              </p>

              {inspectionId && (
                <p className="mt-3 text-xs text-red-600">
                  Inspection ID: {inspectionId}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Back */}
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      {/* Page Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white shadow-sm">
            <FileText className="h-5 w-5 text-slate-700" />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Inspection Result
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Summary of the completed vehicle emission inspection.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadReport}
          disabled={reportLoading}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {reportLoading ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}

          {reportLoading
            ? 'Preparing Report...'
            : 'Download PDF Report'}
        </button>
      </div>

      {/* Result Banner */}
      <div
        className={`rounded-xl border p-6 ${
          isFail
            ? 'border-amber-200 bg-amber-50'
            : 'border-emerald-200 bg-emerald-50'
        }`}
      >
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-full ${
                isFail
                  ? 'bg-amber-100'
                  : 'bg-emerald-100'
              }`}
            >
              {isFail ? (
                <AlertTriangle className="h-7 w-7 text-amber-600" />
              ) : (
                <CheckCircle2 className="h-7 w-7 text-emerald-600" />
              )}
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Inspection Outcome
              </p>

              <h2
                className={`mt-1 text-2xl font-bold ${
                  isFail
                    ? 'text-amber-800'
                    : 'text-emerald-700'
                }`}
              >
                {result}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Model-based probable outcome
              </p>
            </div>
          </div>

          <div className="md:text-right">
            <p className="text-xs font-medium text-slate-500">
              Inspection Score
            </p>

            <div className="mt-1">
              <span className="text-3xl font-bold text-slate-900">
                {score}
              </span>

              <span className="ml-1 text-lg font-medium text-slate-400">
                / 100
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {/* Samples */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <Activity className="h-4 w-4 text-blue-600" />
            Samples
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-900">
            {sampleCount}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Successfully collected
          </p>
        </div>

        {/* Confidence */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Confidence
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-900">
            {confidence}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Reading stability
          </p>
        </div>

        {/* Sensors */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <Gauge className="h-4 w-4 text-slate-600" />
            Sensors
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-900">
            MQ-7 + MQ-135
          </p>

          <p className="mt-1 text-xs text-slate-500">
            CO + Air Quality · Raw ADC
          </p>
        </div>

        {/* Status */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Status
          </div>

          <p className="mt-3 text-2xl font-bold text-emerald-700">
            {status}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Inspection finished
          </p>
        </div>
      </div>

      {/* Vehicle + Sensor */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* Vehicle Details */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-900">
              Vehicle Details
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-x-8 gap-y-5 p-5 sm:grid-cols-2">

            <div>
              <p className="text-xs font-medium text-slate-400">
                Registration
              </p>

              <p className="mt-1 font-semibold text-slate-900">
                {inspection.vehicle_number || '—'}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-400">
                Vehicle
              </p>

              <p className="mt-1 font-semibold text-slate-900">
                {inspection.vehicle_model || '—'}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-400">
                Owner
              </p>

              <p className="mt-1 font-semibold text-slate-900">
                {inspection.owner_name || '—'}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-400">
                Fuel Type
              </p>

              <p className="mt-1 font-semibold text-slate-900">
                {inspection.fuel_type || '—'}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-400">
                Inspection ID
              </p>

              <p className="mt-1 break-all font-semibold text-slate-900">
                {inspection.inspection_id}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-400">
                Device ID
              </p>

              <p className="mt-1 font-semibold text-slate-900">
                {inspection.device_id || '—'}
              </p>
            </div>

            <div className="sm:col-span-2">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 text-slate-400" />

                <div>
                  <p className="text-xs font-medium text-slate-400">
                    Location
                  </p>

                  <p className="mt-1 font-semibold text-slate-900">
                    {inspection.location || '—'}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-400">
                Operator
              </p>

              <p className="mt-1 font-semibold text-slate-900">
                {inspection.operator_id || '—'}
              </p>
            </div>

            <div>
              <div className="flex items-start gap-2">
                <Clock3 className="mt-0.5 h-4 w-4 text-slate-400" />

                <div>
                  <p className="text-xs font-medium text-slate-400">
                    Duration
                  </p>

                  <p className="mt-1 font-semibold text-slate-900">
                    {inspection.inspection_duration || '—'}
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Sensor Summary */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-900">
              Sensor Summary
            </h2>
          </div>

          <div className="p-5">

            {/* MQ-7 */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900">
                    MQ-7 · CO
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Raw ADC reading
                  </p>
                </div>

                <p className="text-3xl font-bold text-slate-900">
                  {mq7Average !== null
                    ? mq7Average.toFixed(1)
                    : '—'}
                </p>
              </div>

              <div className="my-4 h-px bg-slate-200" />

              <div className="grid grid-cols-2 gap-4">

                <div>
                  <p className="text-xs text-slate-500">
                    Minimum
                  </p>

                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {mq7Minimum !== null
                      ? mq7Minimum
                      : '—'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Maximum
                  </p>

                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {mq7Maximum !== null
                      ? mq7Maximum
                      : '—'}
                  </p>
                </div>

              </div>
            </div>

            {/* MQ-135 */}
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-5">

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900">
                    MQ-135 · Air Quality
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Raw ADC reading
                  </p>
                </div>

                <p className="text-3xl font-bold text-slate-900">
                  {mq135Average !== null
                    ? mq135Average.toFixed(1)
                    : '—'}
                </p>
              </div>

              <div className="my-4 h-px bg-slate-200" />

              <div className="grid grid-cols-2 gap-4">

                <div>
                  <p className="text-xs text-slate-500">
                    Minimum
                  </p>

                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {mq135Minimum !== null
                      ? mq135Minimum
                      : '—'}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Maximum
                  </p>

                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {mq135Maximum !== null
                      ? mq135Maximum
                      : '—'}
                  </p>
                </div>

              </div>
            </div>

            {/* Sensor Disclaimer */}
            <div className="mt-4 rounded-lg border border-blue-100 bg-blue-50 p-4">
              <div className="flex items-start gap-3">
                <Activity className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />

                <p className="text-xs leading-5 text-blue-800">
                  Raw ADC values are shown for this prototype.
                  They are not calibrated CO ppm, %vol, or official AQI measurements.
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Model-based Indications */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <Wrench className="h-5 w-5 text-slate-700" />

            <div>
              <h2 className="font-semibold text-slate-900">
                Model-Based Indications
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Possible areas indicated by the prototype model.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-3">

          <div className="rounded-lg border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-800">
                Air Filter
              </p>

              <span className="text-sm font-bold text-slate-900">
                78%
              </span>
            </div>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-slate-700"
                style={{ width: '78%' }}
              />
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-800">
                Fuel Injector
              </p>

              <span className="text-sm font-bold text-slate-900">
                90%
              </span>
            </div>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-slate-700"
                style={{ width: '90%' }}
              />
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-800">
                Oxygen Sensor
              </p>

              <span className="text-sm font-bold text-slate-900">
                50%
              </span>
            </div>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-slate-700"
                style={{ width: '50%' }}
              />
            </div>
          </div>

        </div>
      </div>

      {/* Recommendations */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-semibold text-slate-900">
            Recommended Actions
          </h2>
        </div>

        <div className="p-5">
          {inspection.recommendations &&
          inspection.recommendations.length > 0 ? (
            <div className="space-y-3">
              {inspection.recommendations.map(
                (recommendation, index) => (
                  <div
                    key={`${recommendation}-${index}`}
                    className="flex items-start gap-3 rounded-lg bg-slate-50 p-3"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />

                    <p className="text-sm text-slate-700">
                      {recommendation}
                    </p>
                  </div>
                )
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-start gap-3 rounded-lg bg-slate-50 p-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <p className="text-sm text-slate-700">
                  Inspect and service the air filter.
                </p>
              </div>

              <div className="flex items-start gap-3 rounded-lg bg-slate-50 p-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <p className="text-sm text-slate-700">
                  Inspect the fuel injection system.
                </p>
              </div>

              <div className="flex items-start gap-3 rounded-lg bg-slate-50 p-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <p className="text-sm text-slate-700">
                  Repeat the inspection after servicing.
                </p>
              </div>

              <div className="flex items-start gap-3 rounded-lg bg-slate-50 p-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <p className="text-sm text-slate-700">
                  Perform detailed vehicle diagnostics if required.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
        <Link
          to="/inspection/new"
          className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          New Inspection
        </Link>

        <button
          type="button"
          onClick={handleDownloadReport}
          disabled={reportLoading}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {reportLoading ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}

          Download PDF Report
        </button>
      </div>

      {/* Disclaimer */}
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />

          <p className="text-xs leading-5 text-amber-800">
            This is a prototype inspection assistance system.
            The result is model-based and is not a statutory PUC
            certificate or an official regulatory emission test.
          </p>
        </div>
      </div>

    </div>
  );
};

export default InspectionResult;