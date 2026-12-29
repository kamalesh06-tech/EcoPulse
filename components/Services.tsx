import React, { useMemo, useState } from 'react';
import { tr } from '../i18n';
import { LanguageCode } from '../types';
import { translations } from '../translations';

const TRUCK_DATA = [
  { id: '1', area: 'Mumbai - Dadar', morning: '07:30 AM', evening: '06:00 PM', type: 'General waste' },
  { id: '2', area: 'Delhi - Rohini', morning: '08:15 AM', evening: '07:00 PM', type: 'General waste' },
  { id: '3', area: 'Bengaluru - Indiranagar', morning: '06:45 AM', evening: '05:30 PM', type: 'Dry & recyclable waste' },
  { id: '4', area: 'Chennai - Adyar', morning: '09:00 AM', evening: '08:00 PM', type: 'General waste' },
  { id: '5', area: 'Hyderabad - Hitech City', morning: '07:00 AM', evening: '06:30 PM', type: 'Dry & recyclable waste' }
];

interface ServicesProps { lang: LanguageCode; }

const Services: React.FC<ServicesProps> = ({ lang }) => {
  const t = translations[lang] || translations.en;
  const [query, setQuery] = useState('');
  const [shift, setShift] = useState<'all' | 'morning' | 'evening'>('all');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [coords, setCoords] = useState<{lat:number;lng:number;accuracy:number} | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState('');

  const filtered = useMemo(() => TRUCK_DATA.filter(item =>
    item.area.toLowerCase().includes(query.toLowerCase()) &&
    (shift === 'all' || shift === 'morning' || shift === 'evening')
  ), [query, shift]);

  const locateMe = () => {
    if (!navigator.geolocation) { setLocationMessage('GPS is not supported by this browser.'); return; }
    setLocating(true); setLocationMessage('');
    navigator.geolocation.getCurrentPosition(position => {
      setCoords({lat: position.coords.latitude, lng: position.coords.longitude, accuracy: position.coords.accuracy});
      setLocationMessage(position.coords.accuracy > 100 ? 'GPS signal is approximate. Try again outdoors for a more accurate pin.' : 'Your device location was captured.');
      setLocating(false);
    }, error => {
      setLocationMessage(error.code === error.PERMISSION_DENIED ? 'Location permission denied. Allow location access in browser settings.' : 'Could not get GPS fix. Turn on device location and try again.');
      setLocating(false);
    }, {enableHighAccuracy:true, timeout:25000, maximumAge:0});
  };

  const mapUrl = coords ? `https://www.openstreetmap.org/?mlat=${coords.lat}&mlon=${coords.lng}#map=16/${coords.lat}/${coords.lng}` : 'https://www.openstreetmap.org/';
  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-500">
      <section className="rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-800 to-emerald-900 p-7 md:p-10 text-white relative overflow-hidden">
        <div className="absolute -right-8 -bottom-24 w-72 h-72 rounded-full border-[36px] border-white/10" />
        <div className="relative max-w-3xl">
          <span className="text-xs uppercase tracking-[0.2em] font-bold text-emerald-300">Collection network</span>
          <h1 className="text-3xl md:text-5xl font-black mt-3">{t.truckSchedules}</h1>
          <p className="mt-3 text-slate-200 max-w-2xl">Find the sample collection schedule for an area, or capture your device's GPS pin to verify where you are.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={locateMe} disabled={locating} className="rounded-xl bg-lime-300 text-slate-950 px-5 py-3 font-extrabold disabled:opacity-60"><i className="fas fa-location-crosshairs mr-2" />{locating ? 'Getting GPS…' : 'Find my location'}</button>
            {coords && <a href={mapUrl} target="_blank" rel="noreferrer" className="rounded-xl border border-white/30 px-5 py-3 font-bold hover:bg-white/10">Open my pin on map <i className="fas fa-arrow-up-right-from-square ml-2" /></a>}
          </div>
          {locationMessage && <p className="mt-3 text-sm text-emerald-100">{locationMessage}</p>}
          {coords && <p className="mt-2 text-xs text-slate-300 font-mono">{coords.lat.toFixed(6)}, {coords.lng.toFixed(6)} • accuracy ±{Math.round(coords.accuracy)} m</p>}
        </div>
      </section>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex gap-3 text-amber-900">
        <i className="fas fa-circle-info mt-0.5" />
        <div><p className="font-extrabold text-sm">Demo schedule — not live truck tracking</p><p className="text-xs mt-1">These example routes and times are illustrative only. EcoPulse is not connected to municipal vehicle GPS or dispatch systems, so no live truck position or arrival estimate is available.</p></div>
      </div>

      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div><h2 className="text-2xl font-black text-gray-900">Find an area schedule</h2><p className="text-sm text-gray-500 mt-1">Search the sample areas below.</p></div>
          <span className="text-sm font-bold text-gray-500">{filtered.length} areas</span>
        </div>
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search city or locality…" className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-emerald-500" />
        <div className="flex flex-wrap gap-2">
          {(['all','morning','evening'] as const).map(value => <button key={value} onClick={() => setShift(value)} className={`rounded-full px-4 py-2 text-sm font-bold ${shift === value ? 'bg-emerald-700 text-white' : 'bg-white border border-gray-200 text-gray-600'}`}>{value === 'all' ? 'All shifts' : value === 'morning' ? 'Morning collection' : 'Evening collection'}</button>)}
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map(item => <article key={item.id} className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-3"><div><span className="text-xs font-bold uppercase tracking-wider text-emerald-700">{item.type}</span><h3 className="text-xl font-black text-gray-900 mt-1">{item.area}</h3></div><span className="rounded-xl bg-emerald-50 p-3 text-emerald-700"><i className="fas fa-truck" /></span></div>
          <div className="grid grid-cols-2 gap-3 mt-5">
            <div className={`rounded-xl p-3 ${shift === 'evening' ? 'bg-gray-50 opacity-60' : 'bg-amber-50'}`}><p className="text-xs text-gray-500 font-bold">Morning</p><p className="font-black text-gray-900 mt-1">{item.morning}</p></div>
            <div className={`rounded-xl p-3 ${shift === 'morning' ? 'bg-gray-50 opacity-60' : 'bg-indigo-50'}`}><p className="text-xs text-gray-500 font-bold">Evening</p><p className="font-black text-gray-900 mt-1">{item.evening}</p></div>
          </div>
          <button onClick={() => setExpanded(expanded === item.id ? null : item.id)} className="mt-4 text-sm font-extrabold text-emerald-700">{expanded === item.id ? 'Hide details' : 'Collection guidance'} <i className={`fas ${expanded === item.id ? 'fa-chevron-up' : 'fa-chevron-down'} ml-1`} /></button>
          {expanded === item.id && <div className="mt-3 rounded-xl bg-gray-50 p-4 text-sm text-gray-600"><p>Keep waste separated by type and place it at your designated collection point shortly before the published sample window.</p><p className="mt-2 text-xs text-gray-400">Confirm actual timings with your local municipality. These times are demonstration data.</p></div>}
        </article>)}
      </div>
      {!filtered.length && <div className="rounded-2xl bg-white border border-dashed border-gray-300 p-10 text-center"><p className="font-bold text-gray-800">No sample schedule matches that search.</p><button onClick={() => setQuery('')} className="mt-3 text-emerald-700 font-bold">Clear search</button></div>}
      <p className="text-xs text-gray-400 text-center">Location is read only after you press the GPS button. It is not sent to a server by this page.</p>
    </div>
  );
};

export default Services;
