import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Activity,
  Car,
  CheckCircle2,
  Clock3,
  Cpu,
  Gauge,
  ShieldCheck,
  Wifi,
  XCircle,
  AlertCircle,
  Loader2,
} from 'lucide-react';

import { getInspection, InspectionDetail } from '../services/api';

export const InspectionRunning: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const inspectionId = searchParams.get('inspectionId');

  const [inspection, setInspection] =
    useState<InspectionDetail | null>(null);

  const [currentSample, setCurrentSample] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // --------------------------------------------------
  // FETCH INSPECTION
  // --------------------------------------------------

  useEffect(() => {
    if (!inspectionId) {
      setError('Inspection ID is missing.');
      setIsLoading(false);
      return;
    }

    let isMounted = true;
    let pollTimeoutId: ReturnType<typeof setTimeout> | null = null;
    let navigationTimeoutId: ReturnType<typeof setTimeout> | null = null;
    const abortController = new AbortController();

    const fetchInspection = async () => {
      let shouldContinuePolling = true;

      try {
        const data = await getInspection(inspectionId, abortController.signal);

        if (!isMounted) {
          return;
        }

        setInspection(data);

        const sampleCount = data.sample_count ?? 0;
        const totalSamples = data.target_sample_count ?? 20;

        setCurrentSample(
          Math.min(sampleCount, totalSamples)
        );

        setError('');

        // --------------------------------------------
        // INSPECTION COMPLETED
        // --------------------------------------------

        if (data.status === 'COMPLETED') {
          shouldContinuePolling = false;
          navigationTimeoutId = setTimeout(() => {
            if (!isMounted) {
              return;
            }
            navigate(
              `/inspection/result?inspectionId=${encodeURIComponent(
                inspectionId
              )}`,
              {
                replace: true,
              }
            );
          }, 1200);
        }
      } catch (err: any) {
        if (!isMounted || err?.code === 'ERR_CANCELED') {
          return;
        }

        console.error(
          'Failed to fetch inspection:',
          err
        );

        if (err?.response?.data?.detail) {
          setError(
            typeof err.response.data.detail === 'string'
              ? err.response.data.detail
              : 'Unable to load inspection status.'
          );
        } else {
          setError(
            'Unable to connect to the inspection backend.'
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);

          // Schedule only after this request settles, so polls never overlap.
          if (shouldContinuePolling) {
            pollTimeoutId = setTimeout(fetchInspection, 2500);
          }
        }
      }
    };

    // First request immediately
    fetchInspection();

    return () => {
      isMounted = false;
      abortController.abort();

      if (pollTimeoutId) {
        clearTimeout(pollTimeoutId);
      }

      if (navigationTimeoutId) {
        clearTimeout(navigationTimeoutId);
      }
    };
  }, [inspectionId, navigate]);

  // --------------------------------------------------
  // DERIVED VALUES
  // --------------------------------------------------

  const progress = Math.min(
    (currentSample / (inspection?.target_sample_count ?? 20)) * 100,
    100
  );

  const totalSamples = inspection?.target_sample_count ?? 20;

  // --------------------------------------------------
  // LATEST SAMPLE
  // --------------------------------------------------

  const latestReading = useMemo(() => {
    if (!inspection) {
      return null;
    }

    const samples =
      inspection.samples ??
      inspection.readings ??
      [];

    if (!samples.length) {
      return null;
    }

    return samples[samples.length - 1];
  }, [inspection]);

  // --------------------------------------------------
  // LATEST SENSOR VALUES
  // --------------------------------------------------

  const latestMq7 =
    latestReading?.readings?.mq7;

  const latestMq135 =
    latestReading?.readings?.mq135;

  // --------------------------------------------------
  // ALL SAMPLES
  // --------------------------------------------------

  const allSamples =
    inspection?.samples ??
    inspection?.readings ??
    [];

  // --------------------------------------------------
  // MQ-7 VALUES
  // --------------------------------------------------

  const mq7Values = allSamples
    .map((sample) => sample.readings?.mq7)
    .filter(
      (value): value is number =>
        typeof value === 'number'
    );

  const averageMq7 =
    mq7Values.length > 0
      ? mq7Values.reduce(
          (sum, value) => sum + value,
          0
        ) / mq7Values.length
      : null;

  const minMq7 =
    mq7Values.length > 0
      ? Math.min(...mq7Values)
      : null;

  const maxMq7 =
    mq7Values.length > 0
      ? Math.max(...mq7Values)
      : null;

  // --------------------------------------------------
  // MQ-135 VALUES
  // --------------------------------------------------

  const mq135Values = allSamples
    .map((sample) => sample.readings?.mq135)
    .filter(
      (value): value is number =>
        typeof value === 'number'
    );

  const averageMq135 =
    mq135Values.length > 0
      ? mq135Values.reduce(
          (sum, value) => sum + value,
          0
        ) / mq135Values.length
      : null;

  const minMq135 =
    mq135Values.length > 0
      ? Math.min(...mq135Values)
      : null;

  const maxMq135 =
    mq135Values.length > 0
      ? Math.max(...mq135Values)
      : null;

  // --------------------------------------------------
  // STATUS
  // --------------------------------------------------

  const status = inspection?.status ?? 'LOADING';
  const isWaitingForDevice = status === 'READY';
  const isCollecting = status === 'RUNNING' || status === 'COLLECTING';

  const statusLabel =
    status === 'COMPLETED'
      ? 'COMPLETED'
      : status;

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <div className="space-y-6">

      {/* ------------------------------------------------
          HEADER
      ------------------------------------------------ */}

      <div>
        <div className="flex items-center gap-3">

          <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center">
            <Activity className="w-5 h-5 text-blue-600" />
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {isWaitingForDevice
                ? 'Waiting for SEIK device'
                : isCollecting
                  ? 'Inspection in Progress'
                  : 'Loading inspection status'}
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              {isWaitingForDevice
                ? 'The inspection is ready and waiting for the SEIK device to begin.'
                : isCollecting
                  ? 'The SEIK device is collecting emission sensor samples.'
                  : 'Synchronizing inspection status with the backend.'}
            </p>
          </div>

        </div>
      </div>


      {/* ------------------------------------------------
          ERROR
      ------------------------------------------------ */}

      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl px-5 py-4">

          <div className="flex items-start gap-3">

            <div className="w-9 h-9 rounded-full bg-rose-100 flex items-center justify-center shrink-0">
              <AlertCircle className="w-4 h-4 text-rose-600" />
            </div>

            <div>
              <p className="text-sm font-bold text-rose-900">
                Backend connection issue
              </p>

              <p className="text-[11px] text-rose-700 mt-1">
                {error}
              </p>
            </div>

          </div>

        </div>
      )}


      {/* ------------------------------------------------
          STATUS BANNER
      ------------------------------------------------ */}

      <div
        className={`rounded-xl px-5 py-4 border ${
          status === 'COMPLETED'
            ? 'bg-emerald-50 border-emerald-200'
            : 'bg-blue-50 border-blue-200'
        }`}
      >

        <div className="flex items-start gap-3">

          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
              status === 'COMPLETED'
                ? 'bg-emerald-100'
                : 'bg-blue-100'
            }`}
          >
            {status === 'COMPLETED' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <Activity className="w-4 h-4 text-blue-600" />
            )}
          </div>

          <div>

            <p
              className={`text-sm font-bold ${
                status === 'COMPLETED'
                  ? 'text-emerald-900'
                  : 'text-blue-900'
              }`}
            >
              {status === 'COMPLETED'
                ? 'Inspection completed'
                : isWaitingForDevice
                  ? `Waiting for SEIK device — ${currentSample}/${totalSamples}`
                  : isCollecting
                  ? `Collecting sensor samples — ${currentSample}/${totalSamples}`
                  : statusLabel}
            </p>

            <p
              className={`text-[11px] mt-1 ${
                status === 'COMPLETED'
                  ? 'text-emerald-700'
                  : 'text-blue-700'
              }`}
            >
              {status === 'COMPLETED'
                ? 'All required samples have been processed. Opening inspection result...'
                : isWaitingForDevice
                  ? 'No samples have been collected yet. Polling will continue automatically.'
                  : 'The backend is receiving sensor samples from SEIK-001.'}
            </p>

          </div>

        </div>

      </div>


      {/* ------------------------------------------------
          MAIN GRID
      ------------------------------------------------ */}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* =================================================
            PROGRESS CARD
        ================================================= */}

        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">

          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">

            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Sampling Progress
              </h3>

              <p className="text-[11px] text-slate-500 mt-1">
                Standard inspection requires {totalSamples} samples.
              </p>
            </div>

            <div className="text-right">

              <p className="text-xl font-bold text-slate-900">

                {currentSample}

                <span className="text-sm font-medium text-slate-400">
                  {' '}
                  / {totalSamples}
                </span>

              </p>

              <p className="text-[10px] text-slate-500">
                Samples collected
              </p>

            </div>

          </div>


          <div className="p-5">

            {/* Progress percentage */}

            <div className="flex items-center justify-between mb-2">

              <span className="text-[11px] font-semibold text-slate-700">
                Inspection progress
              </span>

              <span className="text-[11px] font-bold text-blue-600">
                {Math.round(progress)}%
              </span>

            </div>


            {/* Progress bar */}

            <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">

              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-500"
                style={{
                  width: `${progress}%`,
                }}
              />

            </div>


            {/* Sample boxes */}

            <div className="grid grid-cols-5 gap-2 mt-6">

              {Array.from({
                length: totalSamples,
              }).map((_, index) => {

                const sampleNumber =
                  index + 1;

                const isCompleted =
                  sampleNumber <= currentSample;

                const isCurrent =
                  sampleNumber ===
                  currentSample + 1;

                return (
                  <div
                    key={sampleNumber}
                    className={`h-8 rounded-md border flex items-center justify-center text-[10px] font-semibold transition-all ${
                      isCompleted
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : isCurrent
                          ? 'bg-blue-50 border-blue-200 text-blue-700'
                          : 'bg-slate-50 border-slate-200 text-slate-400'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      sampleNumber
                    )}
                  </div>
                );
              })}

            </div>

          </div>

        </div>


        {/* =================================================
            DEVICE STATUS
        ================================================= */}

        <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">

          <div className="px-5 py-4 border-b border-slate-200">

            <h3 className="text-sm font-bold text-slate-900">
              Device Status
            </h3>

          </div>


          <div className="p-5 space-y-4">

            {/* Device */}

            <div className="flex items-center gap-3">

              <div className="w-9 h-9 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center">
                <Cpu className="w-4 h-4 text-slate-600" />
              </div>

              <div className="min-w-0">

                <p className="text-xs font-bold text-slate-900">
                  SEIK-001
                </p>

                <p className="text-[10px] text-slate-500">
                  ESP32 controller
                </p>

              </div>

            </div>


            <div className="space-y-3 pt-3 border-t border-slate-100">

              {/* Network */}

              <div className="flex items-center justify-between">

                <div className="flex items-center gap-2">

                  <Wifi className="w-3.5 h-3.5 text-slate-400" />

                  <span className="text-[11px] text-slate-500">
                    Network
                  </span>

                </div>

                <span className="text-[10px] font-semibold text-emerald-600">
                  Connected
                </span>

              </div>


              {/* MQ-7 */}

              <div className="flex items-center justify-between">

                <div className="flex items-center gap-2">

                  <Gauge className="w-3.5 h-3.5 text-slate-400" />

                  <span className="text-[11px] text-slate-500">
                    MQ-7 Sensor
                  </span>

                </div>

                <span className="text-[10px] font-semibold text-emerald-600">
                  {latestMq7 !== undefined
                    ? 'Sampling'
                    : 'Ready'}
                </span>

              </div>


              {/* MQ-135 */}

              <div className="flex items-center justify-between">

                <div className="flex items-center gap-2">

                  <Gauge className="w-3.5 h-3.5 text-slate-400" />

                  <span className="text-[11px] text-slate-500">
                    MQ-135 Sensor
                  </span>

                </div>

                <span
                  className={`text-[10px] font-semibold ${
                    latestMq135 !== undefined
                      ? 'text-emerald-600'
                      : 'text-slate-400'
                  }`}
                >
                  {latestMq135 !== undefined
                    ? 'Sampling'
                    : 'Ready'}
                </span>

              </div>


              {/* Inspection */}

              <div className="flex items-center justify-between">

                <div className="flex items-center gap-2">

                  <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />

                  <span className="text-[11px] text-slate-500">
                    Inspection
                  </span>

                </div>

                <span
                  className={`text-[10px] font-semibold ${
                    status === 'COMPLETED'
                      ? 'text-emerald-600'
                      : 'text-blue-600'
                  }`}
                >
                  {statusLabel}
                </span>

              </div>

            </div>

          </div>

        </div>

      </div>


      {/* ------------------------------------------------
          INSPECTION INFORMATION
      ------------------------------------------------ */}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

        {/* Vehicle */}

        <div className="bg-white border border-slate-200 rounded-xl p-4">

          <div className="flex items-center gap-2 mb-3">

            <Car className="w-4 h-4 text-slate-400" />

            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
              Vehicle
            </span>

          </div>

          <p className="text-sm font-bold text-slate-900 truncate">
            {inspection?.vehicle_number ?? '--'}
          </p>

          <p className="text-[10px] text-slate-500 mt-1">
            {inspection?.location ?? 'Location unavailable'}
          </p>

        </div>


        {/* Inspection ID */}

        <div className="bg-white border border-slate-200 rounded-xl p-4">

          <div className="flex items-center gap-2 mb-3">

            <ShieldCheck className="w-4 h-4 text-slate-400" />

            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
              Inspection ID
            </span>

          </div>

          <p className="text-sm font-bold text-slate-900 truncate">
            {inspectionId ?? '--'}
          </p>

          <p className="text-[10px] text-slate-500 mt-1">
            Generated by backend
          </p>

        </div>


        {/* Duration */}

        <div className="bg-white border border-slate-200 rounded-xl p-4">

          <div className="flex items-center gap-2 mb-3">

            <Clock3 className="w-4 h-4 text-slate-400" />

            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
              Duration
            </span>

          </div>

          <p className="text-sm font-bold text-slate-900">
            {inspection?.inspection_duration ?? 'Running'}
          </p>

          <p className="text-[10px] text-slate-500 mt-1">
            Inspection duration
          </p>

        </div>


        {/* Status */}

        <div className="bg-white border border-slate-200 rounded-xl p-4">

          <div className="flex items-center gap-2 mb-3">

            <Activity className="w-4 h-4 text-slate-400" />

            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
              Status
            </span>

          </div>

          <p
            className={`text-sm font-bold ${
              status === 'COMPLETED'
                ? 'text-emerald-600'
                : 'text-blue-600'
            }`}
          >
            {statusLabel}
          </p>

          <p className="text-[10px] text-slate-500 mt-1">
            Backend inspection status
          </p>

        </div>

      </div>


      {/* ------------------------------------------------
          LIVE SENSOR AREA
      ------------------------------------------------ */}

      <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">

        <div className="px-5 py-4 border-b border-slate-200">

          <h3 className="text-sm font-bold text-slate-900">
            Live Sensor Reading
          </h3>

          <p className="text-[11px] text-slate-500 mt-1">
            Real-time raw sensor values received from MQ-7 and MQ-135 through the SEIK device.
          </p>

        </div>


        <div className="p-5 space-y-5">

          {/* =================================================
              MQ-7 SECTION
          ================================================= */}

          <div>

            <div className="flex items-center gap-2 mb-3">

              <div className="w-7 h-7 rounded-md bg-blue-50 border border-blue-100 flex items-center justify-center">
                <Gauge className="w-3.5 h-3.5 text-blue-600" />
              </div>

              <div>

                <h4 className="text-xs font-bold text-slate-900">
                  MQ-7 — CO Sensor
                </h4>

                <p className="text-[10px] text-slate-400">
                  Raw ADC response
                </p>

              </div>

            </div>


            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

              {/* MQ-7 Latest */}

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">

                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                  Latest Reading
                </p>

                <p className="text-2xl font-bold text-slate-900 mt-2">

                  {latestMq7 !== undefined
                    ? latestMq7
                    : '--'}

                </p>

                <p className="text-[10px] text-slate-400 mt-1">
                  MQ-7 raw ADC
                </p>

              </div>


              {/* MQ-7 Average */}

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">

                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                  Average
                </p>

                <p className="text-2xl font-bold text-slate-900 mt-2">

                  {averageMq7 !== null
                    ? averageMq7.toFixed(1)
                    : '--'}

                </p>

                <p className="text-[10px] text-slate-400 mt-1">
                  MQ-7 raw ADC average
                </p>

              </div>


              {/* MQ-7 Range */}

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">

                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                  Range
                </p>

                <p className="text-2xl font-bold text-slate-900 mt-2">

                  {minMq7 !== null &&
                  maxMq7 !== null
                    ? `${minMq7} – ${maxMq7}`
                    : '--'}

                </p>

                <p className="text-[10px] text-slate-400 mt-1">
                  Minimum – maximum raw ADC
                </p>

              </div>

            </div>

          </div>


          {/* =================================================
              MQ-135 SECTION
          ================================================= */}

          <div className="pt-5 border-t border-slate-100">

            <div className="flex items-center gap-2 mb-3">

              <div className="w-7 h-7 rounded-md bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                <Gauge className="w-3.5 h-3.5 text-emerald-600" />
              </div>

              <div>

                <h4 className="text-xs font-bold text-slate-900">
                  MQ-135 — Air Quality Sensor
                </h4>

                <p className="text-[10px] text-slate-400">
                  Raw ADC response
                </p>

              </div>

            </div>


            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

              {/* MQ-135 Latest */}

              <div className="rounded-lg border border-emerald-100 bg-emerald-50/40 p-4">

                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                  Latest Reading
                </p>

                <p className="text-2xl font-bold text-slate-900 mt-2">

                  {latestMq135 !== undefined
                    ? latestMq135
                    : '--'}

                </p>

                <p className="text-[10px] text-slate-400 mt-1">
                  MQ-135 raw ADC
                </p>

              </div>


              {/* MQ-135 Average */}

              <div className="rounded-lg border border-emerald-100 bg-emerald-50/40 p-4">

                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                  Average
                </p>

                <p className="text-2xl font-bold text-slate-900 mt-2">

                  {averageMq135 !== null
                    ? averageMq135.toFixed(1)
                    : '--'}

                </p>

                <p className="text-[10px] text-slate-400 mt-1">
                  MQ-135 raw ADC average
                </p>

              </div>


              {/* MQ-135 Range */}

              <div className="rounded-lg border border-emerald-100 bg-emerald-50/40 p-4">

                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                  Range
                </p>

                <p className="text-2xl font-bold text-slate-900 mt-2">

                  {minMq135 !== null &&
                  maxMq135 !== null
                    ? `${minMq135} – ${maxMq135}`
                    : '--'}

                </p>

                <p className="text-[10px] text-slate-400 mt-1">
                  Minimum – maximum raw ADC
                </p>

              </div>

            </div>

          </div>

        </div>

      </div>


      {/* ------------------------------------------------
          LOADING INDICATOR
      ------------------------------------------------ */}

      {isLoading && (
        <div className="flex items-center justify-center gap-2 text-[10px] text-slate-400">

          <Loader2 className="w-3.5 h-3.5 animate-spin" />

          Synchronizing inspection with backend...

        </div>
      )}


      {/* ------------------------------------------------
          BOTTOM ACTIONS
      ------------------------------------------------ */}

      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">

        <div className="flex items-center gap-2 text-[10px] text-slate-500">

          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />

          Do not disconnect the inspection device during sampling.

        </div>


        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          disabled={status === 'COMPLETED'}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >

          <XCircle className="w-3.5 h-3.5" />

          Cancel Inspection

        </button>

      </div>

    </div>
  );
};

export default InspectionRunning;
