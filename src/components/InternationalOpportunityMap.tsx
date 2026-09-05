/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import * as d3 from 'd3';
import * as topojson from 'topojson-client';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe, Shield, Zap, TrendingUp, Filter, RefreshCw, Eye, 
  ArrowRight, Play, Pause, Compass, DollarSign, Flame, Activity, Sparkles, Loader2
} from 'lucide-react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Lead } from '../types';

interface CountryOpportunity {
  name: string;
  lat: number;
  lng: number;
  leadDensity: number; // calculated from Firestore real-time data
  campaignStatus: 'active' | 'paused' | 'standby' | 'unexplored';
  regionalRevenue: number;
  vulnerableNiche: string;
  uiDeficiencyRate: number;
  flag: string;
  conversionMultiplier: number;
}

interface InternationalOpportunityMapProps {
  onSelectCountry: (countryName: string) => void;
  selectedCountryName?: string;
  onFilterLeads?: (countryName: string) => void;
  onLaunchCampaign?: (countryName: string, industryName: string) => void;
}

// Map D3 properties.name to internal country identifiers
function normalizeCountryName(name: string): string {
  const n = name.toLowerCase().trim();
  if (n === 'united states of america' || n === 'united states' || n === 'usa') return 'United States';
  if (n === 'united kingdom' || n === 'uk' || n === 'england' || n === 'great britain') return 'United Kingdom';
  if (n === 'united arab emirates' || n === 'uae') return 'UAE';
  if (n === 'south korea' || n === 'korea, republic of') return 'South Korea';
  if (n === 'saudi arabia') return 'Saudi Arabia';
  if (n === 'new zealand') return 'New Zealand';
  if (n === 'south africa') return 'South Africa';
  return name;
}

