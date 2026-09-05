import React, { useState, useMemo, useEffect } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, InfoWindow } from '@vis.gl/react-google-maps';
import { Lead, calculateLeadPotentialScore } from '../types';
import { 
  MapPin, Globe, AlertCircle, Sparkles, Filter, ShieldAlert, 
  Flame, CheckCircle2, Navigation, Eye, Zap, Layers, RefreshCw, Phone, ExternalLink
} from 'lucide-react';

interface LeadMapViewerProps {
  leads: Lead[];
  onSelectLead: (lead: Lead) => void;
  onGenerateDemoWebsite?: (lead: Lead) => void;
}

const API_KEY = process.env.GOOGLE_MAPS_PLATFORM_KEY || 
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY || 
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY || '';

const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY' && API_KEY.length > 5;

// Map Styles JSON
const DARK_CYBER_STYLE = [
  { elementType: "geometry", stylers: [{ color: "#0b0f19" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#0b0f19" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#7488a1" }] },
  { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#38bdf8" }] },
  { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#0284c7" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#0f172a" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#1e293b" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#0f172a" }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#94a3b8" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#334155" }] },
  { featureType: "transit", elementType: "geometry", stylers: [{ color: "#1e293b" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#020617" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#38bdf8" }] }
];

export default function LeadMapViewer({ leads, onSelectLead, onGenerateDemoWebsite }: LeadMapViewerProps) {
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'no_website' | 'broken' | 'has_website' | 'high_opportunity'>('all');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [mapStyleType, setMapStyleType] = useState<'dark' | 'standard' | 'satellite'>('dark');
  const [showDensityRings, setShowDensityRings] = useState(true);

  // Filter leads based on selected criteria
  const filteredLeads = useMemo(() => {
    return leads.filter(lead => {
      const isNoWebsite = lead.noWebsiteDetected || 
                          lead.websiteStatusBadge === 'NO_WEBSITE' || 
                          !lead.website || 
                          lead.website === 'No Website' || 
                          lead.website === 'No Public URL' || 
                          lead.website.trim() === '';

      const isBroken = lead.websiteStatusBadge === 'BROKEN_WEBSITE' || 
                       lead.websiteStatusBadge === 'NOT_REACHABLE' || 
                       lead.websiteStatusBadge === 'UNDER_CONSTRUCTION' || 
                       lead.websiteStatusBadge === 'REDIRECT_ISSUE';

      const isHighOpp = (calculateLeadPotentialScore(lead) >= 80) || lead.opportunityLevel === 'Very High';

      if (selectedFilter === 'no_website') return isNoWebsite;
      if (selectedFilter === 'broken') return isBroken;
      if (selectedFilter === 'has_website') return !isNoWebsite && !isBroken;
      if (selectedFilter === 'high_opportunity') return isHighOpp;
      return true;
    });
  }, [leads, selectedFilter]);

  // Coordinates resolution with fallback to realistic city coordinates
  const leadsWithCoords = useMemo(() => {
    return filteredLeads.map((lead, idx) => {
      let lat = lead.latitude;
      let lng = lead.longitude;

      // Geocode fallback if coords are missing or zero
      if (!lat || !lng || (lat === 0 && lng === 0)) {
        const cleanCity = (lead.city || lead.address || '').toLowerCase();
        const cleanCountry = (lead.country || '').toLowerCase();

        if (cleanCity.includes('karachi')) { lat = 24.8607; lng = 67.0011; }
        else if (cleanCity.includes('lahore')) { lat = 31.5204; lng = 74.3587; }
        else if (cleanCity.includes('islamabad')) { lat = 33.6844; lng = 73.0479; }
        else if (cleanCity.includes('rawalpindi')) { lat = 33.5984; lng = 73.0441; }
        else if (cleanCity.includes('london') || cleanCountry.includes('uk')) { lat = 51.5074; lng = -0.1278; }
        else if (cleanCity.includes('dubai') || cleanCountry.includes('uae')) { lat = 25.2048; lng = 55.2708; }
        else if (cleanCity.includes('toronto')) { lat = 43.6532; lng = -79.3832; }
        else if (cleanCity.includes('sydney')) { lat = -33.8688; lng = 151.2093; }
        else { lat = 40.7128; lng = -74.0060; } // New York default

        // Add deterministic jitter so multiple pins in the same city don't overlap exactly
        const nameHash = (lead.name || 'b').split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
        const jitterLat = ((nameHash % 100) - 50) * 0.003;
        const jitterLng = (((nameHash * 13) % 100) - 50) * 0.003;

        lat += jitterLat;
        lng += jitterLng;
      }

      return { ...lead, mapLat: lat, mapLng: lng };
    });
  }, [filteredLeads]);

  // Calculate default center & zoom
  const mapCenter = useMemo(() => {
    if (leadsWithCoords.length > 0) {
      const avgLat = leadsWithCoords.reduce((acc, l) => acc + l.mapLat, 0) / leadsWithCoords.length;
      const avgLng = leadsWithCoords.reduce((acc, l) => acc + l.mapLng, 0) / leadsWithCoords.length;
      return { lat: avgLat, lng: avgLng };
    }
    return { lat: 31.5204, lng: 74.3587 }; // Default Lahore/Central
  }, [leadsWithCoords]);

  // Lead Density Stats
  const stats = useMemo(() => {
    const total = leads.length;
    const noWebsite = leads.filter(l => l.noWebsiteDetected || l.websiteStatusBadge === 'NO_WEBSITE' || !l.website || l.website === 'No Website').length;
    const broken = leads.filter(l => l.websiteStatusBadge === 'BROKEN_WEBSITE' || l.websiteStatusBadge === 'NOT_REACHABLE').length;
    const highOpp = leads.filter(l => calculateLeadPotentialScore(l) >= 80).length;
    const noWebsitePercent = total > 0 ? Math.round((noWebsite / total) * 100) : 0;

    return { total, noWebsite, broken, highOpp, noWebsitePercent };
  }, [leads]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[700px] w-full">
      {/* Top Header Bar */}
      <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold shadow-lg shadow-cyan-500/20">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white tracking-tight">Geographic Lead Density Radar</h2>
              <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-400 font-mono text-[10px] font-bold">
                GOOGLE MAPS GPS LIVE
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Plotting {filteredLeads.length} discovered business locations across high-value markets
            </p>
          </div>
        </div>

        {/* Quick Filter Badges */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSelectedFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              selectedFilter === 'all'
                ? 'bg-slate-800 text-white border border-slate-700 shadow-md'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> All ({stats.total})
          </button>

          <button
            onClick={() => setSelectedFilter('no_website')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              selectedFilter === 'no_website'
                ? 'bg-red-500/20 text-red-400 border border-red-500/50 shadow-md shadow-red-500/10'
                : 'bg-slate-900/60 text-slate-400 hover:text-red-400 border border-slate-800'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-red-400" /> ❌ No Website ({stats.noWebsite})
          </button>

          <button
            onClick={() => setSelectedFilter('broken')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              selectedFilter === 'broken'
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50 shadow-md'
                : 'bg-slate-900/60 text-slate-400 hover:text-amber-400 border border-slate-800'
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5 text-amber-400" /> ⚠️ Broken ({stats.broken})
          </button>

          <button
            onClick={() => setSelectedFilter('high_opportunity')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              selectedFilter === 'high_opportunity'
                ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50 shadow-md'
                : 'bg-slate-900/60 text-slate-400 hover:text-cyan-400 border border-slate-800'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-cyan-400" /> 🔥 Hot ({stats.highOpp})
          </button>
        </div>
      </div>

      {/* Density Stats Strip */}
      <div className="bg-slate-950/90 border-b border-slate-800/80 px-4 py-2 flex flex-wrap justify-between items-center text-xs text-slate-300 gap-2">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></span>
            <strong>No-Website Density:</strong> <span className="text-red-400 font-bold">{stats.noWebsitePercent}%</span> ({stats.noWebsite} Businesses)
          </span>
          <span className="hidden sm:inline text-slate-600">|</span>
          <span className="hidden sm:flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
            <strong>Broken/Construction:</strong> <span className="text-amber-400 font-bold">{stats.broken}</span>
          </span>
          <span className="hidden sm:inline text-slate-600">|</span>
          <span className="hidden sm:flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
            <strong>Active Sites:</strong> <span className="text-emerald-400 font-bold">{stats.total - stats.noWebsite - stats.broken}</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-[11px] text-slate-400 font-mono">Map View:</label>
          <select 
            value={mapStyleType} 
            onChange={(e) => setMapStyleType(e.target.value as any)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-0.5 text-[11px] font-bold text-white focus:outline-none"
          >
            <option value="dark">🌙 Dark Cyberpunk</option>
            <option value="standard">🗺️ Standard Road</option>
            <option value="satellite">🛰️ Satellite Hybrid</option>
          </select>
        </div>
      </div>

      {/* Map Display Container */}
      <div className="relative flex-1 w-full bg-slate-950 overflow-hidden">
        {hasValidKey ? (
          <APIProvider apiKey={API_KEY} version="weekly">
            <Map
              defaultCenter={mapCenter}
              defaultZoom={11}
              mapId="DEMO_MAP_ID"
              mapTypeId={mapStyleType === 'satellite' ? 'hybrid' : 'roadmap'}
              styles={mapStyleType === 'dark' ? DARK_CYBER_STYLE : undefined}
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              style={{ width: '100%', height: '100%' }}
            >
              {leadsWithCoords.map((lead) => {
                const isNoWeb = lead.noWebsiteDetected || lead.websiteStatusBadge === 'NO_WEBSITE' || !lead.website;
                const isBroken = lead.websiteStatusBadge === 'BROKEN_WEBSITE' || lead.websiteStatusBadge === 'NOT_REACHABLE';

                let pinColor = '#10b981'; // Green for active website
                let glyph = '✓';

                if (isNoWeb) {
                  pinColor = '#ef4444'; // Red for NO WEBSITE
                  glyph = '✕';
                } else if (isBroken) {
                  pinColor = '#f59e0b'; // Amber for broken
                  glyph = '⚠';
                }

                return (
                  <AdvancedMarker
                    key={lead.id}
                    position={{ lat: lead.mapLat, lng: lead.mapLng }}
                    onClick={() => setSelectedLead(lead)}
                    title={lead.name}
                  >
                    <Pin 
                      background={pinColor} 
                      borderColor="#0f172a" 
                      glyphColor="#ffffff" 
                      glyph={glyph} 
                    />
                  </AdvancedMarker>
                );
              })}

              {/* InfoWindow Popup on Marker Click */}
              {selectedLead && (
                <InfoWindow
                  position={{ lat: (selectedLead as any).mapLat || selectedLead.latitude || 31.52, lng: (selectedLead as any).mapLng || selectedLead.longitude || 74.35 }}
                  onCloseClick={() => setSelectedLead(null)}
                >
                  <div className="p-2 max-w-xs text-slate-900">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                        selectedLead.noWebsiteDetected || selectedLead.websiteStatusBadge === 'NO_WEBSITE' || !selectedLead.website
                          ? 'bg-red-100 text-red-700 border border-red-300'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {selectedLead.noWebsiteDetected || selectedLead.websiteStatusBadge === 'NO_WEBSITE' || !selectedLead.website ? '❌ NO WEBSITE' : '✅ Active Website'}
                      </span>
                      <span className="text-[10px] font-bold text-cyan-800 bg-cyan-100 px-1.5 py-0.5 rounded">
                        Score: {calculateLeadPotentialScore(selectedLead)}%
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-slate-900 leading-tight">{selectedLead.name}</h3>
                    <p className="text-xs text-slate-600 mt-0.5">{selectedLead.category} • {selectedLead.city || selectedLead.address}</p>
                    <p className="text-xs text-slate-700 mt-1 font-mono font-medium">📞 {selectedLead.phone || 'No phone'}</p>

                    <div className="mt-3 pt-2 border-t border-slate-200 flex flex-col gap-1.5">
                      <button
                        onClick={() => {
                          if (onGenerateDemoWebsite) {
                            onGenerateDemoWebsite(selectedLead);
                          } else {
                            onSelectLead(selectedLead);
                          }
                        }}
                        className="w-full py-1.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-bold text-xs rounded-lg shadow hover:opacity-90 transition flex items-center justify-center gap-1"
                      >
                        <Sparkles className="w-3.5 h-3.5" /> 🚀 Generate AI Demo Website
                      </button>

                      <div className="flex gap-1.5">
                        <button
                          onClick={() => onSelectLead(selectedLead)}
                          className="flex-1 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] rounded transition"
                        >
                          View Profile
                        </button>
                        {selectedLead.phone && (
                          <a
                            href={`https://wa.me/${selectedLead.phone.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] rounded text-center transition"
                          >
                            WhatsApp
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </InfoWindow>
              )}
            </Map>
          </APIProvider>
        ) : (
          <div className="relative w-full h-full bg-[#080d1a] p-6 flex flex-col items-center justify-between">
            {/* Interactive Vector / Canvas Map Engine Fallback when API key is missing */}
            {/* Overlay setup banner */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 max-w-xl text-center shadow-2xl backdrop-blur-md z-20">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono font-bold mb-2">
                <Globe className="w-3.5 h-3.5" /> Interactive Density Map Preview Active
              </div>
              <h3 className="text-sm font-bold text-white">Google Maps Key Integration Available</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                To render live satellite map tiles, add <code className="text-cyan-400 bg-slate-950 px-1 py-0.5 rounded font-mono">GOOGLE_MAPS_PLATFORM_KEY</code> in AI Studio Secrets (⚙️ Settings → Secrets).
              </p>
            </div>

            {/* Simulated Interactive Radar Grid with Pins */}
            <div className="absolute inset-0 flex items-center justify-center p-8 pointer-events-auto">
              <div className="relative w-full h-full max-w-4xl border border-slate-800/80 rounded-3xl bg-slate-950/60 overflow-hidden shadow-inner flex items-center justify-center">
                {/* Radar Grid Lines */}
                <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-40"></div>
                <div className="absolute w-96 h-96 rounded-full border border-cyan-500/20 animate-ping opacity-25 pointer-events-none"></div>
                <div className="absolute w-[600px] h-[600px] rounded-full border border-blue-500/10 pointer-events-none"></div>

                {/* Plot Leads on Radar Grid */}
                <div className="relative w-full h-full">
                  {leadsWithCoords.slice(0, 30).map((lead, idx) => {
                    const isNoWeb = lead.noWebsiteDetected || lead.websiteStatusBadge === 'NO_WEBSITE' || !lead.website;
                    const isBroken = lead.websiteStatusBadge === 'BROKEN_WEBSITE';

                    // Grid distribution algorithm based on coordinates or hash
                    const left = Math.min(88, Math.max(12, 50 + Math.sin(idx * 1.7 + lead.mapLng) * 38));
                    const top = Math.min(85, Math.max(15, 50 + Math.cos(idx * 1.3 + lead.mapLat) * 35));

                    return (
                      <div
                        key={lead.id}
                        onClick={() => setSelectedLead(lead)}
                        style={{ left: `${left}%`, top: `${top}%` }}
                        className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group z-10"
                      >
                        {/* Glowing Ring */}
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all transform group-hover:scale-125 ${
                          isNoWeb 
                            ? 'bg-red-500/20 border border-red-500 shadow-lg shadow-red-500/50' 
                            : isBroken 
                            ? 'bg-amber-500/20 border border-amber-500' 
                            : 'bg-emerald-500/20 border border-emerald-500'
                        }`}>
                          <MapPin className={`w-4 h-4 ${isNoWeb ? 'text-red-400 animate-bounce' : isBroken ? 'text-amber-400' : 'text-emerald-400'}`} />
                        </div>

                        {/* Hover Tooltip Card */}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block w-48 p-2.5 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl text-left z-30 pointer-events-auto">
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold block mb-1 ${
                            isNoWeb ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'
                          }`}>
                            {isNoWeb ? '❌ NO WEBSITE' : '✅ Active Website'}
                          </span>
                          <strong className="text-xs text-white block truncate">{lead.name}</strong>
                          <span className="text-[10px] text-slate-400 block">{lead.category}</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (onGenerateDemoWebsite) onGenerateDemoWebsite(lead);
                              else onSelectLead(lead);
                            }}
                            className="mt-2 w-full py-1 bg-cyan-500 text-slate-950 font-bold text-[10px] rounded hover:bg-cyan-400"
                          >
                            🚀 Generate AI Demo Website
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Selected Lead Modal overlay on vector map */}
            {selectedLead && (
              <div className="relative z-30 bg-slate-900 border border-slate-800 rounded-2xl p-4 max-w-md w-full shadow-2xl flex flex-col gap-2">
                <div className="flex justify-between items-start">
                  <div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                      selectedLead.noWebsiteDetected || selectedLead.websiteStatusBadge === 'NO_WEBSITE' || !selectedLead.website
                        ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                        : 'bg-emerald-500/20 text-emerald-400'
                    }`}>
                      {selectedLead.noWebsiteDetected || selectedLead.websiteStatusBadge === 'NO_WEBSITE' || !selectedLead.website ? '❌ NO WEBSITE DETECTED' : '✅ Active Website'}
                    </span>
                    <h3 className="text-base font-bold text-white mt-1">{selectedLead.name}</h3>
                    <p className="text-xs text-slate-400">{selectedLead.category} • {selectedLead.city || selectedLead.address}</p>
                  </div>
                  <button onClick={() => setSelectedLead(null)} className="text-slate-400 hover:text-white font-bold text-sm">✕</button>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
                  <button
                    onClick={() => {
                      if (onGenerateDemoWebsite) onGenerateDemoWebsite(selectedLead);
                      else onSelectLead(selectedLead);
                    }}
                    className="flex-1 py-2 bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-xs rounded-xl shadow-lg hover:opacity-90 transition flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4" /> 🚀 Build AI Demo Website
                  </button>
                  <button
                    onClick={() => onSelectLead(selectedLead)}
                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition"
                  >
                    View Details
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
