
import React, { useState } from 'react';
import { 
  LayoutDashboard, Users, Package, Shield, Settings, FileText, 
  TrendingUp, AlertTriangle, Search, Ban, DollarSign, CheckCircle, XCircle, 
  Activity, Lock, Save, Landmark, X, Edit, Globe, Image as ImageIcon,
  MessageSquare
} from 'lucide-react';
import { User, Listing, SystemConfig, AuditLog, BankDetails, PayoutRequest, PageContent, Dispute } from '../types';
import { MOCK_AUDIT_LOGS, MOCK_DISPUTES } from '../constants';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area
} from 'recharts';

interface AdminDashboardProps {
  systemConfig: SystemConfig;
  onUpdateConfig: (newConfig: SystemConfig) => void;
  allUsers: User[]; 
  allListings: Listing[];
  payoutRequests?: PayoutRequest[];
  onProcessPayout?: (requestId: string, approved: boolean) => void;
}

// --- SUB-COMPONENTS ---

const KpiCard: React.FC<{title: string, value: string, subtext?: string, icon: React.ElementType, color: string}> = ({ title, value, subtext, icon: Icon, color }) => (
  <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm text-gray-500 font-medium mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-gray-900">{value}</h3>
        {subtext && <p className={`text-xs mt-2 font-semibold ${subtext.startsWith('+') ? 'text-green-600' : 'text-gray-400'}`}>{subtext}</p>}
      </div>
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
  </div>
);

