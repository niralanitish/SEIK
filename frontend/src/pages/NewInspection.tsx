import React, { useState } from 'react';
import {
  createInspection,
  getApplicationConfig,
  runDemoInspection,
} from '../services/api';
import { useNavigate } from 'react-router-dom';
import {
  Car,
  User,
  MapPin,
  Fuel,
  ArrowLeft,
  Play,
  ShieldCheck,
  Info,
  Loader2,
  AlertCircle,
} from 'lucide-react';

export const NewInspection: React.FC = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    vehicleNumber: '',
    vehicleName: '',
    ownerName: '',
    fuelType: 'Petrol',
    location: '',
  });

  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (error) {
      setError('');
    }
  };

  const handleStartInspection = async (
  event: React.FormEvent
) => {
  event.preventDefault();

  setError('');

  if (!formData.location.trim()) {
    setError('Location is required.');
    return;
  }

  setIsStarting(true);

  try {
    const response = await createInspection({
      registration_number: formData.vehicleNumber.trim().toUpperCase(),
      model: formData.vehicleName.trim(),
      owner_name: formData.ownerName.trim(),
      fuel_type: formData.fuelType,
      location: formData.location.trim(),
      device_id: 'SEIK-001',
      operator_id: 'OPR-001',
    });

    if (!response.success || !response.inspection_id) {
      throw new Error(
        'Backend did not return a valid inspection ID.'
      );
    }

    const config = await getApplicationConfig();

    if (config.demo_mode) {
      await runDemoInspection(response.inspection_id);
    }

    navigate(
      `/inspection/running?inspectionId=${encodeURIComponent(
        response.inspection_id
      )}`
    );
  } catch (err: any) {
    console.error('Failed to create inspection:', err);

    let message = 'Unable to create inspection.';

    if (err?.response?.data?.detail) {
      if (typeof err.response.data.detail === 'string') {
        message = err.response.data.detail;
      } else {
        message = 'Backend rejected the inspection request.';
      }
    } else if (err?.message) {
      message = err.message;
    }

    setError(message);
  } finally {
    setIsStarting(false);
  }
};

  return (
    <div className="space-y-6">
      {/* Page Intro */}
      <div>
        <button
          onClick={() => navigate('/dashboard')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Dashboard
        </button>

        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
            <Car className="w-5 h-5 text-blue-600" />
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Start New Inspection
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Enter the vehicle details before starting the emission inspection.
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Vehicle Details Form */}
        <div className="lg:col-span-2">
          <form
            onSubmit={handleStartInspection}
            className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden"
          >
            {/* Card Header */}
            <div className="px-5 py-4 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-900">
                Vehicle Details
              </h3>

              <p className="text-[11px] text-slate-500 mt-1">
                Provide the basic information required for this inspection.
              </p>
            </div>

            {/* Error */}
            {error && (
              <div className="mx-5 mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />

                  <p className="text-xs font-medium text-rose-700">
                    {error}
                  </p>
                </div>
              </div>
            )}

            {/* Fields */}
            <div className="p-5 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Vehicle Number */}
                <div>
                  <label
                    htmlFor="vehicleNumber"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Vehicle Registration Number
                    <span className="text-rose-500 ml-1">*</span>
                  </label>

                  <div className="relative">
                    <Car className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />

                    <input
                      id="vehicleNumber"
                      name="vehicleNumber"
                      type="text"
                      value={formData.vehicleNumber}
                      onChange={handleChange}
                      placeholder="e.g. TS09AB1234"
                      required
                      disabled={isStarting}
                      className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all uppercase disabled:bg-slate-50 disabled:cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Vehicle Name */}
                <div>
                  <label
                    htmlFor="vehicleName"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Vehicle / Model
                    <span className="text-rose-500 ml-1">*</span>
                  </label>

                  <input
                    id="vehicleName"
                    name="vehicleName"
                    type="text"
                    value={formData.vehicleName}
                    onChange={handleChange}
                    placeholder="e.g. Maruti Swift"
                    required
                    disabled={isStarting}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all disabled:bg-slate-50 disabled:cursor-not-allowed"
                  />
                </div>

                {/* Owner */}
                <div>
                  <label
                    htmlFor="ownerName"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Owner / Customer Name
                  </label>

                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />

                    <input
                      id="ownerName"
                      name="ownerName"
                      type="text"
                      value={formData.ownerName}
                      onChange={handleChange}
                      placeholder="Enter customer name"
                      disabled={isStarting}
                      className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all disabled:bg-slate-50 disabled:cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Fuel */}
                <div>
                  <label
                    htmlFor="fuelType"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Fuel Type
                    <span className="text-rose-500 ml-1">*</span>
                  </label>

                  <div className="relative">
                    <Fuel className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />

                    <select
                      id="fuelType"
                      name="fuelType"
                      value={formData.fuelType}
                      onChange={handleChange}
                      required
                      disabled={isStarting}
                      className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all appearance-none disabled:bg-slate-50 disabled:cursor-not-allowed"
                    >
                      <option value="Petrol">Petrol</option>
                      <option value="Diesel">Diesel</option>
                      <option value="CNG">CNG</option>
                      <option value="LPG">LPG</option>
                      <option value="Electric">Electric</option>
                    </select>
                  </div>
                </div>

                {/* Location */}
                <div className="md:col-span-2">
                  <label
                    htmlFor="location"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Inspection Location
                    <span className="text-rose-500 ml-1">*</span>
                  </label>

                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />

                    <input
                      id="location"
                      name="location"
                      type="text"
                      value={formData.location}
                      onChange={handleChange}
                      placeholder="Enter inspection location"
                      required
                      disabled={isStarting}
                      className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all disabled:bg-slate-50 disabled:cursor-not-allowed"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-4 bg-slate-50 border-t border-slate-200 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className="text-[10px] text-slate-500">
                Fields marked with <span className="text-rose-500">*</span> are
                required.
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  disabled={isStarting}
                  className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isStarting}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 active:bg-blue-800 transition-colors shadow-sm disabled:bg-blue-400 disabled:cursor-not-allowed"
                >
                  {isStarting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Starting...
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      Start Inspection
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Inspection Information */}
        <div className="space-y-4">
          {/* Device Card */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-900">
                Inspection Device
              </h3>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-900">
                    SEIK-001
                  </p>

                  <p className="text-[10px] text-emerald-600 font-medium">
                    Ready for Inspection
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">
                    Controller
                  </span>

                  <span className="text-[11px] font-semibold text-slate-800">
                    ESP32
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">
                    Sensor
                  </span>

                  <span className="text-[11px] font-semibold text-slate-800">
                    MQ-7
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">
                    Standard Samples
                  </span>

                  <span className="text-[11px] font-semibold text-slate-800">
                    20
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Process Card */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-900">
                Inspection Process
              </h3>
            </div>

            <div className="p-5 space-y-4">
              {[
                'Vehicle details are recorded',
                'Inspection device starts automatically',
                '20 sensor samples are collected',
                'Backend processes the readings',
                'Inspection result and report are generated',
              ].map((step, index) => (
                <div key={step} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center text-[10px] font-bold shrink-0">
                    {index + 1}
                  </div>

                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {step}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Prototype Notice */}
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-start gap-2.5">
              <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />

              <div>
                <p className="text-xs font-bold text-amber-900">
                  Prototype Inspection
                </p>

                <p className="text-[10px] text-amber-800 mt-1 leading-relaxed">
                  This system provides a model-based prototype inspection
                  result and is not a statutory PUC certificate.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewInspection;