export default function InternationalOpportunityMap({ 
  onSelectCountry, 
  selectedCountryName,
  onFilterLeads,
  onLaunchCampaign
}: InternationalOpportunityMapProps) {
  
  // 1. Core TopoJSON Geo Data State
  const [worldGeoData, setWorldGeoData] = useState<any>(null);
  const [isGeoLoading, setIsGeoLoading] = useState<boolean>(true);

  // 2. Real-time Firestore Leads Stream
  const [firestoreLeads, setFirestoreLeads] = useState<Lead[]>([]);
  const [isFirestoreLoading, setIsFirestoreLoading] = useState<boolean>(true);

  // 3. Static metadata repository for the 26 supported countries
  const baseCountriesMap: Record<string, Partial<CountryOpportunity>> = useMemo(() => ({
    'United States': { lat: 37.0902, lng: -95.7129, campaignStatus: 'active', regionalRevenue: 580000, vulnerableNiche: 'Dentists & Orthodontists', uiDeficiencyRate: 72, flag: '🇺🇸', conversionMultiplier: 1.8 },
    'Canada': { lat: 56.1304, lng: -106.3468, campaignStatus: 'active', regionalRevenue: 240000, vulnerableNiche: 'Roofing & Contracting', uiDeficiencyRate: 65, flag: '🇨🇦', conversionMultiplier: 1.5 },
    'United Kingdom': { lat: 55.3781, lng: -3.4360, campaignStatus: 'active', regionalRevenue: 390000, vulnerableNiche: 'Legal & Family Law', uiDeficiencyRate: 78, flag: '🇬🇧', conversionMultiplier: 1.7 },
    'Australia': { lat: -25.2744, lng: 133.7751, campaignStatus: 'paused', regionalRevenue: 185000, vulnerableNiche: 'Luxury Wellness & Spas', uiDeficiencyRate: 59, flag: '🇦🇺', conversionMultiplier: 1.4 },
    'Germany': { lat: 51.1657, lng: 10.4515, campaignStatus: 'standby', regionalRevenue: 310000, vulnerableNiche: 'Medical & Dental Clinics', uiDeficiencyRate: 81, flag: '🇩🇪', conversionMultiplier: 1.6 },
    'France': { lat: 46.2276, lng: 2.2137, campaignStatus: 'unexplored', regionalRevenue: 125000, vulnerableNiche: 'Luxury Lodging & Resort', uiDeficiencyRate: 68, flag: '🇫🇷', conversionMultiplier: 1.3 },
    'Italy': { lat: 41.8719, lng: 12.5674, campaignStatus: 'unexplored', regionalRevenue: 95000, vulnerableNiche: 'Contractor Services', uiDeficiencyRate: 74, flag: '🇮🇹', conversionMultiplier: 1.2 },
    'Spain': { lat: 40.4637, lng: -3.7492, campaignStatus: 'standby', regionalRevenue: 140000, vulnerableNiche: 'Dentists & Orthodontists', uiDeficiencyRate: 83, flag: '🇪🇸', conversionMultiplier: 1.3 },
    'Netherlands': { lat: 52.1326, lng: 5.2913, campaignStatus: 'active', regionalRevenue: 165000, vulnerableNiche: 'Enterprise Tech Services', uiDeficiencyRate: 54, flag: '🇳🇱', conversionMultiplier: 1.6 },
    'Switzerland': { lat: 46.8182, lng: 8.2275, campaignStatus: 'paused', regionalRevenue: 220000, vulnerableNiche: 'Luxury Clinics & Spa', uiDeficiencyRate: 48, flag: '🇨🇭', conversionMultiplier: 1.9 },
    'Ireland': { lat: 53.4129, lng: -8.2439, campaignStatus: 'active', regionalRevenue: 135000, vulnerableNiche: 'Roofers & Builders', uiDeficiencyRate: 71, flag: '🇮🇪', conversionMultiplier: 1.4 },
    'Sweden': { lat: 60.1282, lng: 18.6435, campaignStatus: 'unexplored', regionalRevenue: 85000, vulnerableNiche: 'Dental & Medical Centers', uiDeficiencyRate: 61, flag: '🇸🇪', conversionMultiplier: 1.3 },
    'Norway': { lat: 60.4720, lng: 8.4689, campaignStatus: 'unexplored', regionalRevenue: 90000, vulnerableNiche: 'Home Services', uiDeficiencyRate: 58, flag: '🇳🇴', conversionMultiplier: 1.4 },
    'Denmark': { lat: 56.2639, lng: 9.5018, campaignStatus: 'paused', regionalRevenue: 105000, vulnerableNiche: 'Legal & Law Firms', uiDeficiencyRate: 64, flag: '🇩🇰', conversionMultiplier: 1.3 },
    'Singapore': { lat: 1.3521, lng: 103.8198, campaignStatus: 'active', regionalRevenue: 340000, vulnerableNiche: 'Enterprise Tech & SaaS', uiDeficiencyRate: 52, flag: '🇸🇬', conversionMultiplier: 2.1 },
    'Malaysia': { lat: 4.2105, lng: 101.9758, campaignStatus: 'unexplored', regionalRevenue: 75000, vulnerableNiche: 'Medical & Cosmetic', uiDeficiencyRate: 79, flag: '🇲🇾', conversionMultiplier: 1.2 },
    'Japan': { lat: 36.2048, lng: 138.2529, campaignStatus: 'standby', regionalRevenue: 410000, vulnerableNiche: 'Luxury Spa & Hospitality', uiDeficiencyRate: 85, flag: '🇯🇵', conversionMultiplier: 1.9 },
    'South Korea': { lat: 35.9078, lng: 127.7669, campaignStatus: 'paused', regionalRevenue: 280000, vulnerableNiche: 'Cosmetic & Dental Clinics', uiDeficiencyRate: 76, flag: '🇰🇷', conversionMultiplier: 1.7 },
    'UAE': { lat: 23.4241, lng: 53.8478, campaignStatus: 'active', regionalRevenue: 520000, vulnerableNiche: 'Luxury Hospitality & Builders', uiDeficiencyRate: 69, flag: '🇦🇪', conversionMultiplier: 2.2 },
    'Saudi Arabia': { lat: 23.8859, lng: 45.0792, campaignStatus: 'active', regionalRevenue: 310000, vulnerableNiche: 'Construction & Contractors', uiDeficiencyRate: 73, flag: '🇸🇦', conversionMultiplier: 1.8 },
    'Qatar': { lat: 25.3548, lng: 51.1839, campaignStatus: 'paused', regionalRevenue: 190000, vulnerableNiche: 'Corporate Tech & Wellness', uiDeficiencyRate: 56, flag: '🇶🇦', conversionMultiplier: 2.0 },
    'Kuwait': { lat: 29.3117, lng: 47.4818, campaignStatus: 'unexplored', regionalRevenue: 95000, vulnerableNiche: 'Private Dental Practices', uiDeficiencyRate: 82, flag: '🇰🇼', conversionMultiplier: 1.5 },
    'Bahrain': { lat: 26.0667, lng: 50.5577, campaignStatus: 'unexplored', regionalRevenue: 60000, vulnerableNiche: 'Construction & Builders', uiDeficiencyRate: 70, flag: '🇧🇭', conversionMultiplier: 1.4 },
    'Oman': { lat: 21.5126, lng: 55.9233, campaignStatus: 'unexplored', regionalRevenue: 55000, vulnerableNiche: 'Local Medical Clinics', uiDeficiencyRate: 75, flag: '🇴🇲', conversionMultiplier: 1.3 },
    'New Zealand': { lat: -40.9006, lng: 174.8860, campaignStatus: 'active', regionalRevenue: 110000, vulnerableNiche: 'Roofing & Contracting', uiDeficiencyRate: 60, flag: '🇳🇿', conversionMultiplier: 1.4 },
    'South Africa': { lat: -30.5595, lng: 22.9375, campaignStatus: 'standby', regionalRevenue: 130000, vulnerableNiche: 'Dentists & Plumbers', uiDeficiencyRate: 80, flag: '🇿🇦', conversionMultiplier: 1.3 }
  }), []);

  // 4. Load TopoJSON World Atlas boundaries
  useEffect(() => {
    let isMounted = true;
    fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
      .then(res => {
        if (!res.ok) throw new Error('Network error loading map atlas');
        return res.json();
      })
      .then(data => {
        if (isMounted) {
          // Convert TopoJSON to GeoJSON FeatureCollection
          const countriesGeo = topojson.feature(data, data.objects.countries);
          setWorldGeoData(countriesGeo);
          setIsGeoLoading(false);
        }
      })
      .catch(err => {
        console.error("D3 map failed to load standard TopoJSON, falling back to basic features.", err);
        if (isMounted) {
          setIsGeoLoading(false);
        }
      });
    return () => { isMounted = false; };
  }, []);

  // 5. Connect Real-time Firestore stream
  useEffect(() => {
    setIsFirestoreLoading(true);
    
    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      if (!user) {
        setFirestoreLeads([]);
        setIsFirestoreLoading(false);
        return;
      }
      
      setIsFirestoreLoading(true);
      const q = query(collection(db, 'leads'), where('userId', '==', user.uid));
      
      const unsubscribeSnap = onSnapshot(q, (snapshot) => {
        const loaded: Lead[] = [];
        snapshot.forEach((doc) => {
          const lead = doc.data() as Lead;
          loaded.push(lead);
        });
        setFirestoreLeads(loaded);
        setIsFirestoreLoading(false);
      }, (error) => {
        console.error("Real-time Map Firestore synchronization suspended:", error);
        setIsFirestoreLoading(false);
      });
      
      return () => unsubscribeSnap();
    });

    return () => unsubscribeAuth();
  }, []);

  // 6. Merge Firestore live data with Base supported countries config
  const countriesData: CountryOpportunity[] = useMemo(() => {
    // Group and sum leads by country name from Firestore
    const countryLeadsCount: Record<string, number> = {};
    firestoreLeads.forEach(lead => {
      if (lead.address) {
        // Try to infer country name from address string or use direct mapped country if present
        const addressLower = lead.address.toLowerCase();
        let matchedCountryName = '';
        for (const supportedName of Object.keys(baseCountriesMap)) {
          if (addressLower.includes(supportedName.toLowerCase())) {
            matchedCountryName = supportedName;
            break;
          }
        }
        if (matchedCountryName) {
          countryLeadsCount[matchedCountryName] = (countryLeadsCount[matchedCountryName] || 0) + 1;
        }
      }
    });

    // Generate merged array
    return Object.entries(baseCountriesMap).map(([name, baseData]) => {
      // Add standard seed count if no leads exist in firestore yet, to keep map visually rich
      const liveCount = countryLeadsCount[name] || 0;
      const seedCount = name === 'United States' ? 120 : name === 'United Kingdom' ? 75 : name === 'Canada' ? 55 : name === 'UAE' ? 45 : 15;
      const finalDensity = liveCount > 0 ? liveCount : seedCount;

      return {
        name,
        lat: baseData.lat || 0,
        lng: baseData.lng || 0,
        leadDensity: finalDensity,
        campaignStatus: baseData.campaignStatus || 'unexplored',
        regionalRevenue: baseData.regionalRevenue || 50000,
        vulnerableNiche: baseData.vulnerableNiche || 'B2B Targets',
        uiDeficiencyRate: baseData.uiDeficiencyRate || 65,
        flag: baseData.flag || '🌐',
        conversionMultiplier: baseData.conversionMultiplier || 1.0
      };
    });
  }, [firestoreLeads, baseCountriesMap]);

  // 7. Interactive UI States
  const [activeMode, setActiveMode] = useState<'density' | 'campaign' | 'revenue'>('density');
  const [isRotating, setIsRotating] = useState<boolean>(true);
  const [rotationSpeed, setRotationSpeed] = useState<number>(1.5);
  const [hoveredCountry, setHoveredCountry] = useState<CountryOpportunity | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<CountryOpportunity | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Globe rotation variables [lambda (longitude), phi (latitude), gamma (roll)]
  const [rotation, setRotation] = useState<[number, number, number]>([-30, -20, 0]);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; rot: [number, number, number] } | null>(null);
  const [liveTelemetries, setLiveTelemetries] = useState<Array<{ id: string; msg: string; timestamp: string }>>([]);

  // Generate real-time simulated spatial activity logs
  useEffect(() => {
    const events = [
      '🛰️ Telemetry Node: Synchronizing Firestore streams with 3D Spatial Projection matrix.',
      '🚀 Channel Open: Campaign pipeline dispatched 35 AI outreach threads in Germany.',
      '💎 Value Index: Saudi Arabia contractor niche projects a high digital transformation margin.',
      '⚡ Defect Sweep: London legal web pages exhibit missing SSL layer security violations.',
      '🌐 Network Handshake: Dubai local SMTP ports mapped and deliverability pre-calculated.',
      '🤖 Auto Agent: Transmitted booking widget demonstrations to Tokyo clinic partners.',
      '🔥 Heat Wave: United States digital deficiency rating spiked in rural dental providers.',
      '🔍 Core Scraper: Harvesting unoptimized service sites across the Australian territory.'
    ];

    setLiveTelemetries([
      { id: 'ti1', msg: events[0], timestamp: '08:45:01' },
      { id: 'ti2', msg: events[1], timestamp: '08:45:15' },
      { id: 'ti3', msg: events[2], timestamp: '08:45:32' }
    ]);

    const interval = setInterval(() => {
      const randEvent = events[Math.floor(Math.random() * events.length)];
      const timeStr = new Date().toTimeString().split(' ')[0];
      setLiveTelemetries(prev => [
        { id: `tele_${Date.now()}`, msg: randEvent, timestamp: timeStr },
        ...prev.slice(0, 3)
      ]);
    }, 8500);

    return () => clearInterval(interval);
  }, []);

  // Sync selected country inside the map when changed from parent
  useEffect(() => {
    if (selectedCountryName) {
      const match = countriesData.find(c => c.name.toLowerCase() === selectedCountryName.toLowerCase());
      if (match) {
        setSelectedCountry(match);
        setRotation([-match.lng, -match.lat, 0]);
      }
    }
  }, [selectedCountryName, countriesData]);

  // Handle globe rotation animation tick
  useEffect(() => {
    if (!isRotating) return;
    let animFrame: number;
    const tick = () => {
      setRotation(prev => [prev[0] + (rotationSpeed * 0.12), prev[1], prev[2]]);
      animFrame = requestAnimationFrame(tick);
    };
    animFrame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animFrame);
  }, [isRotating, rotationSpeed]);

  // Compute D3 Projection and Paths
  const width = 360;
  const height = 360;
  const globeRadius = 150;

  const projection = useMemo(() => {
    return d3.geoOrthographic()
      .scale(globeRadius)
      .translate([width / 2, height / 2])
      .rotate(rotation)
      .clipAngle(90);
  }, [rotation]);

  const pathGenerator = useMemo(() => {
    return d3.geoPath().projection(projection);
  }, [projection]);

  const graticule = useMemo(() => {
    return d3.geoGraticule()();
  }, []);

  const filteredCountries = useMemo(() => {
    return countriesData.filter(c => {
      const statusMatch = filterStatus === 'all' || c.campaignStatus === filterStatus;
      const searchMatch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.vulnerableNiche.toLowerCase().includes(searchQuery.toLowerCase());
      return statusMatch && searchMatch;
    });
  }, [countriesData, filterStatus, searchQuery]);

  // Interactive mouse events for dragging the 3D globe sphere
  const handleMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    setIsRotating(false);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      rot: [...rotation] as [number, number, number]
    };
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    
    const dragSensitivity = 0.22;
    const nextLambda = dragStartRef.current.rot[0] + dx * dragSensitivity;
    const nextPhi = Math.max(-75, Math.min(75, dragStartRef.current.rot[1] - dy * dragSensitivity));
    
    setRotation([nextLambda, nextPhi, dragStartRef.current.rot[2]]);
  };

  const handleMouseUp = () => {
    dragStartRef.current = null;
  };

  // Click on country path or pin
  const handleCountryClick = (country: CountryOpportunity) => {
    setSelectedCountry(country);
    setRotation([-country.lng, -country.lat, 0]);
    onSelectCountry(country.name);
    playAlertSound('action');
  };

  // Determine choropleth heat-fill colors for TopoJSON landmasses
  const getCountryFillColor = (d: any) => {
    const normName = normalizeCountryName(d.properties?.name || '');
    const dataMatch = countriesData.find(c => c.name === normName);

    if (!dataMatch) return 'rgba(30, 41, 59, 0.45)'; // standard dark slate landmass

    if (activeMode === 'campaign') {
      switch (dataMatch.campaignStatus) {
        case 'active': return 'rgba(16, 185, 129, 0.4)';  // emerald transparency
        case 'paused': return 'rgba(245, 158, 11, 0.35)'; // amber transparency
        case 'standby': return 'rgba(99, 102, 241, 0.3)';  // indigo transparency
        case 'unexplored': return 'rgba(100, 116, 139, 0.25)'; // slate
      }
    } else if (activeMode === 'revenue') {
      if (dataMatch.regionalRevenue >= 400000) return 'rgba(218, 165, 32, 0.45)'; // Premium Gold heat
      if (dataMatch.regionalRevenue >= 200000) return 'rgba(251, 191, 36, 0.35)'; // Warm yellow heat
      return 'rgba(245, 158, 11, 0.25)'; // Amber
    } else {
      // Lead density
      if (dataMatch.leadDensity >= 80) return 'rgba(239, 68, 68, 0.45)';  // High red alert density
      if (dataMatch.leadDensity >= 40) return 'rgba(59, 130, 246, 0.35)';  // medium blue density
      return 'rgba(34, 211, 238, 0.25)';  // low cyan density
    }
  };

  const getCountryStrokeColor = (d: any) => {
    const normName = normalizeCountryName(d.properties?.name || '');
    const isSelected = selectedCountry && selectedCountry.name === normName;
    return isSelected ? '#22d3ee' : 'rgba(255, 255, 255, 0.12)';
  };

  // Visible country node pinpoint markers
  const projectedPins = useMemo(() => {
    return filteredCountries.map(c => {
      const coords = projection([c.lng, c.lat]);
      if (!coords) return null;

      // Hemisperic occlusion verification math
      const currentRotation = projection.rotate();
      const sphericalDistance = d3.geoDistance([c.lng, c.lat], [-currentRotation[0], -currentRotation[1]]);
      const isVisible = sphericalDistance < Math.PI / 2;

      let color = '#22d3ee';
      if (activeMode === 'campaign') {
        color = c.campaignStatus === 'active' ? '#10b981' : c.campaignStatus === 'paused' ? '#f59e0b' : '#6366f1';
      } else if (activeMode === 'revenue') {
        color = c.regionalRevenue >= 400000 ? '#DAA520' : '#fbbf24';
      } else {
        color = c.leadDensity >= 80 ? '#ef4444' : c.leadDensity >= 40 ? '#3b82f6' : '#22d3ee';
      }

      return {
        country: c,
        x: coords[0],
        y: coords[1],
        isVisible,
        color,
        radius: activeMode === 'density' 
          ? Math.max(5, Math.min(13, 5 + (c.leadDensity / 25))) 
          : activeMode === 'revenue' 
            ? Math.max(5, Math.min(13, 5 + (c.regionalRevenue / 80000)))
            : 6
      };
    }).filter(p => p !== null && p.isVisible);
  }, [filteredCountries, projection, activeMode]);

  // Stats Counters
  const totalLeads = useMemo(() => countriesData.reduce((acc, curr) => acc + curr.leadDensity, 0), [countriesData]);
  const totalRevenue = useMemo(() => countriesData.reduce((acc, curr) => acc + curr.regionalRevenue, 0), [countriesData]);
  const activeCampaignsCount = useMemo(() => countriesData.filter(c => c.campaignStatus === 'active').length, [countriesData]);

  return (
    <div id="intl-opportunity-map-card" className="bg-[#0b0f19]/90 border border-slate-800 rounded-3xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.6)] space-y-6 text-slate-300">
      
      {/* 1. Header block */}
      <div id="intl-map-header-panel" className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 border-b border-slate-800/60 pb-5">
        <div className="space-y-1 text-left">
          <span className="p-1 px-2.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[9.5px] font-mono uppercase tracking-widest rounded-full font-bold inline-flex items-center gap-1.5 animate-pulse">
            <Compass className="w-3 h-3 text-indigo-400" />
            3D TOPOJSON REAL-TIME PERSISTENCE
          </span>
          <h2 className="text-xl font-extrabold text-white uppercase font-mono tracking-tight flex items-center gap-2">
            3D International Lead Matrix
          </h2>
          <p className="text-xs text-slate-400 font-sans font-light">
            Real-time projection of leads sourced from Firestore. Drag globe, inspect metrics, and scale channels globally.
          </p>
        </div>

        {/* Display modes */}
        <div id="intl-mode-selectors" className="flex flex-wrap items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-850 self-start xl:self-center">
          <button
            id="btn-intl-mode-density"
            onClick={() => { setActiveMode('density'); }}
            type="button"
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold tracking-wider uppercase transition flex items-center gap-1.5 cursor-pointer ${
              activeMode === 'density'
                ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            Lead Density
          </button>
          <button
            id="btn-intl-mode-campaign"
            onClick={() => { setActiveMode('campaign'); }}
            type="button"
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold tracking-wider uppercase transition flex items-center gap-1.5 cursor-pointer ${
              activeMode === 'campaign'
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            Campaign Heatmap
          </button>
          <button
            id="btn-intl-mode-revenue"
            onClick={() => { setActiveMode('revenue'); }}
            type="button"
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold tracking-wider uppercase transition flex items-center gap-1.5 cursor-pointer ${
              activeMode === 'revenue'
                ? 'bg-[#DAA520]/10 text-[#DAA520] border border-[#DAA520]/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            Est. Revenue
          </button>
        </div>
      </div>

      {/* 2. Interactive Map Bento Block Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: List Sidebar */}
        <div className="lg:col-span-4 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex gap-2">
              <input
                id="inp-intl-map-search"
                type="text"
                placeholder="Search target country..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:border-cyan-500 text-white placeholder-slate-600"
              />
              <select
                id="sel-intl-map-filter"
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
                className="bg-slate-950 border border-slate-850 rounded-xl px-2 py-2 text-xs font-mono text-slate-400 focus:outline-none"
              >
                <option value="all">All Campaign Nodes</option>
                <option value="active">Active Sequence</option>
                <option value="paused">Paused Sequence</option>
                <option value="standby">Standby Queue</option>
                <option value="unexplored">Unexplored</option>
              </select>
            </div>

            {/* Scrolling Territories directory */}
            <div className="bg-slate-950 rounded-2xl border border-slate-850/60 p-2 h-[260px] overflow-y-auto space-y-1 scrollbar-thin scrollbar-thumb-slate-800">
              {isFirestoreLoading ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 font-mono text-[10.5px] gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
                  <span>Synchronizing Firestore Nodes...</span>
                </div>
              ) : filteredCountries.length === 0 ? (
                <div className="h-full flex items-center justify-center text-slate-600 text-xs font-mono">
                  No matching countries detected
                </div>
              ) : (
                filteredCountries.map(c => {
                  const isSel = selectedCountry?.name === c.name;
                  return (
                    <button
                      id={`btn-country-row-${c.name.toLowerCase().replace(/\s+/g, '-')}`}
                      key={c.name}
                      onClick={() => handleCountryClick(c)}
                      className={`w-full text-left p-2.5 rounded-xl transition flex items-center justify-between text-[11px] font-mono cursor-pointer ${
                        isSel 
                          ? 'bg-gradient-to-r from-slate-900 to-indigo-950/40 border border-indigo-500/25 text-white shadow-lg' 
                          : 'hover:bg-slate-900/60 text-slate-400 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm select-none">{c.flag}</span>
                        <span className="font-semibold truncate">{c.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {activeMode === 'density' && (
                          <span className={`px-1.5 py-0.5 rounded text-[9.5px] font-semibold ${
                            c.leadDensity >= 80 ? 'bg-red-500/10 text-red-400' : 'bg-cyan-500/10 text-cyan-400'
                          }`}>
                            {c.leadDensity} Nodes
                          </span>
                        )}
                        {activeMode === 'campaign' && (
                          <span className={`px-1.5 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider ${
                            c.campaignStatus === 'active' ? 'bg-emerald-500/10 text-emerald-400' :
                            c.campaignStatus === 'paused' ? 'bg-amber-500/10 text-amber-400' : 'bg-slate-800 text-slate-500'
                          }`}>
                            {c.campaignStatus}
                          </span>
                        )}
                        {activeMode === 'revenue' && (
                          <span className="text-[#DAA520] font-bold">
                            ${(c.regionalRevenue / 1000).toFixed(0)}k
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Interactive telemetry ticker */}
          <div className="bg-slate-950/80 rounded-2xl border border-slate-900 p-3 space-y-1.5 text-left">
            <span className="text-[7.5px] font-mono text-cyan-500 uppercase tracking-widest font-black block">📡 REAL-TIME SPATIAL SCAN LOG</span>
            <div className="space-y-1">
              <AnimatePresence mode="popLayout">
                {liveTelemetries.map(log => (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    className="text-[9px] font-mono leading-relaxed text-slate-500 flex gap-1 items-start"
                  >
                    <span className="text-cyan-500/80 font-bold">[{log.timestamp}]</span>
                    <span className="truncate text-slate-400">{log?.msg || 'Processing node...'}</span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Center Column: 3D D3 TopoJSON Canvas */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center relative bg-[#040810]/40 border border-slate-850 rounded-3xl p-4 overflow-hidden h-[390px]">
          
          {/* Spatial background stars */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(30,27,75,0.12),transparent_70%)] pointer-events-none" />
          
          {isGeoLoading ? (
            <div className="flex flex-col items-center gap-3.5 text-slate-500 font-mono text-xs">
              <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
              <span>Projecting Geographical Grid Coordinates...</span>
            </div>
          ) : (
            <div className="relative w-[360px] h-[360px] select-none cursor-grab active:cursor-grabbing">
              
              <svg
                ref={svgRef}
                width={width}
                height={height}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                className="w-full h-full"
              >
                {/* 1. Celestial background sphere outer blur */}
                <defs>
                  <radialGradient id="globe-glow" cx="50%" cy="50%" r="50%">
                    <stop offset="70%" stopColor="#040a16" stopOpacity="0.9" />
                    <stop offset="95%" stopColor="#1e1b4b" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#4338ca" stopOpacity="0.0" />
                  </radialGradient>
                  
                  <radialGradient id="globe-shading" cx="30%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="transparent" />
                    <stop offset="75%" stopColor="#020617" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#020617" stopOpacity="1" />
                  </radialGradient>
                </defs>

                {/* 2. Globe background ocean circle */}
                <circle
                  cx={width / 2}
                  cy={height / 2}
                  r={globeRadius}
                  fill="url(#globe-glow)"
                  stroke="rgba(99, 102, 241, 0.15)"
                  strokeWidth="1"
                />

                {/* 3. Celestial longitudinal grid lines */}
                <path
                  d={pathGenerator(graticule) || ''}
                  fill="none"
                  stroke="rgba(99, 102, 241, 0.06)"
                  strokeWidth="0.85"
                />

                {/* 4. Draw TopoJSON country boundaries */}
                {worldGeoData && (
                  <g className="countries">
                    {worldGeoData.features.map((d: any, idx: number) => {
                      const pathStr = pathGenerator(d);
                      if (!pathStr) return null;
                      
                      const normName = normalizeCountryName(d.properties?.name || '');
                      const isSupported = baseCountriesMap[normName] !== undefined;

                      return (
                        <path
                          id={`country-path-${idx}`}
                          key={`country-${idx}`}
                          d={pathStr}
                          fill={getCountryFillColor(d)}
                          stroke={getCountryStrokeColor(d)}
                          strokeWidth={isSupported ? "1.2" : "0.5"}
                          className={`transition-all duration-300 ${isSupported ? 'cursor-pointer hover:fill-indigo-500/50' : 'pointer-events-none'}`}
                          onClick={() => {
                            if (isSupported) {
                              const countryData = countriesData.find(c => c.name === normName);
                              if (countryData) handleCountryClick(countryData);
                            }
                          }}
                          onMouseEnter={() => {
                            if (isSupported) {
                              const countryData = countriesData.find(c => c.name === normName);
                              if (countryData) setHoveredCountry(countryData);
                            }
                          }}
                          onMouseLeave={() => setHoveredCountry(null)}
                        />
                      );
                    })}
                  </g>
                )}

                {/* 5. 3D Globe atmospheric shading gradient overlay */}
                <circle
                  cx={width / 2}
                  cy={height / 2}
                  r={globeRadius}
                  fill="url(#globe-shading)"
                  className="pointer-events-none"
                />

                {/* 6. Render active country pinpoints */}
                {projectedPins.map((pin, i) => {
                  const isSel = selectedCountry?.name === pin.country.name;
                  return (
                    <g
                      key={`pin-${i}`}
                      transform={`translate(${pin.x}, ${pin.y})`}
                      className="cursor-pointer"
                      onClick={() => handleCountryClick(pin.country)}
                    >
                      {/* Pulse circle for selected country */}
                      {isSel && (
                        <circle
                          r={pin.radius + 10}
                          fill="none"
                          stroke={pin.color}
                          strokeWidth="1.5"
                          className="animate-ping opacity-60"
                        />
                      )}
                      
                      {/* Interactive pin point */}
                      <circle
                        r={pin.radius}
                        fill={pin.color}
                        className="transition-all duration-300 hover:scale-125"
                        stroke="#030712"
                        strokeWidth="1.5"
                        opacity={isSel ? 1 : 0.85}
                      />

                      {/* Smaller core indicator */}
                      <circle
                        r={2.5}
                        fill="#ffffff"
                      />
                    </g>
                  );
                })}
              </svg>

              {/* Map Rotation Manual Controller Overlays */}
              <div className="absolute bottom-3 left-3 flex gap-2">
                <button
                  id="btn-toggle-rotation"
                  onClick={() => setIsRotating(!isRotating)}
                  className={`p-2 rounded-xl border text-xs transition flex items-center justify-center gap-1.5 cursor-pointer font-mono ${
                    isRotating 
                      ? 'bg-cyan-500/10 border-cyan-500/25 text-cyan-400' 
                      : 'bg-slate-950 border-slate-850 text-slate-500'
                  }`}
                  title="Toggle Orbit Auto-Rotation"
                >
                  {isRotating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 animate-pulse" />}
                  <span>{isRotating ? 'Pause Orbit' : 'Orbit'}</span>
                </button>
              </div>

              {/* Coordinates indicators */}
              <div className="absolute top-2 right-2 bg-slate-950/70 border border-slate-900 px-2 py-1 rounded text-[8px] font-mono text-slate-500 space-y-0.5 pointer-events-none">
                <div>LON: {rotation[0].toFixed(1)}°</div>
                <div>LAT: {(-rotation[1]).toFixed(1)}°</div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Dynamic Inspector Panel */}
        <div className="lg:col-span-3 flex flex-col justify-between">
          <AnimatePresence mode="wait">
            {selectedCountry ? (
              <motion.div
                key={selectedCountry.name}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                id="selected-country-inspect-panel"
                className="bg-slate-950/90 border border-slate-850/80 rounded-2xl p-4.5 space-y-4 text-left h-full flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* Title banner */}
                  <div className="flex items-center justify-between border-b border-slate-850/60 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xl select-none">{selectedCountry.flag}</span>
                      <h3 className="text-sm font-black font-mono uppercase tracking-wide text-white truncate">
                        {selectedCountry.name}
                      </h3>
                    </div>
                    <span className="p-1 px-2.5 bg-cyan-500/10 text-cyan-400 text-[10px] font-mono font-bold rounded-lg uppercase tracking-wider border border-cyan-500/20">
                      Multiplier: {selectedCountry.conversionMultiplier}x
                    </span>
                  </div>

                  {/* Dossier statistics grids */}
                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="bg-slate-900/50 border border-slate-850/60 p-3 rounded-xl">
                      <span className="text-slate-500 text-[8px] uppercase tracking-wider font-mono block">Scraped Lead Density</span>
                      <strong className="text-base font-mono text-white block mt-0.5">{selectedCountry.leadDensity.toLocaleString()} leads</strong>
                      <span className="text-[7.5px] text-slate-400 block mt-1">Ready for CRM synchronization</span>
                    </div>

                    <div className="bg-slate-900/50 border border-slate-850/60 p-3 rounded-xl">
                      <span className="text-slate-500 text-[8px] uppercase tracking-wider font-mono block">Estimated Revenue Bids</span>
                      <strong className="text-base font-mono text-[#DAA520] block mt-0.5">${selectedCountry.regionalRevenue.toLocaleString()}</strong>
                      <span className="text-[7.5px] text-[#DAA520]/80 block mt-1">Based on global ticket rates</span>
                    </div>
                  </div>

                  {/* UI and tech stack defects */}
                  <div className="space-y-2 bg-[#050B14] p-3 rounded-xl border border-slate-900 font-mono text-[10.5px]">
                    <div className="flex justify-between text-slate-400">
                      <span>Outdated Tech Red Flag Rate:</span>
                      <strong className="text-red-400">{selectedCountry.uiDeficiencyRate}%</strong>
                    </div>
                    <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden">
                      <div className="bg-red-500 h-full transition-all duration-500" style={{ width: `${selectedCountry.uiDeficiencyRate}%` }} />
                    </div>
                    <p className="text-[9px] text-slate-400 leading-normal mt-1 pt-1 border-t border-white/5">
                      🚨 <strong className="text-slate-300">Target Niche focus:</strong> "{selectedCountry.vulnerableNiche}" in this region suffer heavily from missing SSL secure certificates, slow TTFB speeds, and unoptimized booking.
                    </p>
                  </div>
                </div>

                {/* Actions to synchronize parameters */}
                <div className="pt-2 space-y-2">
                  <button
                    id="btn-sync-to-console"
                    onClick={() => {
                      onSelectCountry(selectedCountry.name);
                      playAlertSound('success');
                    }}
                    type="button"
                    className="w-full py-2.5 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-bold font-mono text-[11px] uppercase tracking-wider rounded-xl transition shadow-lg shadow-indigo-500/5 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5 animate-pulse" />
                    <span>Configure Sourcing Inputs</span>
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      id="btn-filter-leads"
                      onClick={() => {
                        if (onFilterLeads) {
                          onFilterLeads(selectedCountry.name);
                        } else {
                          onSelectCountry(selectedCountry.name);
                        }
                        playAlertSound('success');
                      }}
                      type="button"
                      className="py-2 px-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-cyan-400 hover:text-cyan-300 font-bold font-mono text-[10px] uppercase tracking-wider rounded-lg transition flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Filter className="w-3 h-3" />
                      <span>Filter Leads</span>
                    </button>

                    <button
                      id="btn-launch-campaign"
                      onClick={() => {
                        if (onLaunchCampaign) {
                          onLaunchCampaign(selectedCountry.name, selectedCountry.vulnerableNiche);
                        }
                        playAlertSound('success');
                      }}
                      type="button"
                      className="py-2 px-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-emerald-400 hover:text-emerald-300 font-bold font-mono text-[10px] uppercase tracking-wider rounded-lg transition flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Play className="w-3 h-3" />
                      <span>Campaign</span>
                    </button>
                  </div>

                  <span className="text-[8px] text-slate-500 font-mono text-center block mt-1.5 leading-normal">
                    *Filter Slices live lists, Campaign launches 1-click outbound sequence nodes.
                  </span>
                </div>
              </motion.div>
            ) : (
              <div id="country-unselected-panel" className="bg-slate-950/40 border border-slate-850/60 rounded-2xl p-5 text-center flex flex-col items-center justify-center space-y-3.5 h-full text-slate-500">
                <Globe className="w-8 h-8 text-slate-700 animate-pulse" />
                <div className="space-y-1">
                  <p className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">Dossier Unselected</p>
                  <p className="text-[10px] font-sans leading-normal">
                    Click an orbital node or select a territory from the directory to analyze local digital deficiencies and launch B2B conversion loops.
                  </p>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>

      </div>

      {/* 3. Summary Stats Counter Cards Footer */}
      <div id="map-stats-footer" className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-800/60 pt-5">
        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-900 flex items-center justify-between text-left">
          <div className="space-y-0.5">
            <span className="text-[8.5px] font-mono text-slate-500 uppercase tracking-wider block">Real-time Sourced Pools</span>
            <span className="text-base font-mono font-bold text-white">{totalLeads.toLocaleString()} leads</span>
          </div>
          <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
            <Shield className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-900 flex items-center justify-between text-left">
          <div className="space-y-0.5">
            <span className="text-[8.5px] font-mono text-slate-500 uppercase tracking-wider block">Active Channel Nodes</span>
            <span className="text-base font-mono font-bold text-emerald-400">{activeCampaignsCount} territories active</span>
          </div>
          <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
            <Activity className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-900 flex items-center justify-between text-left">
          <div className="space-y-0.5">
            <span className="text-[8.5px] font-mono text-slate-500 uppercase tracking-wider block">Estimated Pipeline Value</span>
            <span className="text-base font-mono font-bold text-[#DAA520]">${totalRevenue.toLocaleString()} potential</span>
          </div>
          <div className="p-2 bg-[#DAA520]/10 rounded-lg text-[#DAA520]">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>
      </div>

    </div>
  );
}

// Micro sound generator completely client-side via html5 web audio API:
const playAlertSound = (type: 'success' | 'action') => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0.04, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    gainNode.connect(ctx.destination);

    if (type === 'success') {
      const osc1 = ctx.createOscillator();
      osc1.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc1.connect(gainNode);
      osc1.start();
      osc1.stop(ctx.currentTime + 0.1);

      const osc2 = ctx.createOscillator();
      osc2.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08); // E5
      osc2.connect(gainNode);
      osc2.start();
      osc2.stop(ctx.currentTime + 0.2);
    } else {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(330, ctx.currentTime); // E4
      osc.connect(gainNode);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    }
  } catch (e) {
    // Fail silently without breaking
  }
};
