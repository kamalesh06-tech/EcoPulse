import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LanguageCode, TreasureItem, TreasureClaim, User } from '../types';
import { dbService } from '../services/dbService';

const CATEGORIES = ['All','Furniture','Electronics','Lifestyle','Books','Household','Community'];
interface Props { lang: LanguageCode; currentUser: User; }
const CommunityTreasures: React.FC<Props> = ({ currentUser }) => {
  const [items,setItems] = useState<TreasureItem[]>([]);
  const [claims,setClaims] = useState<TreasureClaim[]>([]);
  const [loading,setLoading] = useState(true);
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');
  const [query,setQuery] = useState('');
  const [category,setCategory] = useState('All');
  const [availableOnly,setAvailableOnly] = useState(true);
  const [showPost,setShowPost] = useState(false);
  const [selected,setSelected] = useState<TreasureItem|null>(null);
  const [title,setTitle] = useState('');
  const [description,setDescription] = useState('');
  const [newCategory,setNewCategory] = useState('Household');
  const [locality,setLocality] = useState('');
  const [photo,setPhoto] = useState<File|null>(null);
  const [preview,setPreview] = useState('');
  const [collectionDrafts,setCollectionDrafts] = useState<Record<string,{location:string;notes:string;status:string}>>({});
  const fileRef=useRef<HTMLInputElement>(null);

  const reload = async () => {
    setError('');
    const [nextItems,nextClaims] = await Promise.all([dbService.listTreasures(),dbService.getMyClaims()]);
    setItems(nextItems); setClaims(nextClaims);
    setCollectionDrafts(prev => {
      const next={...prev};
      nextClaims.forEach(c => { if(!next[c.id]) next[c.id]={location:c.collectionLocation||'',notes:c.collectionNotes||'',status:c.status}; });
      return next;
    });
  };
  useEffect(()=>{ let alive=true; Promise.all([dbService.listTreasures(),dbService.getMyClaims()]).then(([a,b])=>{if(alive){setItems(a);setClaims(b);}}).catch(e=>{if(alive)setError(e instanceof Error?e.message:'Unable to load community listings.');}).finally(()=>{if(alive)setLoading(false);}); return ()=>{alive=false;}; },[]);

  const filtered=useMemo(()=>items.filter(item=>{
    const text=(item.title+' '+item.description+' '+item.location).toLowerCase();
    return (category==='All'||item.category===category)&&text.includes(query.toLowerCase())&&(!availableOnly||!item.isClaimed);
  }),[items,category,query,availableOnly]);

  const choosePhoto=(file?:File)=>{
    if(preview) URL.revokeObjectURL(preview);
    setPhoto(file||null); setPreview(file?URL.createObjectURL(file):'');
  };
  const publish=async()=>{
    if(!title.trim()||!description.trim()||!locality.trim()||!photo)return;
    setSaving(true);setError('');setNotice('');
    try{
      await dbService.createTreasure({title,description,category:newCategory,locality,file:photo});
      setTitle('');setDescription('');setLocality('');choosePhoto(undefined);setShowPost(false);
      await reload();setNotice('Your item is now published and saved to your account.');
    }catch(e){setError(e instanceof Error?e.message:'Could not publish this item.');}
    finally{setSaving(false);}
  };
  const claim=async(item:TreasureItem)=>{
    setSaving(true);setError('');setNotice('');
    try{await dbService.claimTreasure(item.id);await reload();setSelected(null);setNotice('Claim request saved. Check My claims for collection details.');}
    catch(e){setError(e instanceof Error?e.message:'Could not claim this item.');}
    finally{setSaving(false);}
  };
  const saveCollection=async(claimItem:TreasureClaim)=>{
    const draft=collectionDrafts[claimItem.id];if(!draft)return;
    setSaving(true);setError('');
    try{await dbService.updateClaimCollection(claimItem.id,draft.status,draft.location,draft.notes);await reload();setNotice('Collection details saved for both people in this claim.');}
    catch(e){setError(e instanceof Error?e.message:'Could not save collection details.');}
    finally{setSaving(false);}
  };
  const myClaims=claims.filter(c=>c.claimantId===currentUser.id);
  const incomingClaims=claims.filter(c=>c.ownerId===currentUser.id);

  return <div className="space-y-8 pb-16">
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-800 to-teal-700 p-7 md:p-10 text-white">
      <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full border-[32px] border-white/10"/>
      <div className="relative max-w-3xl"><span className="text-xs font-bold uppercase tracking-[.2em] text-emerald-200">Reuse · Share · Reduce waste</span><h1 className="mt-3 text-3xl md:text-5xl font-black">Community Treasures</h1><p className="mt-3 max-w-2xl text-emerald-50/90">Give useful items a second life. Listings are stored in your EcoPulse account and remain available after refresh and sign-in.</p><button onClick={()=>setShowPost(true)} className="mt-6 rounded-xl bg-lime-300 px-5 py-3 font-extrabold text-emerald-950 hover:bg-lime-200"><i className="fas fa-plus-circle mr-2"/>Share an item</button></div>
    </section>
    {error&&<p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
    {notice&&<p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</p>}
    <div className="grid gap-3 sm:grid-cols-3"><div className="rounded-2xl border bg-white p-4"><p className="text-xs font-semibold text-gray-500">Available listings</p><p className="mt-1 text-2xl font-black">{items.filter(x=>!x.isClaimed).length}</p></div><div className="rounded-2xl border bg-white p-4"><p className="text-xs font-semibold text-gray-500">Items you claimed</p><p className="mt-1 text-2xl font-black text-emerald-700">{myClaims.length}</p></div><div className="rounded-2xl border bg-white p-4"><p className="text-xs font-semibold text-gray-500">Claims on your listings</p><p className="mt-1 text-2xl font-black">{incomingClaims.length}</p></div></div>

    <section className="space-y-4">
      <div><h2 className="text-2xl font-black text-slate-900">Browse by category</h2><p className="mt-1 text-sm text-slate-500">Explore the kinds of useful items neighbours can share. Photos are category inspiration; only member-submitted listings below can be claimed.</p></div>
      <div className="grid gap-4 sm:grid-cols-3">
        <button type="button" onClick={()=>{setCategory('Furniture');setAvailableOnly(false);setQuery('');}} className="group overflow-hidden rounded-2xl border border-slate-100 bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
          <div className="relative h-40 overflow-hidden"><img src="https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&q=80&w=800" alt="Wooden study table and furniture" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/><span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-extrabold text-emerald-800">Furniture</span></div>
          <div className="p-4"><h3 className="font-extrabold text-slate-900">Give furniture a second life</h3><p className="mt-1 text-sm text-slate-500">Tables, chairs and useful home pieces.</p></div>
        </button>
        <button type="button" onClick={()=>{setCategory('Electronics');setAvailableOnly(false);setQuery('');}} className="group overflow-hidden rounded-2xl border border-slate-100 bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
          <div className="relative h-40 overflow-hidden"><img src="https://images.unsplash.com/photo-1563214159-f79361625419?auto=format&fit=crop&q=80&w=800" alt="Vintage electronic radio" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/><span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-extrabold text-emerald-800">Electronics</span></div>
          <div className="p-4"><h3 className="font-extrabold text-slate-900">Pass on working electronics</h3><p className="mt-1 text-sm text-slate-500">Devices and accessories someone can reuse.</p></div>
        </button>
        <button type="button" onClick={()=>{setCategory('Lifestyle');setAvailableOnly(false);setQuery('');}} className="group overflow-hidden rounded-2xl border border-slate-100 bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
          <div className="relative h-40 overflow-hidden"><img src="https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&q=80&w=800" alt="Reusable bicycle" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/><span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-extrabold text-emerald-800">Lifestyle</span></div>
          <div className="p-4"><h3 className="font-extrabold text-slate-900">Share everyday essentials</h3><p className="mt-1 text-sm text-slate-500">Bicycles and other items ready for reuse.</p></div>
        </button>
      </div>
    </section>

    <section className="space-y-4"><div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-2xl font-black text-slate-900">Explore community items</h2><p className="mt-1 text-sm text-slate-500">Search listings and filter by category.</p></div><label className="flex items-center gap-2 text-sm font-semibold text-slate-600"><input type="checkbox" checked={availableOnly} onChange={e=>setAvailableOnly(e.target.checked)} className="accent-emerald-700"/>Available only</label></div>
      <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search item, description or locality…" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-600"/>
      <div className="flex flex-wrap gap-2">{CATEGORIES.map(c=><button key={c} onClick={()=>setCategory(c)} className={`rounded-full px-4 py-2 text-sm font-bold ${category===c?'bg-emerald-800 text-white':'border border-slate-200 bg-white text-slate-600'}`}>{c}</button>)}</div>
    </section>
    {loading?<div className="rounded-2xl bg-white p-12 text-center text-slate-500"><i className="fas fa-spinner animate-spin mr-2"/>Loading listings…</div>:
      filtered.length?<div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{filtered.map(item=><article key={item.id} className="flex flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
        <button onClick={()=>setSelected(item)} className="relative h-52 bg-slate-100 text-left">{item.imageUrl?<img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover"/>:<div className="flex h-full items-center justify-center text-5xl text-slate-300"><i className={item.category==='Electronics'?'fas fa-laptop':'fas fa-box-open'}/></div>}<span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-extrabold text-emerald-800">{item.category}</span>{item.isClaimed&&<span className="absolute right-3 top-3 rounded-full bg-slate-900/85 px-3 py-1.5 text-xs font-bold text-white">Claimed</span>}</button>
        <div className="flex flex-1 flex-col p-5"><div className="flex items-start justify-between gap-2"><h3 className="text-lg font-black text-slate-900">{item.title}</h3><span className="shrink-0 text-xs text-slate-400">{item.donorName}</span></div><p className="mt-2 line-clamp-2 text-sm text-slate-500">{item.description}</p><p className="mt-4 text-xs text-slate-500"><i className="fas fa-map-marker-alt mr-2 text-emerald-700"/>{item.location}</p><button onClick={()=>setSelected(item)} className="mt-5 w-full rounded-xl bg-emerald-50 py-3 text-sm font-extrabold text-emerald-800 hover:bg-emerald-700 hover:text-white">View details</button></div>
      </article>)}</div>:<div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center"><i className="fas fa-search text-3xl text-slate-300"/><p className="mt-3 font-bold text-slate-800">No matching items found</p><button onClick={()=>{setQuery('');setCategory('All');setAvailableOnly(false);}} className="mt-3 text-sm font-bold text-emerald-700">Clear filters</button></div>}

    <section className="space-y-4"><div><h2 className="text-2xl font-black">My claims</h2><p className="mt-1 text-sm text-slate-500">Collection information shared between you and the item owner.</p></div>{myClaims.length?myClaims.map(c=><div key={c.id} className="rounded-2xl border bg-white p-5"><div className="flex flex-wrap justify-between gap-2"><h3 className="font-extrabold">{c.treasureTitle}</h3><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">{c.status.replaceAll('_',' ')}</span></div><p className="mt-2 text-sm text-slate-500">Listing locality: {c.treasureLocality}</p><p className="mt-2 text-sm"><b>Collection point:</b> {c.collectionLocation||'Waiting for the owner to confirm the collection point.'}</p>{c.collectionNotes&&<p className="mt-1 text-sm text-slate-600">{c.collectionNotes}</p>}</div>):<p className="rounded-2xl bg-white p-6 text-sm text-slate-500">You have not claimed any items yet.</p>}</section>

    <section className="space-y-4"><div><h2 className="text-2xl font-black">Claims on my listings</h2><p className="mt-1 text-sm text-slate-500">Confirm a safe public collection point. Avoid sharing your home address.</p></div>{incomingClaims.length?incomingClaims.map(c=>{const d=collectionDrafts[c.id]||{location:c.collectionLocation||'',notes:c.collectionNotes||'',status:c.status};return <div key={c.id} className="rounded-2xl border bg-white p-5"><div className="flex flex-wrap justify-between gap-2"><h3 className="font-extrabold">{c.treasureTitle}</h3><span className="text-xs font-bold text-slate-500">{c.status.replaceAll('_',' ')}</span></div><label className="mt-4 block text-xs font-bold text-slate-500">Collection point / public meeting place</label><input value={d.location} onChange={e=>setCollectionDrafts(p=>({...p,[c.id]:{...d,location:e.target.value}}))} placeholder="e.g. Main library entrance, locality" className="mt-1 w-full rounded-xl border px-3 py-2"/><label className="mt-3 block text-xs font-bold text-slate-500">Instructions (optional)</label><textarea value={d.notes} onChange={e=>setCollectionDrafts(p=>({...p,[c.id]:{...d,notes:e.target.value}}))} rows={2} className="mt-1 w-full rounded-xl border px-3 py-2"/><div className="mt-3 flex flex-wrap gap-2"><select value={d.status} onChange={e=>setCollectionDrafts(p=>({...p,[c.id]:{...d,status:e.target.value}}))} className="rounded-xl border px-3 py-2 text-sm"><option value="pending">Pending</option><option value="accepted">Accepted</option><option value="ready_for_collection">Ready for collection</option><option value="completed">Completed</option></select><button disabled={saving} onClick={()=>saveCollection(c)} className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">Save collection details</button></div></div>;}):<p className="rounded-2xl bg-white p-6 text-sm text-slate-500">No one has claimed your listings yet.</p>}</section>

    {selected&&<div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4" onClick={()=>setSelected(null)}><div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white shadow-2xl" onClick={e=>e.stopPropagation()}><div className="flex h-56 items-center justify-center bg-slate-100">{selected.imageUrl?<img src={selected.imageUrl} alt={selected.title} className="h-full w-full object-cover"/>:<i className="fas fa-box-open text-5xl text-slate-300"/>}</div><div className="space-y-3 p-6"><div className="flex justify-between gap-3"><h3 className="text-2xl font-black">{selected.title}</h3><button onClick={()=>setSelected(null)} aria-label="Close"><i className="fas fa-times"/></button></div><p className="text-sm text-slate-600">{selected.description}</p><p className="text-sm text-slate-500"><i className="fas fa-map-marker-alt mr-2 text-emerald-700"/>{selected.location}</p><p className="text-xs text-slate-400">Shared by {selected.donorName}</p>{selected.ownerId===currentUser.id?<p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">This is your listing. Manage incoming claims in the section below.</p>:<button disabled={saving||selected.isClaimed} onClick={()=>claim(selected)} className="w-full rounded-xl bg-emerald-700 py-3 font-extrabold text-white disabled:bg-slate-300">{saving?'Saving…':selected.isClaimed?'Already claimed':'Claim this item'}</button>}</div></div></div>}

    {showPost&&<div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4" onClick={()=>setShowPost(false)}><div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6" onClick={e=>e.stopPropagation()}><div className="mb-5 flex justify-between"><h3 className="text-2xl font-black">Share a treasure</h3><button onClick={()=>setShowPost(false)} aria-label="Close"><i className="fas fa-times"/></button></div><div className="space-y-4"><button type="button" onClick={()=>fileRef.current?.click()} className="flex h-44 w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed bg-emerald-50 text-emerald-700">{preview?<img src={preview} alt="Selected item" className="h-full w-full object-cover"/>:<span><i className="fas fa-camera mr-2"/>Upload a real item photo</span>}</button><input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e=>choosePhoto(e.target.files?.[0])}/><input value={title} onChange={e=>setTitle(e.target.value)} maxLength={80} placeholder="Item name" className="w-full rounded-xl border px-4 py-3"/><textarea value={description} onChange={e=>setDescription(e.target.value)} maxLength={1000} rows={3} placeholder="Condition and useful details" className="w-full rounded-xl border px-4 py-3"/><select value={newCategory} onChange={e=>setNewCategory(e.target.value)} className="w-full rounded-xl border bg-white px-4 py-3">{CATEGORIES.filter(x=>x!=='All').map(x=><option key={x}>{x}</option>)}</select><input value={locality} onChange={e=>setLocality(e.target.value)} maxLength={120} placeholder="Area / locality (not your home address)" className="w-full rounded-xl border px-4 py-3"/><button disabled={saving||!title.trim()||!description.trim()||!locality.trim()||!photo} onClick={publish} className="w-full rounded-xl bg-emerald-700 py-3 font-extrabold text-white disabled:opacity-40">{saving?'Publishing…':'Publish listing'}</button><p className="text-xs text-slate-400">Images up to 5 MB. Use a general locality; exact home addresses are not displayed.</p></div></div></div>}
  </div>;
};
export default CommunityTreasures;
