import React from 'react';
import {
  Activity,
  Car,
  CheckCircle2,
  Clock3,
  Cpu,
  FileText,
  Gauge,
  History,
  Radio,
  ShieldCheck,
  Thermometer,
  Wifi,
  ArrowRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center">
              <Car className="w-5 h-5 text-white" />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                Inspection Dashboard
              </h1>
              <p className="text-xs font-medium text-slate-500 mt-0.5">
                Smart Vehicle Emission Inspection Kit
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => navigate('/inspection/new')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors shadow-sm"
        >
          <Activity className="w-4 h-4" />
          Start New Inspection
        </button>
      </div>

      {/* Device Status */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                <Cpu className="w-5 h-5 text-emerald-600" />
              </div>

              <span className="absolute -right-1 -top-1 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-slate-900">
                  SEIK-001
                </h2>

                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700">
                  <Wifi className="w-3 h-3" />
                  ONLINE
                </span>
              </div>

              <p className="text-[11px] text-slate-500 mt-0.5">
                ESP32 inspection device connected to backend
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                Device
              </p>
              <p className="text-xs font-bold text-slate-800 mt-1">
                SEIK-001
              </p>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                Sensor
              </p>
              <p className="text-xs font-bold text-slate-800 mt-1">
                MQ-7
              </p>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">
                Connection
              </p>
              <p className="text-xs font-bold text-emerald-700 mt-1">
                Connected
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Inspections */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Total Inspections
            </span>

            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
              <FileText className="w-4 h-4 text-slate-700" />
            </div>
          </div>

          <div className="mt-4">
            <div className="text-2xl font-black text-slate-900">
              0
            </div>

            <p className="text-[11px] text-slate-500 mt-1">
              Inspection records stored
            </p>
          </div>
        </div>

        {/* Completed */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Completed
            </span>

            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
          </div>

          <div className="mt-4">
            <div className="text-2xl font-black text-slate-900">
              0
            </div>

            <p className="text-[11px] text-slate-500 mt-1">
              Successfully completed
            </p>
          </div>
        </div>

        {/* Samples */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Standard Samples
            </span>

            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <Gauge className="w-4 h-4 text-blue-600" />
            </div>
          </div>

          <div className="mt-4">
            <div className="text-2xl font-black text-slate-900">
              20
            </div>

            <p className="text-[11px] text-slate-500 mt-1">
              Samples per inspection
            </p>
          </div>
        </div>

        {/* System Status */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              System Status
            </span>

            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
            </div>
          </div>

          <div className="mt-4">
            <div className="text-2xl font-black text-emerald-700">
              Ready
            </div>

            <p className="text-[11px] text-slate-500 mt-1">
              Device ready for inspection
            </p>
          </div>
        </div>
      </div>

      {/* Main Action + Live Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Start Inspection */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-slate-900 flex items-center justify-center shrink-0">
              <Activity className="w-6 h-6 text-white" />
            </div>

            <div>
              <h2 className="text-base font-bold text-slate-900">
                Ready for Vehicle Inspection
              </h2>

              <p className="text-xs text-slate-500 mt-1 max-w-xl">
                Enter the vehicle and customer details to begin an automated
                emission inspection. The system will communicate with the
                ESP32 device, collect sensor samples, process the readings,
                and generate the inspection report.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6">
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <Car className="w-4 h-4 text-slate-700 mb-2" />
              <p className="text-xs font-bold text-slate-800">
                1. Vehicle Details
              </p>
              <p className="text-[10px] text-slate-500 mt-1">
                Customer, vehicle and fuel information
              </p>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <Radio className="w-4 h-4 text-slate-700 mb-2" />
              <p className="text-xs font-bold text-slate-800">
                2. Sensor Inspection
              </p>
              <p className="text-[10px] text-slate-500 mt-1">
                Automatic 20-sample acquisition
              </p>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <FileText className="w-4 h-4 text-slate-700 mb-2" />
              <p className="text-xs font-bold text-slate-800">
                3. Inspection Report
              </p>
              <p className="text-[10px] text-slate-500 mt-1">
                Result and downloadable PDF report
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate('/inspection/new')}
            className="mt-6 w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors"
          >
            Start Inspection
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Device Health */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Device Health
              </h2>

              <p className="text-[11px] text-slate-500 mt-0.5">
                Current prototype status
              </p>
            </div>

            <Thermometer className="w-5 h-5 text-slate-400" />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wifi className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-semibold text-slate-700">
                  Wi-Fi
                </span>
              </div>

              <span className="text-[10px] font-bold text-emerald-700">
                Connected
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-semibold text-slate-700">
                  ESP32
                </span>
              </div>

              <span className="text-[10px] font-bold text-emerald-700">
                Online
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-semibold text-slate-700">
                  MQ-7
                </span>
              </div>

              <span className="text-[10px] font-bold text-emerald-700">
                Available
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock3 className="w-4 h-4 text-slate-500" />
                <span className="text-xs font-semibold text-slate-700">
                  Inspection Mode
                </span>
              </div>

              <span className="text-[10px] font-bold text-slate-700">
                Ready
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Inspection Placeholder */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Recent Inspections
            </h2>

            <p className="text-[11px] text-slate-500 mt-0.5">
              Latest vehicle emission inspection records
            </p>
          </div>

          <button
            onClick={() => navigate('/history')}
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 hover:text-slate-900"
          >
            View History
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="mt-5 border border-dashed border-slate-300 rounded-xl p-8 flex flex-col items-center justify-center text-center">
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
            <History className="w-5 h-5 text-slate-500" />
          </div>

          <h3 className="text-xs font-bold text-slate-800 mt-3">
            No inspections yet
          </h3>

          <p className="text-[11px] text-slate-500 mt-1 max-w-md">
            Completed inspections will appear here with vehicle details,
            inspection result, confidence and report access.
          </p>
        </div>
      </div>

      {/* Prototype Notice */}
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />

          <div>
            <p className="text-xs font-bold text-amber-900">
              Prototype Inspection System
            </p>

            <p className="text-[11px] text-amber-800 mt-1">
              This system is an engineering prototype for vehicle emission
              inspection assistance. Sensor readings are currently prototype
              measurements and are not a statutory PUC certificate.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};