// --- MAIN DASHBOARD ---

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ systemConfig, onUpdateConfig, allUsers, allListings, payoutRequests = [], onProcessPayout }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'listings' | 'finance' | 'cms' | 'disputes' | 'config'>('overview');
  
  // Local state for editing config
  const [feePercent, setFeePercent] = useState(systemConfig.fees.platformPercentage);
  const [fixedFee, setFixedFee] = useState(systemConfig.fees.fixedFeeEur);

  // CMS State
  const [editingPage, setEditingPage] = useState<PageContent | null>(null);
  const [brandingForm, setBrandingForm] = useState(systemConfig.cms.branding);

  // Listings State
  const [localListings, setLocalListings] = useState<Listing[]>(allListings);
  const [disputes, setDisputes] = useState<Dispute[]>(MOCK_DISPUTES);

  // Bank Details Modal State
  const [selectedBankDetails, setSelectedBankDetails] = useState<{details: BankDetails, userName: string} | null>(null);
  
  // Mock data for charts
  const chartData = [
    { name: 'Lun', users: 12, revenue: 150 },
    { name: 'Mar', users: 19, revenue: 230 },
    { name: 'Mer', users: 3, revenue: 45 },
    { name: 'Gio', users: 25, revenue: 320 },
    { name: 'Ven', users: 40, revenue: 500 },
    { name: 'Sab', users: 55, revenue: 650 },
    { name: 'Dom', users: 48, revenue: 580 },
  ];

  const handleSaveConfig = () => {
    const newConfig: SystemConfig = {
      ...systemConfig,
      fees: {
        ...systemConfig.fees,
        platformPercentage: parseFloat(feePercent.toString()),
        fixedFeeEur: parseFloat(fixedFee.toString())
      }
    };
    onUpdateConfig(newConfig);
    alert("Configurazione aggiornata! Le modifiche sono ora attive su tutta la piattaforma.");
  };

  const handleSaveBranding = () => {
    const newConfig: SystemConfig = {
      ...systemConfig,
      cms: {
        ...systemConfig.cms,
        branding: brandingForm
      }
    };
    onUpdateConfig(newConfig);
    alert("Branding aggiornato.");
  };

  const handleSavePage = () => {
    if (!editingPage) return;
    const updatedPages = systemConfig.cms.pages.map(p => p.id === editingPage.id ? editingPage : p);
    const newConfig: SystemConfig = {
      ...systemConfig,
      cms: {
        ...systemConfig.cms,
        pages: updatedPages
      }
    };
    onUpdateConfig(newConfig);
    setEditingPage(null);
    alert("Pagina aggiornata.");
  };

  const handleViewBankDetails = (user: User) => {
    if (user.bankDetails) {
      setSelectedBankDetails({
        details: user.bankDetails,
        userName: user.name
      });
    } else {
      alert(`Nessun dato bancario presente per ${user.name}.`);
    }
  };

  const handleListingAction = (id: string, action: 'suspend' | 'activate') => {
    setLocalListings(prev => prev.map(l => l.id === id ? { ...l, status: action === 'suspend' ? 'suspended' : 'published' } : l));
  };

  const handleDisputeAction = (id: string, action: 'resolve' | 'dismiss') => {
    setDisputes(prev => prev.map(d => d.id === id ? { ...d, status: action === 'resolve' ? 'resolved' : 'dismissed' } : d));
  };

  // --- VIEWS RENDERERS ---

  const renderOverview = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KpiCard title="Utenti Totali" value={allUsers.length > 2 ? allUsers.length.toString() : "1,240"} subtext="+12% questo mese" icon={Users} color="bg-blue-500" />
        <KpiCard title="Annunci Attivi" value={allListings.length.toString()} subtext="+5 questa settimana" icon={Package} color="bg-orange-500" />
        <KpiCard title="Fatturato (Fee)" value="€ 3,450" subtext="+8% vs mese scorso" icon={TrendingUp} color="bg-green-500" />
        <KpiCard title="Controversie" value={disputes.filter(d => d.status === 'open').length.toString()} subtext="Aperte" icon={AlertTriangle} color="bg-red-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-6">Revenue Trend</h3>
          <div className="h-72">
             <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                   <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                         <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                         <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                      </linearGradient>
                   </defs>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} />
                   <XAxis dataKey="name" axisLine={false} tickLine={false} />
                   <YAxis axisLine={false} tickLine={false} />
                   <Tooltip />
                   <Area type="monotone" dataKey="revenue" stroke="#10B981" fillOpacity={1} fill="url(#colorRev)" />
                </AreaChart>
             </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
           <h3 className="font-bold text-gray-900 mb-4">Audit Log Recenti</h3>
           <div className="space-y-4 overflow-y-auto max-h-80">
              {MOCK_AUDIT_LOGS.map(log => (
                 <div key={log.id} className="flex items-start text-sm border-b border-gray-50 pb-3 last:border-0">
                    <div className="bg-gray-100 p-1.5 rounded-full mr-3 mt-0.5">
                       <Activity className="w-3 h-3 text-gray-500" />
                    </div>
                    <div>
                       <p className="font-semibold text-gray-900">{log.action}</p>
                       <p className="text-xs text-gray-500">{log.details}</p>
                       <p className="text-[10px] text-gray-400 mt-1">{log.timestamp} da <span className="font-medium">{log.adminName}</span></p>
                    </div>
                 </div>
              ))}
           </div>
        </div>
      </div>
    </div>
  );

  const renderUsers = () => (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden animate-in fade-in">
      <div className="p-6 border-b border-gray-100 flex justify-between items-center">
         <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Cerca utente..." className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-brand outline-none" />
         </div>
         <div className="flex gap-2">
            <button className="px-4 py-2 bg-brand text-white text-sm font-bold rounded-lg">Esporta CSV</button>
         </div>
      </div>
      <table className="w-full text-left text-sm text-gray-600">
        <thead className="bg-gray-50 text-gray-900 font-semibold border-b border-gray-100">
          <tr>
             <th className="p-4">Utente</th>
             <th className="p-4">Ruolo</th>
             <th className="p-4">Dati Bancari</th>
             <th className="p-4">Rating</th>
             <th className="p-4 text-right">Azioni</th>
          </tr>
        </thead>
        <tbody>
           {allUsers.map((user) => (
             <tr key={user.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="p-4 flex items-center">
                   <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full mr-3" />
                   <div>
                      <p className="font-bold text-gray-900">{user.name}</p>
                      <p className="text-xs text-gray-400">{user.email || 'No email'}</p>
                   </div>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold capitalize ${user.role === 'hubber' ? 'bg-orange-50 text-orange-700' : 'bg-blue-50 text-blue-700'}`}>
                    {user.role}
                  </span>
                </td>
                <td className="p-4">
                  {user.bankDetails ? (
                    <button 
                      onClick={() => handleViewBankDetails(user)}
                      className="text-blue-600 hover:text-blue-800 text-xs font-bold flex items-center"
                    >
                      <Landmark className="w-3 h-3 mr-1" /> Vedi Dati
                    </button>
                  ) : (
                    <span className="text-gray-400 text-xs italic">Non presenti</span>
                  )}
                </td>
                <td className="p-4">{user.rating || 'N/A'}</td>
                <td className="p-4 text-right">
                   <button className="text-red-600 hover:bg-red-50 p-2 rounded-lg" title="Sospendi"><Ban className="w-4 h-4" /></button>
                   <button className="text-gray-600 hover:bg-gray-100 p-2 rounded-lg" title="Modifica"><Settings className="w-4 h-4" /></button>
                </td>
             </tr>
           ))}
        </tbody>
      </table>
    </div>
  );

  const renderListings = () => (
     <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden animate-in fade-in">
      <div className="p-6 border-b border-gray-100 flex justify-between items-center">
         <h3 className="font-bold text-gray-900">Gestione Annunci</h3>
         <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Cerca annuncio..." className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-brand outline-none" />
         </div>
      </div>
      <table className="w-full text-left text-sm text-gray-600">
        <thead className="bg-gray-50 text-gray-900 font-semibold border-b border-gray-100">
          <tr>
             <th className="p-4">Annuncio</th>
             <th className="p-4">Host</th>
             <th className="p-4">Stato</th>
             <th className="p-4">Prezzo</th>
             <th className="p-4 text-right">Azioni</th>
          </tr>
        </thead>
        <tbody>
           {localListings.map((listing) => (
             <tr key={listing.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="p-4 flex items-center">
                   <img src={listing.images[0]} alt={listing.title} className="w-10 h-10 rounded-lg object-cover mr-3" />
                   <div>
                      <p className="font-bold text-gray-900 line-clamp-1">{listing.title}</p>
                      <p className="text-xs text-gray-400">{listing.location}</p>
                   </div>
                </td>
                <td className="p-4">
                   <div className="flex items-center">
                      <img src={listing.owner.avatar} className="w-6 h-6 rounded-full mr-2" alt="" />
                      <span>{listing.owner.name}</span>
                   </div>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                     listing.status === 'published' ? 'bg-green-50 text-green-700' : 
                     listing.status === 'suspended' ? 'bg-red-50 text-red-700' : 'bg-yellow-50 text-yellow-700'
                  }`}>
                    {listing.status}
                  </span>
                </td>
                <td className="p-4">€{listing.price} <span className="text-gray-400 text-xs">/{listing.priceUnit}</span></td>
                <td className="p-4 text-right">
                   {listing.status === 'published' ? (
                      <button 
                         onClick={() => handleListingAction(listing.id, 'suspend')}
                         className="text-red-600 hover:bg-red-50 p-2 rounded-lg flex items-center justify-end w-full"
                      >
                         <Ban className="w-4 h-4 mr-1" /> Sospendi
                      </button>
                   ) : (
                      <button 
                         onClick={() => handleListingAction(listing.id, 'activate')}
                         className="text-green-600 hover:bg-green-50 p-2 rounded-lg flex items-center justify-end w-full"
                      >
                         <CheckCircle className="w-4 h-4 mr-1" /> Attiva
                      </button>
                   )}
                </td>
             </tr>
           ))}
        </tbody>
      </table>
    </div>
  );

  const renderFinance = () => (
     <div className="space-y-6 animate-in fade-in">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
           <h3 className="text-lg font-bold text-gray-900 mb-4">Richieste di Bonifico (Payout)</h3>
           <p className="text-sm text-gray-500 mb-6">Approva i pagamenti verso gli Hubber. Una volta approvato, l'importo verrà scalato dal saldo.</p>
           
           {payoutRequests.length === 0 ? (
              <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                 <DollarSign className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                 <p className="text-gray-500">Nessuna richiesta di payout in attesa.</p>
              </div>
           ) : (
              <table className="w-full text-left text-sm text-gray-600">
                 <thead className="bg-gray-50 text-gray-900 font-semibold border-b border-gray-100">
                    <tr>
                       <th className="p-4">Hubber</th>
                       <th className="p-4">Importo</th>
                       <th className="p-4">IBAN</th>
                       <th className="p-4">Data Richiesta</th>
                       <th className="p-4">Stato</th>
                       <th className="p-4 text-right">Azioni</th>
                    </tr>
                 </thead>
                 <tbody>
                    {payoutRequests.map((req) => (
                       <tr key={req.id} className="border-b border-gray-50">
                          <td className="p-4 font-medium text-gray-900">{req.userName}</td>
                          <td className="p-4 font-bold text-gray-900">€ {req.amount.toFixed(2)}</td>
                          <td className="p-4 font-mono text-xs">{req.iban}</td>
                          <td className="p-4">{req.date}</td>
                          <td className="p-4">
                             <span className={`px-2 py-1 rounded text-xs font-bold capitalize 
                                ${req.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                                  req.status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                {req.status === 'pending' ? 'In Attesa' : req.status === 'approved' ? 'Approvato' : 'Rifiutato'}
                             </span>
                          </td>
                          <td className="p-4 text-right">
                             {req.status === 'pending' && (
                                <div className="flex justify-end gap-2">
                                   <button 
                                      onClick={() => onProcessPayout && onProcessPayout(req.id, true)}
                                      className="bg-green-50 text-green-600 hover:bg-green-100 p-2 rounded-lg flex items-center font-bold text-xs"
                                      title="Approva e Invia"
                                   >
                                      <CheckCircle className="w-4 h-4 mr-1" /> Approva
                                   </button>
                                   <button 
                                      onClick={() => onProcessPayout && onProcessPayout(req.id, false)}
                                      className="bg-red-50 text-red-600 hover:bg-red-100 p-2 rounded-lg flex items-center font-bold text-xs"
                                      title="Rifiuta"
                                   >
                                      <XCircle className="w-4 h-4 mr-1" /> Rifiuta
                                   </button>
                                </div>
                             )}
                          </td>
                       </tr>
                    ))}
                 </tbody>
              </table>
           )}
        </div>
     </div>
  );

  const renderCMS = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
      {/* Branding Section */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
         <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <Globe className="w-5 h-5 mr-2 text-brand" /> Branding Sito
         </h3>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
               <label className="block text-sm font-medium text-gray-700 mb-1">Nome Sito</label>
               <input 
                  type="text" 
                  value={brandingForm.siteName}
                  onChange={(e) => setBrandingForm({...brandingForm, siteName: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand outline-none"
               />
            </div>
            <div>
               <label className="block text-sm font-medium text-gray-700 mb-1">Colore Primario (HEX)</label>
               <div className="flex items-center">
                  <input 
                     type="color" 
                     value={brandingForm.primaryColor}
                     onChange={(e) => setBrandingForm({...brandingForm, primaryColor: e.target.value})}
                     className="w-10 h-10 border border-gray-300 rounded-lg mr-2 cursor-pointer"
                  />
                  <input 
                     type="text" 
                     value={brandingForm.primaryColor}
                     onChange={(e) => setBrandingForm({...brandingForm, primaryColor: e.target.value})}
                     className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand outline-none uppercase"
                  />
               </div>
            </div>
            <div>
               <label className="block text-sm font-medium text-gray-700 mb-1">Logo URL</label>
               <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-gray-300 bg-gray-50 text-gray-500">
                     <ImageIcon className="w-4 h-4" />
                  </span>
                  <input 
                     type="text" 
                     value={brandingForm.logoUrl}
                     onChange={(e) => setBrandingForm({...brandingForm, logoUrl: e.target.value})}
                     className="flex-1 px-4 py-2 border border-gray-300 rounded-r-lg focus:ring-2 focus:ring-brand outline-none"
                     placeholder="https://..."
                  />
               </div>
            </div>
            <div>
               <label className="block text-sm font-medium text-gray-700 mb-1">Favicon URL</label>
               <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-gray-300 bg-gray-50 text-gray-500">
                     <ImageIcon className="w-4 h-4" />
                  </span>
                  <input 
                     type="text" 
                     value={brandingForm.faviconUrl}
                     onChange={(e) => setBrandingForm({...brandingForm, faviconUrl: e.target.value})}
                     className="flex-1 px-4 py-2 border border-gray-300 rounded-r-lg focus:ring-2 focus:ring-brand outline-none"
                     placeholder="https://..."
                  />
               </div>
            </div>
         </div>
         <div className="mt-6 flex justify-end">
            <button onClick={handleSaveBranding} className="bg-brand text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-brand-dark transition-colors">
               Aggiorna Branding
            </button>
         </div>
      </div>

      {/* Pages Section */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
         <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-gray-900 flex items-center">
               <FileText className="w-5 h-5 mr-2 text-brand" /> Pagine & Contenuti
            </h3>
            <button className="text-sm text-brand hover:underline font-medium">Aggiungi Pagina</button>
         </div>

         <div className="space-y-4">
            {systemConfig.cms.pages.map(page => (
               <div key={page.id} className="flex justify-between items-center p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors">
                  <div>
                     <h4 className="font-bold text-gray-900">{page.title}</h4>
                     <p className="text-xs text-gray-500">/{page.slug} • Ultima modifica: {page.lastUpdated}</p>
                  </div>
                  <button 
                     onClick={() => setEditingPage(page)}
                     className="p-2 text-gray-500 hover:text-brand hover:bg-brand/10 rounded-lg transition-colors"
                  >
                     <Edit className="w-4 h-4" />
                  </button>
               </div>
            ))}
         </div>
      </div>
    </div>
  );

  const renderDisputes = () => (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden animate-in fade-in">
       <div className="p-6 border-b border-gray-100">
          <h3 className="font-bold text-gray-900 flex items-center">
             <AlertTriangle className="w-5 h-5 mr-2 text-red-500" /> Gestione Controversie
          </h3>
       </div>
       <table className="w-full text-left text-sm text-gray-600">
         <thead className="bg-gray-50 text-gray-900 font-semibold border-b border-gray-100">
            <tr>
               <th className="p-4">Data</th>
               <th className="p-4">Segnalato da</th>
               <th className="p-4">Contro</th>
               <th className="p-4">Motivo</th>
               <th className="p-4">Stato</th>
               <th className="p-4 text-right">Azioni</th>
            </tr>
         </thead>
         <tbody>
            {disputes.map(d => (
               <tr key={d.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="p-4 text-xs">{d.date}</td>
                  <td className="p-4 font-medium">{d.reporterName}</td>
                  <td className="p-4">{d.targetName}</td>
                  <td className="p-4">
                     <span className="block text-xs uppercase font-bold text-gray-500 mb-1">{d.type}</span>
                     <p className="text-gray-900 line-clamp-1">{d.description}</p>
                  </td>
                  <td className="p-4">
                     <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                        d.status === 'open' ? 'bg-red-100 text-red-700' : 
                        d.status === 'resolved' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                     }`}>
                        {d.status}
                     </span>
                  </td>
                  <td className="p-4 text-right">
                     {d.status === 'open' && (
                        <div className="flex justify-end gap-2">
                           <button onClick={() => handleDisputeAction(d.id, 'dismiss')} className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg" title="Ignora">
                              <XCircle className="w-4 h-4" />
                           </button>
                           <button onClick={() => handleDisputeAction(d.id, 'resolve')} className="p-2 text-green-600 hover:bg-green-50 rounded-lg" title="Risolvi">
                              <CheckCircle className="w-4 h-4" />
                           </button>
                        </div>
                     )}
                  </td>
               </tr>
            ))}
            {disputes.length === 0 && (
               <tr><td colSpan={6} className="p-8 text-center text-gray-400">Nessuna controversia aperta.</td></tr>
            )}
         </tbody>
       </table>
    </div>
  );

  const renderConfig = () => (
     <div className="max-w-4xl animate-in fade-in slide-in-from-right-4">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
           <div className="mb-8 border-b border-gray-100 pb-6">
              <h2 className="text-2xl font-bold text-gray-900">Configurazioni Globali</h2>
              <p className="text-gray-500 mt-1">Le modifiche qui si riflettono istantaneamente su tutta la piattaforma (App & Web).</p>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {/* FEES */}
              <div>
                 <h3 className="font-bold text-gray-900 mb-4 flex items-center">
                    <DollarSign className="w-5 h-5 mr-2 text-brand" /> Commissioni Piattaforma
                 </h3>
                 <div className="space-y-4 bg-gray-50 p-6 rounded-xl">
                    <div>
                       <label className="block text-sm font-semibold text-gray-700 mb-2">Percentuale Base (%)</label>
                       <input 
                         type="number" 
                         value={feePercent}
                         onChange={(e) => setFeePercent(Number(e.target.value))}
                         className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand outline-none"
                       />
                       <p className="text-xs text-gray-500 mt-1">Attuale: {systemConfig.fees.platformPercentage}%</p>
                    </div>
                    <div>
                       <label className="block text-sm font-semibold text-gray-700 mb-2">Costo Fisso (€)</label>
                       <input 
                         type="number" 
                         value={fixedFee}
                         onChange={(e) => setFixedFee(Number(e.target.value))}
                         className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand outline-none"
                       />
                    </div>
                 </div>
              </div>

              {/* RULES */}
              <div>
                 <h3 className="font-bold text-gray-900 mb-4 flex items-center">
                    <Shield className="w-5 h-5 mr-2 text-brand" /> Regole & Qualità
                 </h3>
                 <div className="space-y-4">
                    <div className="flex justify-between items-center p-4 border border-gray-200 rounded-xl">
                       <div>
                          <p className="font-semibold text-gray-900">Soglia Pubblicazione</p>
                          <p className="text-xs text-gray-500">Punteggio min. qualità</p>
                       </div>
                       <div className="font-mono font-bold text-brand bg-brand/10 px-3 py-1 rounded">{systemConfig.completenessThreshold}%</div>
                    </div>
                    <div className="flex justify-between items-center p-4 border border-gray-200 rounded-xl">
                       <div>
                          <p className="font-semibold text-gray-900">Rating SuperHubber</p>
                          <p className="text-xs text-gray-500">Minimo richiesto</p>
                       </div>
                       <div className="font-mono font-bold text-brand bg-brand/10 px-3 py-1 rounded">{systemConfig.superHubberMinRating}</div>
                    </div>
                 </div>
              </div>
           </div>

           <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end">
              <button 
                onClick={handleSaveConfig}
                className="bg-brand text-white font-bold py-3 px-8 rounded-xl shadow-lg hover:bg-brand-dark transition-all flex items-center"
              >
                 <Save className="w-5 h-5 mr-2" /> Salva Configurazioni
              </button>
           </div>
        </div>
     </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 flex font-sans">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-[#0F172A] text-white flex flex-col fixed h-full z-20">
         <div className="h-16 flex items-center px-6 border-b border-gray-800">
            <span className="font-bold text-xl tracking-tight text-white">Renthubber <span className="text-brand-light text-xs align-top">ADMIN</span></span>
         </div>
         
         <nav className="flex-1 py-6 space-y-1 px-3">
            <button onClick={() => setActiveTab('overview')} className={`w-full flex items-center px-3 py-3 rounded-lg transition-colors ${activeTab === 'overview' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
               <LayoutDashboard className="w-5 h-5 mr-3" /> Dashboard
            </button>
            <button onClick={() => setActiveTab('users')} className={`w-full flex items-center px-3 py-3 rounded-lg transition-colors ${activeTab === 'users' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
               <Users className="w-5 h-5 mr-3" /> Utenti
            </button>
            <button onClick={() => setActiveTab('listings')} className={`w-full flex items-center px-3 py-3 rounded-lg transition-colors ${activeTab === 'listings' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
               <Package className="w-5 h-5 mr-3" /> Annunci
            </button>
            <button onClick={() => setActiveTab('disputes')} className={`w-full flex items-center px-3 py-3 rounded-lg transition-colors ${activeTab === 'disputes' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
               <AlertTriangle className="w-5 h-5 mr-3" /> Controversie
            </button>
            <div className="pt-4 pb-2 px-3 text-xs font-bold text-gray-600 uppercase">Sistema</div>
            <button onClick={() => setActiveTab('finance')} className={`w-full flex items-center px-3 py-3 rounded-lg transition-colors ${activeTab === 'finance' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
               <DollarSign className="w-5 h-5 mr-3" /> Finanza & Wallet
            </button>
            <button onClick={() => setActiveTab('cms')} className={`w-full flex items-center px-3 py-3 rounded-lg transition-colors ${activeTab === 'cms' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
               <Globe className="w-5 h-5 mr-3" /> CMS & Branding
            </button>
            <button onClick={() => setActiveTab('config')} className={`w-full flex items-center px-3 py-3 rounded-lg transition-colors ${activeTab === 'config' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
               <Settings className="w-5 h-5 mr-3" /> Configurazioni
            </button>
         </nav>

         <div className="p-4 border-t border-gray-800">
            <div className="flex items-center">
               <div className="w-8 h-8 rounded-full bg-gray-600 mr-3"></div>
               <div>
                  <p className="text-sm font-bold text-white">Admin System</p>
                  <p className="text-xs text-gray-400">Super Admin</p>
               </div>
            </div>
         </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 ml-64 p-8 overflow-y-auto">
         {activeTab === 'overview' && renderOverview()}
         {activeTab === 'users' && renderUsers()}
         {activeTab === 'listings' && renderListings()}
         {activeTab === 'finance' && renderFinance()}
         {activeTab === 'cms' && renderCMS()}
         {activeTab === 'disputes' && renderDisputes()}
         {activeTab === 'config' && renderConfig()}
      </main>

      {/* BANK DETAILS MODAL */}
      {selectedBankDetails && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-in fade-in">
           <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
              <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                 <h3 className="font-bold text-gray-900">Dati Bancari: {selectedBankDetails.userName}</h3>
                 <button onClick={() => setSelectedBankDetails(null)} className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-200 rounded-full"><X className="w-5 h-5" /></button>
              </div>
              <div className="p-6 space-y-4">
                 <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                   <p className="text-xs text-gray-500 mb-1 uppercase font-bold">Intestatario Conto</p>
                   <p className="font-bold text-lg text-gray-900">{selectedBankDetails.details.accountHolderName} {selectedBankDetails.details.accountHolderSurname}</p>
                 </div>
                 <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                   <p className="text-xs text-gray-500 mb-1 uppercase font-bold">IBAN</p>
                   <p className="font-mono font-bold text-lg text-brand break-all">{selectedBankDetails.details.iban}</p>
                 </div>
                 <div className="pt-2 flex justify-end">
                    <button onClick={() => setSelectedBankDetails(null)} className="px-6 py-2 bg-gray-800 text-white rounded-lg font-bold hover:bg-gray-900 shadow-md">Chiudi</button>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* PAGE EDITOR MODAL (CMS) */}
      {editingPage && (
         <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-in fade-in">
            <div className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
               <div className="p-5 border-b border-gray-100 flex justify-between items-center">
                  <h3 className="font-bold text-gray-900">Modifica Pagina: {editingPage.title}</h3>
                  <button onClick={() => setEditingPage(null)} className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-100 rounded-full"><X className="w-5 h-5" /></button>
               </div>
               <div className="p-6 flex-1 overflow-y-auto space-y-4">
                  <div>
                     <label className="block text-sm font-medium text-gray-700 mb-1">Titolo Pagina</label>
                     <input 
                        type="text" 
                        value={editingPage.title}
                        onChange={(e) => setEditingPage({...editingPage, title: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand outline-none"
                     />
                  </div>
                  <div>
                     <label className="block text-sm font-medium text-gray-700 mb-1">Contenuto (HTML/Text)</label>
                     <textarea 
                        value={editingPage.content}
                        onChange={(e) => setEditingPage({...editingPage, content: e.target.value})}
                        className="w-full h-64 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand outline-none font-mono text-sm leading-relaxed"
                     />
                  </div>
               </div>
               <div className="p-5 border-t border-gray-100 flex justify-end gap-3">
                  <button onClick={() => setEditingPage(null)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Annulla</button>
                  <button onClick={handleSavePage} className="px-6 py-2 bg-brand text-white rounded-lg font-bold shadow-md hover:bg-brand-dark">Salva Modifiche</button>
               </div>
            </div>
         </div>
      )}

    </div>
  );
};
