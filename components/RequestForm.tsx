
import { tr } from '../i18n';
import React, { useState, useRef } from 'react';
import { WasteCategory, PickupRequest, FormStep, LanguageCode } from '../types';
import { geminiService } from '../services/geminiService';
import { shrinkImage } from '../services/image';
import { translations } from '../translations';

interface RequestFormProps {
  onSubmit: (request: PickupRequest) => Promise<boolean>;
  onCancel: () => void;
  lang: LanguageCode;
}

const RequestForm: React.FC<RequestFormProps> = ({ onSubmit, onCancel, lang }) => {
  const t = translations[lang] || translations['en'];
  const [step, setStep] = useState<FormStep>(1);
  const [formData, setFormData] = useState<Partial<PickupRequest>>({
    category: WasteCategory.GENERAL,
    address: '',
    instructions: '',
    imageUrl: '',
    reminderEnabled: true,
    location: undefined
  });
  
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<{ objectName: string; wasteType: string; hazardLevel: string; action: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);
  const [latitudeInput, setLatitudeInput] = useState('');
  const [longitudeInput, setLongitudeInput] = useState('');
  const [ticketDetails, setTicketDetails] = useState<{ id: string, time: string, address: string, date: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setErrors(prev => ({ ...prev, address: "Your browser does not support GPS location." }));
      return;
    }

    setIsLocating(true);
    setErrors(prev => ({ ...prev, address: "" }));
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        const coordinates = { lat: latitude, lng: longitude };
        const coordinateLabel = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
        setGpsAccuracy(accuracy);
        setLatitudeInput(latitude.toFixed(6));
        setLongitudeInput(longitude.toFixed(6));
        setFormData(prev => ({ ...prev, location: coordinates, address: coordinateLabel }));

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=18`,
            { headers: { "Accept-Language": lang === "ta" ? "ta,en" : lang } }
          );
          if (!response.ok) throw new Error("Address lookup unavailable");
          const data = await response.json();
          const displayName = typeof data.display_name === "string" ? data.display_name : coordinateLabel;
          setFormData(prev => ({ ...prev, location: coordinates, address: displayName }));
        } catch {
          // Keep the precise GPS coordinates even when reverse-geocoding is unavailable.
        } finally {
          setIsLocating(false);
        }

        if (accuracy > 100) {
          setErrors(prev => ({ ...prev, address: `GPS accuracy is about ${Math.round(accuracy)} m. Move outdoors or near a window and try again, or edit the address manually.` }));
        }
      },
      (error) => {
        const message = error.code === error.PERMISSION_DENIED
          ? "Location permission was denied. Allow location access in your browser and try again."
          : error.code === error.POSITION_UNAVAILABLE
            ? "Your device could not determine its location. Turn on device location and try again."
            : "GPS took too long. Move outdoors and try again.";
        setErrors(prev => ({ ...prev, address: message }));
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 25000, maximumAge: 0 }
    );
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    let base64: string;
    try {
      base64 = await shrinkImage(file);
    } catch {
      setErrors(prev => ({ ...prev, photo: 'That file could not be read. Try a JPEG or PNG photo.' }));
      return;
    }
    setErrors(prev => ({ ...prev, photo: '' }));
    setScanResult(null);
    setFormData(prev => ({ ...prev, imageUrl: base64 }));
      setIsScanning(true);
      try {
        const result = await geminiService.analyzeWasteImage(base64, lang);
        setScanResult(result);
        
        setFormData(prev => ({ ...prev, objectName: result.wasteType === 'Unidentified' ? '' : result.objectName }));

        if (result.wasteType.toLowerCase().includes('electronic') || result.wasteType.toLowerCase().includes('e-waste')) {
          setFormData(prev => ({ ...prev, category: WasteCategory.ELECTRONIC }));
        } else if (result.hazardLevel.toLowerCase() === 'high') {
          setFormData(prev => ({ ...prev, category: WasteCategory.HAZARDOUS }));
        } else if (result.wasteType.toLowerCase().includes('bulky') || result.wasteType.toLowerCase().includes('furniture')) {
          setFormData(prev => ({ ...prev, category: WasteCategory.BULKY }));
        }
      } finally {
        setIsScanning(false);
      }
  };

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.address?.trim()) newErrors.address = "Pickup address is required.";
    if (!formData.imageUrl) newErrors.photo = "Please upload a photo of the waste.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) setStep(2);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setErrors({});
    try {
      const result = await geminiService.processRequest(formData, lang);
      const ticketId = `SNAP-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      const newRequest: PickupRequest = {
        ...(formData as PickupRequest),
        id: ticketId,
        status: 'Pending',
        submittedAt: new Date().toISOString(),
        estimatedTime: result.estimatedTime,
        reminderEnabled: Boolean(formData.reminderEnabled)
      };
      await onSubmit(newRequest);
      setTicketDetails({
        id: ticketId,
        time: result.estimatedTime,
        address: formData.address || 'N/A',
        date: new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })
      });
      setStep(3);
    } catch (error) {
      setErrors({ submit: error instanceof Error ? error.message : 'Could not save your request. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (step === 3 && ticketDetails) {
    return (
      <div className="bg-white rounded-[2.5rem] shadow-2xl p-6 md:p-10 border border-gray-100 text-center animate-in fade-in zoom-in duration-500 max-w-md mx-auto">
        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-emerald-50">
          <i className="fas fa-check-circle text-3xl"></i>
        </div>
        <h2 className="text-3xl font-black text-gray-900 mb-2">{t.accepted}</h2>
        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-6">{ticketDetails.date}</p>
        
        <div className="bg-emerald-50 rounded-[2rem] p-6 text-left border border-emerald-100 mb-8 space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-emerald-200/50">
            <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{tr(lang, "Ticket ID")}</span>
            <span className="font-mono font-bold text-gray-900">{ticketDetails.id}</span>
          </div>
          <div className="flex justify-between items-center pb-3 border-b border-emerald-200/50">
            <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{tr(lang, "Arrival Window")}</span>
            <span className="font-black text-gray-900 text-right text-sm">{ticketDetails.time}</span>
          </div>
          <div className="pt-2">
            <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1 block">{tr(lang, "Pickup Address")}</span>
            <div className="text-[11px] font-bold text-gray-900 leading-relaxed bg-white/50 p-3 rounded-xl border border-emerald-100/50 flex gap-3 overflow-hidden">
              <i className="fas fa-map-marker-alt text-emerald-500 mt-0.5 shrink-0"></i>
              <span className="break-words">{ticketDetails.address}</span>
            </div>
          </div>
          {formData.reminderEnabled && (
            <div className="flex items-center gap-2 text-emerald-700 bg-white/70 px-3 py-2 rounded-xl border border-emerald-200">
              <i className="fas fa-bell animate-bounce text-xs"></i>
              <span className="text-[10px] font-black uppercase tracking-widest">Reminder saved (demo only)</span>
            </div>
          )}
        </div>
        <button onClick={onCancel} className="w-full bg-emerald-500 text-white font-black py-5 rounded-[2rem] shadow-xl shadow-emerald-100 hover:bg-emerald-600 transition-all">
          {t.home}
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 overflow-hidden max-w-2xl mx-auto">
      <div className="flex h-1.5 bg-gray-100">
        <div className={`h-full bg-emerald-500 transition-all duration-500 ${step === 1 ? 'w-1/2' : 'w-full'}`}></div>
      </div>

      <div className="p-6 md:p-10">
        <div className="flex justify-between items-start mb-8">
          <div>
            <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Step {step} of 2</span>
            <h2 className="text-2xl md:text-3xl font-black text-gray-900">{step === 1 ? tr(lang, "Identify & Locate") : tr(lang, "Final Verification")}</h2>
          </div>
          <button onClick={onCancel} className="text-gray-400 hover:text-gray-900 p-2">
            <i className="fas fa-times text-xl"></i>
          </button>
        </div>

        {step === 1 ? (
          <div className="space-y-6">
            <div className="relative">
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">{t.uploadPhoto}</label>
              {!formData.imageUrl ? (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-4 border-dashed rounded-[2rem] p-10 flex flex-col items-center justify-center cursor-pointer transition-all ${errors.photo ? 'border-red-200 bg-red-50' : 'border-gray-100 bg-gray-50/50 hover:bg-gray-50'}`}
                >
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-md mb-3">
                    <i className="fas fa-camera text-gray-300 text-xl"></i>
                  </div>
                  <p className="font-black text-gray-900 text-sm">{tr(lang, "Scan Now")}</p>
                  <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-widest">EcoPulse AI identifies objects</p>
                </div>
              ) : (
                <div className="relative group rounded-[2rem] overflow-hidden border-4 border-emerald-500 shadow-xl">
                  <img src={formData.imageUrl} className="w-full h-56 object-cover" alt="Waste" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <button onClick={() => { setFormData({...formData, imageUrl: '', objectName: ''}); setScanResult(null); }} className="bg-white text-red-500 w-12 h-12 rounded-full flex items-center justify-center shadow-lg">
                      <i className="fas fa-trash"></i>
                    </button>
                  </div>
                </div>
              )}
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
              {errors.photo && <p className="text-red-500 text-[10px] mt-2 font-bold uppercase">{tr(lang, errors.photo)}</p>}
            </div>

            {(isScanning || scanResult) && (
              <div className="bg-emerald-50 rounded-[2rem] p-6 border border-emerald-100 animate-in slide-in-from-top-2 duration-300">
                {isScanning ? (
                  <div className="flex items-center gap-4 text-emerald-600">
                    <i className="fas fa-circle-notch animate-spin"></i>
                    <span className="text-xs font-black uppercase tracking-widest">AI Vision Processing...</span>
                  </div>
                ) : scanResult && (
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="min-w-0 pr-4">
                        <div className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">{tr(lang, "AI Identified Object")}</div>
                        <div className="text-lg font-black text-gray-900 truncate">{scanResult.objectName}</div>
                        <div className="text-[10px] text-gray-500 font-bold uppercase tracking-tight">{scanResult.wasteType}</div>
                      </div>
                      <div className={`shrink-0 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 ${
                        scanResult.hazardLevel.toLowerCase().includes('high') ? 'bg-red-100 text-red-600' :
                        scanResult.hazardLevel.toLowerCase().includes('medium') ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'
                      }`}>
                        <i className={scanResult.hazardLevel.toLowerCase().includes('high') ? "fas fa-biohazard" : "fas fa-shield-alt"}></i>
                        {scanResult.hazardLevel} Hazard
                      </div>
                    </div>
                    <div className="bg-white/50 p-3 rounded-xl border border-emerald-100/50">
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-tight italic">Recommended: {tr(lang, scanResult.action)}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-3 ml-1">
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest">{tr(lang, "Pickup Address")}</label>
                <button 
                  onClick={getCurrentLocation} 
                  disabled={isLocating}
                  className={`text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all ${isLocating ? 'bg-emerald-100 text-emerald-600 shadow-inner' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                >
                  {isLocating ? <i className="fas fa-spinner animate-spin"></i> : <i className="fas fa-crosshairs"></i>}
                  {isLocating ? 'Locating...' : t.useLocation}
                </button>
              </div>
              <textarea
                placeholder={t.addressPlaceholder}
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className={`w-full px-5 py-4 rounded-2xl bg-gray-50 border-2 outline-none transition-all font-bold text-gray-900 text-sm ${errors.address ? 'border-red-200 focus:border-red-300' : 'border-transparent focus:border-emerald-500'}`}
                rows={3}
              ></textarea>
              <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-3">
                <div className="flex items-center justify-between gap-2"><span className="text-xs font-bold text-slate-700">Location pin (review and adjust)</span>{formData.location && <button type="button" onClick={() => { setFormData(prev => ({ ...prev, location: undefined })); setGpsAccuracy(null); setLatitudeInput(''); setLongitudeInput(''); }} className="text-xs font-bold text-red-600">Clear pin</button>}</div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-[10px] font-bold text-slate-500">Latitude<input inputMode="decimal" value={latitudeInput} onChange={e => setLatitudeInput(e.target.value)} placeholder="e.g. 10.7905" className="mt-1 w-full rounded-lg border bg-white px-2 py-2 text-xs font-mono"/></label>
                  <label className="text-[10px] font-bold text-slate-500">Longitude<input inputMode="decimal" value={longitudeInput} onChange={e => setLongitudeInput(e.target.value)} placeholder="e.g. 78.7047" className="mt-1 w-full rounded-lg border bg-white px-2 py-2 text-xs font-mono"/></label>
                </div>
                <button type="button" onClick={() => {
                  const lat = Number(latitudeInput); const lng = Number(longitudeInput);
                  if (latitudeInput.trim() && longitudeInput.trim() && Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
                    setFormData(prev => ({ ...prev, location: { lat, lng } })); setGpsAccuracy(null);
                    setErrors(prev => ({ ...prev, address: '' }));
                  } else setErrors(prev => ({ ...prev, address: 'Enter valid latitude and longitude values before setting the pin.' }));
                }} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white">Set / adjust pin</button>
                {formData.location && <div className="text-xs text-emerald-800"><div className="font-bold"><i className="fas fa-location-dot mr-2"/>Coordinates saved: {formData.location.lat.toFixed(6)}, {formData.location.lng.toFixed(6)}</div>{gpsAccuracy !== null && <p className="mt-1">Device-reported accuracy: ±{Math.round(gpsAccuracy)} m. {gpsAccuracy > 100 ? 'This is approximate; adjust the pin manually.' : 'Review the pin before submitting.'}</p>}<a className="mt-2 inline-block font-bold underline" href={`https://www.openstreetmap.org/?mlat=${formData.location.lat}&mlon=${formData.location.lng}#map=18/${formData.location.lat}/${formData.location.lng}`} target="_blank" rel="noreferrer">Verify pin on OpenStreetMap</a></div>}
                <p className="text-[10px] text-slate-500">GPS can be approximate on laptops and indoor Wi-Fi. If the pin is wrong, enter coordinates from the correct map point. EcoPulse will not silently replace your location with a saved college address.</p>
              </div>
              {errors.address && <p className="text-amber-700 text-xs mt-2 font-semibold">{tr(lang, errors.address)}</p>}
            </div>

            <button
              onClick={handleNext}
              disabled={isScanning || isLocating}
              aria-busy={isScanning}
              className="w-full bg-emerald-500 text-white font-black py-5 rounded-[2rem] hover:bg-emerald-600 transition-all flex items-center justify-center gap-3 disabled:opacity-50 shadow-xl shadow-emerald-100"
            >
              {tr(lang, "Next: Verify Details")}
              <i className="fas fa-arrow-right text-xs"></i>
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="bg-gray-50 p-6 rounded-[2rem] border border-gray-100">
              <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <i className="fas fa-check-double text-emerald-500"></i>
                Review Summary
              </h4>
              <div className="space-y-4">
                <div className="flex justify-between items-start gap-4">
                  <span className="text-[11px] font-bold text-gray-400 uppercase shrink-0">{tr(lang, "Item")}</span>
                  <span className="text-sm font-black text-gray-900 text-right">{formData.objectName || formData.category}</span>
                </div>
                <div className="flex justify-between items-start pt-3 border-t border-gray-200/50 gap-4">
                  <span className="text-[11px] font-bold text-gray-400 uppercase shrink-0">{tr(lang, "Risk Level")}</span>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${scanResult?.hazardLevel.toLowerCase().includes('high') ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
                    {scanResult?.hazardLevel || 'Standard'}
                  </span>
                </div>
                <div className="flex justify-between items-start pt-3 border-t border-gray-200/50 gap-4">
                  <span className="text-[11px] font-bold text-gray-400 uppercase shrink-0">{tr(lang, "Address")}</span>
                  <span className="text-[11px] font-bold text-gray-900 text-right break-words">{formData.address}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between bg-emerald-50 p-5 rounded-3xl border border-emerald-100 transition-all hover:bg-emerald-100/50 cursor-pointer" onClick={() => setFormData({...formData, reminderEnabled: !formData.reminderEnabled})}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-emerald-500 shadow-sm">
                  <i className={`fas fa-bell ${formData.reminderEnabled ? 'animate-pulse' : ''}`}></i>
                </div>
                <div>
                  <p className="text-xs font-black text-gray-900 uppercase">{tr(lang, "Live Reminder")}</p>
                  <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-tight">{tr(lang, "Demo only, no alerts sent")}</p>
                </div>
              </div>
              <div className={`w-12 h-6 rounded-full transition-all relative ${formData.reminderEnabled ? 'bg-emerald-500' : 'bg-gray-300'}`}>
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${formData.reminderEnabled ? 'right-1' : 'left-1'}`}></div>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">{tr(lang, "Special Instructions")}</label>
              <textarea
                rows={3}
                placeholder="Gate code, specific placement, etc..."
                value={formData.instructions}
                onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                className="w-full px-5 py-4 rounded-2xl bg-gray-50 border-transparent focus:border-emerald-500 border-2 outline-none transition-all font-bold text-sm"
              ></textarea>
            </div>

            {errors.submit && <p role="alert" className="text-red-600 text-xs font-bold">{tr(lang, errors.submit)}</p>}
            <p className="text-[10px] text-gray-400 font-bold">{tr(lang, "Requests are saved securely to your EcoPulse account. Collection and dispatch times are estimates until confirmed by a municipality.")}</p>

            <div className="flex flex-col md:flex-row gap-4">
              <button onClick={() => setStep(1)} className="order-2 md:order-1 flex-1 bg-gray-100 text-gray-500 font-black py-5 rounded-[2rem] hover:bg-gray-200 transition-all">{tr(lang, "Back")}</button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="order-1 md:order-2 flex-[2] bg-emerald-500 text-white font-black py-5 rounded-[2rem] hover:bg-emerald-600 transition-all flex items-center justify-center gap-3 shadow-xl shadow-emerald-100"
              >
                {isSubmitting ? <i className="fas fa-circle-notch animate-spin"></i> : t.submitRequest}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RequestForm;
