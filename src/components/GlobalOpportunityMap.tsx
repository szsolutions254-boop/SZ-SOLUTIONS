import React, { useState, useEffect, useRef, useMemo } from 'react';
import * as d3 from 'd3';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe, Shield, Zap, TrendingUp, Filter, RefreshCw, Eye, 
  ArrowRight, Play, Pause, Compass, DollarSign, Flame, Activity, Sparkles 
} from 'lucide-react';

interface CountryOpportunity {
  name: string;
  lat: number;
  lng: number;
  leadDensity: number;
  campaignStatus: 'active' | 'paused' | 'standby' | 'unexplored';
  regionalRevenue: number;
  vulnerableNiche: string;
  uiDeficiencyRate: number;
  flag: string;
  conversionMultiplier: number;
}

interface GlobalOpportunityMapProps {
  onSelectCountry: (countryName: string) => void;
  selectedCountryName?: string;
  onFilterLeads?: (countryName: string) => void;
  onLaunchCampaign?: (countryName: string, industryName: string) => void;
}

export default function GlobalOpportunityMap({ 
  onSelectCountry, 
  selectedCountryName,
  onFilterLeads,
  onLaunchCampaign
}: GlobalOpportunityMapProps) {
  // 1. Dataset representing the 26 supported countries in the Hunter Console
  const countriesData: CountryOpportunity[] = useMemo(() => [
    { name: 'United States', lat: 37.0902, lng: -95.7129, leadDensity: 1450, campaignStatus: 'active', regionalRevenue: 580000, vulnerableNiche: 'Dentists & Orthodontists', uiDeficiencyRate: 72, flag: '🇺🇸', conversionMultiplier: 1.8 },
    { name: 'Canada', lat: 56.1304, lng: -106.3468, leadDensity: 680, campaignStatus: 'active', regionalRevenue: 240000, vulnerableNiche: 'Roofing & Contracting', uiDeficiencyRate: 65, flag: '🇨🇦', conversionMultiplier: 1.5 },
    { name: 'United Kingdom', lat: 55.3781, lng: -3.4360, leadDensity: 920, campaignStatus: 'active', regionalRevenue: 390000, vulnerableNiche: 'Legal & Family Law', uiDeficiencyRate: 78, flag: '🇬🇧', conversionMultiplier: 1.7 },
    { name: 'Australia', lat: -25.2744, lng: 133.7751, leadDensity: 510, campaignStatus: 'paused', regionalRevenue: 185000, vulnerableNiche: 'Luxury Wellness & Spas', uiDeficiencyRate: 59, flag: '🇦🇺', conversionMultiplier: 1.4 },
    { name: 'Germany', lat: 51.1657, lng: 10.4515, leadDensity: 740, campaignStatus: 'standby', regionalRevenue: 310000, vulnerableNiche: 'Medical & Dental Clinics', uiDeficiencyRate: 81, flag: '🇩🇪', conversionMultiplier: 1.6 },
    { name: 'France', lat: 46.2276, lng: 2.2137, leadDensity: 420, campaignStatus: 'unexplored', regionalRevenue: 125000, vulnerableNiche: 'Luxury Lodging & Resort', uiDeficiencyRate: 68, flag: '🇫🇷', conversionMultiplier: 1.3 },
    { name: 'Italy', lat: 41.8719, lng: 12.5674, leadDensity: 390, campaignStatus: 'unexplored', regionalRevenue: 95000, vulnerableNiche: 'Contractor Services', uiDeficiencyRate: 74, flag: '🇮🇹', conversionMultiplier: 1.2 },
    { name: 'Spain', lat: 40.4637, lng: -3.7492, leadDensity: 480, campaignStatus: 'standby', regionalRevenue: 140000, vulnerableNiche: 'Dentists & Orthodontists', uiDeficiencyRate: 83, flag: '🇪🇸', conversionMultiplier: 1.3 },
    { name: 'Netherlands', lat: 52.1326, lng: 5.2913, leadDensity: 350, campaignStatus: 'active', regionalRevenue: 165000, vulnerableNiche: 'Enterprise Tech Services', uiDeficiencyRate: 54, flag: '🇳🇱', conversionMultiplier: 1.6 },
    { name: 'Switzerland', lat: 46.8182, lng: 8.2275, leadDensity: 290, campaignStatus: 'paused', regionalRevenue: 220000, vulnerableNiche: 'Luxury Clinics & Spa', uiDeficiencyRate: 48, flag: '🇨🇭', conversionMultiplier: 1.9 },
    { name: 'Ireland', lat: 53.4129, lng: -8.2439, leadDensity: 310, campaignStatus: 'active', regionalRevenue: 135000, vulnerableNiche: 'Roofers & Builders', uiDeficiencyRate: 71, flag: '🇮🇪', conversionMultiplier: 1.4 },
    { name: 'Sweden', lat: 60.1282, lng: 18.6435, leadDensity: 280, campaignStatus: 'unexplored', regionalRevenue: 85000, vulnerableNiche: 'Dental & Medical Centers', uiDeficiencyRate: 61, flag: '🇸🇪', conversionMultiplier: 1.3 },
    { name: 'Norway', lat: 60.4720, lng: 8.4689, leadDensity: 240, campaignStatus: 'unexplored', regionalRevenue: 90000, vulnerableNiche: 'Home Services', uiDeficiencyRate: 58, flag: '🇳🇴', conversionMultiplier: 1.4 },
    { name: 'Denmark', lat: 56.2639, lng: 9.5018, leadDensity: 260, campaignStatus: 'paused', regionalRevenue: 105000, vulnerableNiche: 'Legal & Law Firms', uiDeficiencyRate: 64, flag: '🇩🇰', conversionMultiplier: 1.3 },
    { name: 'Singapore', lat: 1.3521, lng: 103.8198, leadDensity: 620, campaignStatus: 'active', regionalRevenue: 340000, vulnerableNiche: 'Enterprise Tech & SaaS', uiDeficiencyRate: 52, flag: '🇸🇬', conversionMultiplier: 2.1 },
    { name: 'Malaysia', lat: 4.2105, lng: 101.9758, leadDensity: 380, campaignStatus: 'unexplored', regionalRevenue: 75000, vulnerableNiche: 'Medical & Cosmetic', uiDeficiencyRate: 79, flag: '🇲🇾', conversionMultiplier: 1.2 },
    { name: 'Japan', lat: 36.2048, lng: 138.2529, leadDensity: 810, campaignStatus: 'standby', regionalRevenue: 410000, vulnerableNiche: 'Luxury Spa & Hospitality', uiDeficiencyRate: 85, flag: '🇯🇵', conversionMultiplier: 1.9 },
    { name: 'South Korea', lat: 35.9078, lng: 127.7669, leadDensity: 590, campaignStatus: 'paused', regionalRevenue: 280000, vulnerableNiche: 'Cosmetic & Dental Clinics', uiDeficiencyRate: 76, flag: '🇰🇷', conversionMultiplier: 1.7 },
    { name: 'UAE', lat: 23.4241, lng: 53.8478, leadDensity: 890, campaignStatus: 'active', regionalRevenue: 520000, vulnerableNiche: 'Luxury Hospitality & Builders', uiDeficiencyRate: 69, flag: '🇦🇪', conversionMultiplier: 2.2 },
    { name: 'Saudi Arabia', lat: 23.8859, lng: 45.0792, leadDensity: 640, campaignStatus: 'active', regionalRevenue: 310000, vulnerableNiche: 'Construction & Contractors', uiDeficiencyRate: 73, flag: '🇸🇦', conversionMultiplier: 1.8 },
    { name: 'Qatar', lat: 25.3548, lng: 51.1839, leadDensity: 310, campaignStatus: 'paused', regionalRevenue: 190000, vulnerableNiche: 'Corporate Tech & Wellness', uiDeficiencyRate: 56, flag: '🇶🇦', conversionMultiplier: 2.0 },
    { name: 'Kuwait', lat: 29.3117, lng: 47.4818, leadDensity: 270, campaignStatus: 'unexplored', regionalRevenue: 95000, vulnerableNiche: 'Private Dental Practices', uiDeficiencyRate: 82, flag: '🇰🇼', conversionMultiplier: 1.5 },
    { name: 'Bahrain', lat: 26.0667, lng: 50.5577, leadDensity: 190, campaignStatus: 'unexplored', regionalRevenue: 60000, vulnerableNiche: 'Construction & Builders', uiDeficiencyRate: 70, flag: '🇧🇭', conversionMultiplier: 1.4 },
    { name: 'Oman', lat: 21.5126, lng: 55.9233, leadDensity: 180, campaignStatus: 'unexplored', regionalRevenue: 55000, vulnerableNiche: 'Local Medical Clinics', uiDeficiencyRate: 75, flag: '🇴🇲', conversionMultiplier: 1.3 },
    { name: 'New Zealand', lat: -40.9006, lng: 174.8860, leadDensity: 320, campaignStatus: 'active', regionalRevenue: 110000, vulnerableNiche: 'Roofing & Contracting', uiDeficiencyRate: 60, flag: '🇳🇿', conversionMultiplier: 1.4 },
    { name: 'South Africa', lat: -30.5595, lng: 22.9375, leadDensity: 450, campaignStatus: 'standby', regionalRevenue: 130000, vulnerableNiche: 'Dentists & Plumbers', uiDeficiencyRate: 80, flag: '🇿🇦', conversionMultiplier: 1.3 }
  ], []);

  // 2. Interactive UI States
  const [activeMode, setActiveMode] = useState<'density' | 'campaign' | 'revenue'>('density');
  const [isRotating, setIsRotating] = useState<boolean>(true);
  const [rotationSpeed, setRotationSpeed] = useState<number>(1.2);
  const [hoveredCountry, setHoveredCountry] = useState<CountryOpportunity | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<CountryOpportunity | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Globe rotation values [lambda (longitude), phi (latitude), gamma (roll)]
  const [rotation, setRotation] = useState<[number, number, number]>([10, -25, 0]);

  // Svg element refs
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; rot: [number, number, number] } | null>(null);

  // Live map telemetry feedback lines
  const [liveTelemetries, setLiveTelemetries] = useState<Array<{ id: string; msg: string; timestamp: string }>>([]);

  // Generate automated logs
  useEffect(() => {
    const events = [
      '🛰️ Telemetry Ping: United States density lock established at 1,450 verified nodes.',
      '🚀 Campaign Launch: Dispatched 42 personalized AI emails to Dubai (UAE).',
      '💎 Revenue Scan: Saudi Arabia enterprise pipelines valued at $310k target ROI.',
      '⚡ Audit Sweep: Germany Medical clinics reveal 81% mobile responsive layout deficiency.',
      '🌐 Network Handshake: Tokyo (Japan) DNS MX servers verified. Deliverability at 99%.',
      '🤖 AI Concierge: Deployed chatbot reservation funnels to 18 Singapore tech targets.',
      '🔥 Opportunity Spike: London (UK) roofing leads registered active high-buying intent.',
      '🔍 Scraper Active: Harvesting Plumbers in Sydney, Melbourne, Brisbane (Australia).'
    ];

    // Seed initial logs
    setLiveTelemetries([
      { id: 't1', msg: events[0], timestamp: '14:36:01' },
      { id: 't2', msg: events[1], timestamp: '14:36:12' },
      { id: 't3', msg: events[2], timestamp: '14:36:28' }
    ]);

    const interval = setInterval(() => {
      const randomEvent = events[Math.floor(Math.random() * events.length)];
      const now = new Date();
      const timeStr = now.toTimeString().split(' ')[0];
      setLiveTelemetries(prev => [
        { id: `t_${Date.now()}`, msg: randomEvent, timestamp: timeStr },
        ...prev.slice(0, 4)
      ]);
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  // Sync selected country inside the map when changed from parent
  useEffect(() => {
    if (selectedCountryName) {
      const match = countriesData.find(c => c.name.toLowerCase() === selectedCountryName.toLowerCase());
      if (match) {
        setSelectedCountry(match);
        // Pan globe to center the selected country
        setRotation([-match.lng, -match.lat, 0]);
      }
    }
  }, [selectedCountryName, countriesData]);

  // Automatically rotate the globe if enabled
  useEffect(() => {
    if (!isRotating) return;
    let animFrame: number;
    const tick = () => {
      setRotation(prev => [prev[0] + (rotationSpeed * 0.2), prev[1], prev[2]]);
      animFrame = requestAnimationFrame(tick);
    };
    animFrame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animFrame);
  }, [isRotating, rotationSpeed]);

  // Compute D3 Projection and Paths
  const width = 360;
  const height = 360;
  const radiusOffset = 150; // globe radius

  const projection = useMemo(() => {
    return d3.geoOrthographic()
      .scale(radiusOffset)
      .translate([width / 2, height / 2])
      .rotate(rotation)
      .clipAngle(90);
  }, [rotation]);

  const pathGenerator = useMemo(() => {
    return d3.geoPath().projection(projection);
  }, [projection]);

  // Simple graticule (lines of longitude and latitude)
  const graticule = useMemo(() => {
    return d3.geoGraticule()();
  }, []);

  // Filter countries based on filters
  const filteredCountries = useMemo(() => {
    return countriesData.filter(c => {
      const statusMatch = filterStatus === 'all' || c.campaignStatus === filterStatus;
      const searchMatch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.vulnerableNiche.toLowerCase().includes(searchQuery.toLowerCase());
      return statusMatch && searchMatch;
    });
  }, [countriesData, filterStatus, searchQuery]);

  // Handle Drag interaction on SVG
  const handleMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    setIsRotating(false); // Stop auto-rotation during user drag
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
    
    // Convert drag movement to spherical rotation changes
    const sensitivity = 0.25;
    const nextLambda = dragStartRef.current.rot[0] + dx * sensitivity;
    const nextPhi = Math.max(-80, Math.min(80, dragStartRef.current.rot[1] - dy * sensitivity));
    
    setRotation([nextLambda, nextPhi, dragStartRef.current.rot[2]]);
  };

  const handleMouseUp = () => {
    dragStartRef.current = null;
  };

  // Click handler on a country plotted point
  const handleCountryClick = (country: CountryOpportunity) => {
    setSelectedCountry(country);
    // Pan globe to make this country central
    setRotation([-country.lng, -country.lat, 0]);
    onSelectCountry(country.name);
  };

  // Helper colors based on visual theme mode
  const getCountryPinColor = (country: CountryOpportunity) => {
    if (activeMode === 'campaign') {
      switch (country.campaignStatus) {
        case 'active': return '#10b981'; // Emerald
        case 'paused': return '#f59e0b'; // Amber
        case 'standby': return '#6366f1'; // Indigo
        case 'unexplored': return '#64748b'; // Slate
      }
    } else if (activeMode === 'revenue') {
      // Golden values scale
      if (country.regionalRevenue >= 400000) return '#DAA520'; // Premium Gold
      if (country.regionalRevenue >= 200000) return '#fbbf24'; // Warm Yellow
      return '#f59e0b'; // Amber
    } else {
      // Lead density
      if (country.leadDensity >= 800) return '#ef4444'; // Red (hot spots)
      if (country.leadDensity >= 400) return '#3b82f6'; // Blue
      return '#22d3ee'; // Cyan (chilled density)
    }
  };

  // Render variables for pins (only visible if on front face of the 3D globe sphere)
  const projectedPins = useMemo(() => {
    return filteredCountries.map(c => {
      const coords = projection([c.lng, c.lat]);
      if (!coords) return null;

      // Determine if coordinate is on the visible front hemisphere (clip path geometry math check)
      const currentRotation = projection.rotate();
      const distance = d3.geoDistance([c.lng, c.lat], [-currentRotation[0], -currentRotation[1]]);
      const isVisible = distance < Math.PI / 2;

      return {
        country: c,
        x: coords[0],
        y: coords[1],
        isVisible,
        color: getCountryPinColor(c),
        radius: activeMode === 'density' 
          ? Math.max(4, Math.min(12, 4 + (c.leadDensity / 220))) 
          : activeMode === 'revenue' 
            ? Math.max(4, Math.min(14, 4 + (c.regionalRevenue / 75000)))
            : 6 // campaign status fixed sizes
      };
    }).filter(p => p !== null && p.isVisible);
  }, [filteredCountries, projection, activeMode]);

  // Total summarized stats of loaded countries
  const totalLeads = useMemo(() => countriesData.reduce((acc, curr) => acc + curr.leadDensity, 0), [countriesData]);
  const totalRevenue = useMemo(() => countriesData.reduce((acc, curr) => acc + curr.regionalRevenue, 0), [countriesData]);
  const activeCampaignsCount = useMemo(() => countriesData.filter(c => c.campaignStatus === 'active').length, [countriesData]);

  return (
    <div id="opportunity-map-card" className="bg-[#0b0f19]/90 border border-slate-800 rounded-3xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.6)] space-y-6 text-slate-300">
      
      {/* 1. Header with Visual Title and Mode Selector */}
      <div id="map-header-panel" className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 border-b border-slate-800/60 pb-5">
        <div className="space-y-1 text-left">
          <span className="p-1 px-2.5 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[9.5px] font-mono uppercase tracking-widest rounded-full font-bold inline-flex items-center gap-1.5 animate-pulse">
            <Compass className="w-3 h-3 text-cyan-400" />
            3D SPATIAL INTEL NETWORK
          </span>
          <h2 className="text-xl font-extrabold text-white uppercase font-mono tracking-tight flex items-center gap-2">
            Global Opportunity Heatmap
          </h2>
          <p className="text-xs text-slate-400 font-sans font-light">
            Drag the globe with your mouse. Hover or click global nodes to deploy targeted local B2B scanners.
          </p>
        </div>

        {/* Display Metric Selectors */}
        <div id="mode-selectors-container" className="flex flex-wrap items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-850 self-start xl:self-center">
          <button
            id="btn-mode-density"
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
            id="btn-mode-campaign"
            onClick={() => { setActiveMode('campaign'); }}
            type="button"
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold tracking-wider uppercase transition flex items-center gap-1.5 cursor-pointer ${
              activeMode === 'campaign'
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            Campaign Status
          </button>
          <button
            id="btn-mode-revenue"
            onClick={() => { setActiveMode('revenue'); }}
            type="button"
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold tracking-wider uppercase transition flex items-center gap-1.5 cursor-pointer ${
              activeMode === 'revenue'
                ? 'bg-[#DAA520]/15 text-[#DAA520] border border-[#DAA520]/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            Revenue Heatmap
          </button>
        </div>
      </div>

      {/* 2. Interactive Search & Quick Filters Bar */}
      <div id="map-filters-bar" className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
        {/* Text Input */}
        <div className="relative">
          <input
            id="map-text-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search country or niche focus..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 px-3 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
          />
        </div>

        {/* Quick Filter Status dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase font-mono text-slate-500 font-bold shrink-0">Filter Status:</span>
          <select
            id="map-status-filter"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-slate-300 font-mono cursor-pointer focus:outline-none"
          >
            <option value="all">All Channels</option>
            <option value="active">🟢 Active Campaigns</option>
            <option value="paused">🟡 Paused Senders</option>
            <option value="standby">🟣 High-Potential Standby</option>
            <option value="unexplored">⚫ Unexplored Territories</option>
          </select>
        </div>

        {/* Speed & Rotation Slider bar */}
        <div className="bg-slate-950 border border-slate-850 p-2 rounded-xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              id="btn-toggle-rotation"
              onClick={() => setIsRotating(!isRotating)}
              type="button"
              className={`p-1 rounded cursor-pointer hover:bg-slate-900 transition ${isRotating ? 'text-cyan-400' : 'text-slate-500'}`}
              title={isRotating ? "Pause Rotation" : "Play Rotation"}
            >
              {isRotating ? <Pause className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '4s' }} /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <span className="text-[9px] uppercase font-mono text-slate-400 font-bold">Spin Velocity</span>
          </div>
          <input
            id="map-rotation-speed-slider"
            type="range"
            min="0.2"
            max="4"
            step="0.2"
            value={rotationSpeed}
            onChange={(e) => setRotationSpeed(parseFloat(e.target.value))}
            className="w-24 bg-slate-900 accent-cyan-500 h-1 rounded-full cursor-pointer"
          />
          <span className="text-[9px] font-mono text-cyan-400 font-bold">{rotationSpeed.toFixed(1)}x</span>
        </div>
      </div>

      {/* 3. Main Stage: 3D SVG Canvas & Sidebar Dossier Split */}
      <div id="map-main-stage" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Side: 3D Orthographic SVG Dome */}
        <div id="globe-viewport-panel" className="lg:col-span-7 bg-[#050913] border border-slate-850 rounded-2xl flex flex-col items-center justify-center p-4 relative overflow-hidden min-h-[380px] select-none">
          {/* Subtle backlighting cyber lines & grids */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.06)_0%,transparent_75%)] pointer-events-none" />
          
          {/* Circular atmosphere glow backing the SVG */}
          <div className="absolute w-[304px] h-[304px] rounded-full border border-cyan-500/15 bg-cyan-950/[0.03] shadow-[0_0_40px_rgba(6,182,212,0.1)] pointer-events-none" />

          {/* D3 Projected SVG Globe */}
          <svg
            id="d3-svg-globe"
            ref={svgRef}
            width={width}
            height={height}
            className="cursor-grab active:cursor-grabbing z-10"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            {/* 1. Defs for gradients */}
            <defs>
              <radialGradient id="globeGrad" cx="50%" cy="50%" r="50%" fx="30%" fy="30%">
                <stop offset="0%" stopColor="#0d1f3b" />
                <stop offset="70%" stopColor="#050a14" />
                <stop offset="100%" stopColor="#010307" />
              </radialGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* 2. Globe Water Sphere Sphere Backing */}
            <circle
              cx={width / 2}
              cy={height / 2}
              r={radiusOffset}
              fill="url(#globeGrad)"
              stroke="#1e293b"
              strokeWidth="1.5"
            />

            {/* 3. SVG D3 Graticule Lines */}
            <path
              d={pathGenerator(graticule) || undefined}
              fill="none"
              stroke="rgba(6,182,212,0.08)"
              strokeWidth="1"
            />

            {/* 4. Plotted interactive nodes on the hemisphere */}
            {projectedPins.map((p, idx) => {
              const isSelected = selectedCountry?.name === p.country.name;
              return (
                <g key={p.country.name} className="group/pin">
                  {/* Outer pulse indicator on hover or select */}
                  {(isSelected || hoveredCountry?.name === p.country.name) && (
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={p.radius * 2.5}
                      fill="none"
                      stroke={p.color}
                      strokeWidth="1"
                      className="animate-ping"
                      style={{ transformOrigin: `${p.x}px ${p.y}px`, animationDuration: '1.8s' }}
                    />
                  )}

                  {/* Radiating beacon rings */}
                  {p.country.campaignStatus === 'active' && (
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={p.radius * 1.8}
                      fill="none"
                      stroke={p.color}
                      strokeWidth="1.2"
                      className="animate-pulse"
                      style={{ opacity: 0.6 }}
                    />
                  )}

                  {/* Core node coordinate point */}
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isSelected ? p.radius + 3 : p.radius}
                    fill={p.color}
                    stroke="#000"
                    strokeWidth={isSelected ? "2" : "1.2"}
                    className="cursor-pointer transition-all duration-350"
                    onMouseEnter={() => setHoveredCountry(p.country)}
                    onMouseLeave={() => setHoveredCountry(null)}
                    onClick={() => handleCountryClick(p.country)}
                  />

                  {/* Tiny floating labels above points */}
                  {(isSelected || hoveredCountry?.name === p.country.name) && (
                    <text
                      x={p.x}
                      y={p.y - p.radius - 8}
                      textAnchor="middle"
                      fill="#fff"
                      fontSize="9"
                      fontFamily="monospace"
                      fontWeight="bold"
                      className="bg-black/80 px-1 select-none pointer-events-none drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]"
                    >
                      {p.country.flag} {p.country.name}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Compass grid overlay details in corners */}
          <div className="absolute top-3 left-3 text-[9px] font-mono text-slate-500 uppercase flex items-center gap-1.5 tracking-wider">
            <Compass className="w-3.5 h-3.5 text-slate-500" />
            <span>Rot: {Math.round(rotation[0])}° λ, {Math.round(rotation[1])}° φ</span>
          </div>

          <div className="absolute top-3 right-3 flex items-center gap-1.5 text-[8.5px] font-mono text-emerald-400 bg-emerald-500/5 border border-emerald-500/20 px-2 py-0.5 rounded uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
            <span>Global GIS Live</span>
          </div>

          {/* Hover Instant Tooltip */}
          <AnimatePresence>
            {hoveredCountry && (
              <motion.div
                id="globe-instant-tooltip"
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="absolute bottom-4 left-4 right-4 bg-[#030712]/95 border border-slate-800 p-3.5 rounded-xl z-20 text-left shadow-2xl space-y-1.5 pointer-events-none"
              >
                <div className="flex justify-between items-center border-b border-white/5 pb-1.5">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span className="text-sm select-none">{hoveredCountry.flag}</span>
                    <span>{hoveredCountry.name} Opportunity Matrix</span>
                  </span>
                  <span className={`text-[8px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${
                    hoveredCountry.campaignStatus === 'active' 
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                      : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}>
                    {hoveredCountry.campaignStatus} campaign
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[10px] font-mono pt-1">
                  <div>
                    <span className="text-slate-500 block uppercase text-[8px]">Density</span>
                    <strong className="text-cyan-400">{hoveredCountry.leadDensity} active leads</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block uppercase text-[8px]">Target Niche</span>
                    <strong className="text-white truncate block max-w-[120px]">{hoveredCountry.vulnerableNiche}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block uppercase text-[8px]">Revenue potential</span>
                    <strong className="text-[#DAA520] font-extrabold">${hoveredCountry.regionalRevenue.toLocaleString()}</strong>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Side: Detailed Country Dossier card & live logs ticker */}
        <div id="globe-dossier-panel" className="lg:col-span-5 flex flex-col justify-between space-y-4">
          
          {/* Selected Country dossier details */}
          <div id="country-intel-card" className="bg-slate-950/80 border border-slate-850 p-5 rounded-2xl flex-1 flex flex-col justify-between">
            <AnimatePresence mode="wait">
              {selectedCountry ? (
                <motion.div
                  key={selectedCountry.name}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4 text-left"
                >
                  {/* Country Title Header */}
                  <div className="flex justify-between items-start border-b border-slate-850 pb-3">
                    <div className="space-y-0.5">
                      <span className="text-[8.5px] font-mono text-[#DAA520] font-bold uppercase tracking-widest block">GIS SECURE RECORDS</span>
                      <h3 className="text-base font-black text-white flex items-center gap-2">
                        <span className="text-xl select-none">{selectedCountry.flag}</span>
                        {selectedCountry.name} dossier
                      </h3>
                    </div>
                    <span className="p-1 px-2.5 bg-cyan-500/10 text-cyan-400 text-[10px] font-mono font-bold rounded-lg uppercase tracking-wider border border-cyan-500/20">
                      Multiplier: {selectedCountry.conversionMultiplier}x
                    </span>
                  </div>

                  {/* Dossier statistics grids */}
                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="bg-slate-900/50 border border-slate-850/60 p-3 rounded-xl">
                      <span className="text-slate-500 text-[8px] uppercase tracking-wider font-mono block">Scrape Lead Count</span>
                      <strong className="text-lg font-mono text-white block mt-0.5">{selectedCountry.leadDensity.toLocaleString()}</strong>
                      <span className="text-[7.5px] text-slate-400 block mt-1">Ready for CRM integration</span>
                    </div>

                    <div className="bg-slate-900/50 border border-slate-850/60 p-3 rounded-xl">
                      <span className="text-slate-500 text-[8px] uppercase tracking-wider font-mono block">Estimated Annual Rev</span>
                      <strong className="text-lg font-mono text-[#DAA520] block mt-0.5">${selectedCountry.regionalRevenue.toLocaleString()}</strong>
                      <span className="text-[7.5px] text-[#DAA520]/80 block mt-1">Based on median bidding price</span>
                    </div>
                  </div>

                  {/* Specific gaps & design deficiencies analysis */}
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
                        <span>Launch Campaign</span>
                      </button>
                    </div>

                    <span className="text-[8px] text-slate-500 font-mono text-center block mt-1.5 leading-normal">
                      *Clicking Filter Slices the live leads lists, while Campaign executes 1-click B2B sequence nodes.
                    </span>
                  </div>

                </motion.div>
              ) : (
                <div key="empty" className="py-20 text-center space-y-3 flex-1 flex flex-col justify-center">
                  <Globe className="w-10 h-10 text-slate-700 mx-auto animate-pulse" />
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-white font-mono uppercase tracking-widest">NO COUNTRY SELECTED</p>
                    <p className="text-xs text-slate-500 max-w-xs mx-auto">Click a glowing node on the 3D rotating globe sphere to compile regional B2B vulnerability logs.</p>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* 4. Live map telemetry webhook logging lines */}
          <div id="live-telemetry-hud" className="bg-[#040810] border border-slate-850 p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between border-b border-slate-900 pb-1.5">
              <span className="text-[8.5px] font-mono text-slate-500 uppercase tracking-widest font-black flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-ping inline-block" />
                LIVE CRAWLER PIPELINE WEBHOOKS
              </span>
              <span className="text-[8px] font-mono text-slate-600">POLLING: 1s</span>
            </div>
            
            <div className="space-y-1.5 max-h-24 overflow-y-auto scrollbar-none text-left">
              {liveTelemetries.map((tele) => (
                <div key={tele.id} className="flex justify-between items-start gap-2 font-mono text-[9px] text-slate-400 hover:text-white transition leading-normal">
                  <span className="text-cyan-500/80 shrink-0 select-none font-bold">[{tele.timestamp}]</span>
                  <span className="truncate flex-1">{tele?.msg || 'Processing telemetry...'}</span>
                  <span className="text-slate-600 text-[8px] uppercase shrink-0 select-none">OK</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* 5. Summary Stats Counter Cards Footer */}
      <div id="map-stats-footer" className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-800/60 pt-5">
        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-900 flex items-center justify-between text-left">
          <div className="space-y-0.5">
            <span className="text-[8.5px] font-mono text-slate-500 uppercase tracking-wider block">Global Pool Density</span>
            <span className="text-base font-mono font-bold text-white">{totalLeads.toLocaleString()} leads</span>
          </div>
          <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
            <Shield className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-900 flex items-center justify-between text-left">
          <div className="space-y-0.5">
            <span className="text-[8.5px] font-mono text-slate-500 uppercase tracking-wider block">Active Campaigned Nodes</span>
            <span className="text-base font-mono font-bold text-emerald-400">{activeCampaignsCount} territories active</span>
          </div>
          <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
            <Activity className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-900 flex items-center justify-between text-left">
          <div className="space-y-0.5">
            <span className="text-[8.5px] font-mono text-slate-500 uppercase tracking-wider block">Est. Revenue Bids Pipeline</span>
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

// Micro function to synthesize digital chimes client-side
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
