import React, { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Camera, RefreshCw, Layers, CheckCircle, AlertTriangle, Play, Pause, Zap, CreditCard, Link } from 'lucide-react';
import { propertyLookupData } from '../data/properties';
import { cardLookupData } from '../data/cards';
import { playSuccessBeep, playFailBeep } from '../utils/audio';
import { Player } from '../types';

interface ScannerOverlayProps {
  onScanSuccess: (data: string) => void;
  activePlayerName: string | null;
  players: Record<string, Player>;
}

export default function ScannerOverlay({ onScanSuccess, activePlayerName, players }: ScannerOverlayProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  
  // Use both state and refs to prevent stale closures in the animation loop
  const [lastScannedKey, setLastScannedKey] = useState<string | null>(null);
  const lastScannedKeyRef = useRef<string | null>(null);
  const onScanSuccessRef = useRef(onScanSuccess);

  // Keep callback ref updated
  useEffect(() => {
    onScanSuccessRef.current = onScanSuccess;
  }, [onScanSuccess]);

  const [selectedSimType, setSelectedSimType] = useState<'PROP' | 'CARD' | 'DEBIT'>('PROP');
  const [simSearchTerm, setSimSearchTerm] = useState('');
  const [scanMode, setScanMode] = useState<'camera' | 'simulator'>('simulator');
  
  // State for typing arbitrary physical/digital debit card scan
  const [customNfcTag, setCustomNfcTag] = useState('NFC_REG_SECRET_1');

  // Continual processing loop for camera
  useEffect(() => {
    let animationFrameId: number;
    let stream: MediaStream | null = null;

    async function startCamera() {
      try {
        setCameraError(null);
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.setAttribute('playsinline', 'true'); // Required for iOS
          videoRef.current.play();
          setCameraActive(true);
          tick();
        }
      } catch (err: any) {
        setCameraActive(false);
        setCameraError(err.message || 'Could not access background camera');
        setScanMode('simulator'); // fallback automatically
      }
    }

    // Process live pixels
    function tick() {
      const video = videoRef.current;
      if (video && video.readyState >= 2) {
        const canvas = canvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            canvas.width = 300;
            canvas.height = 300;
            
            const videoWidth = video.videoWidth;
            const videoHeight = video.videoHeight;
            const minDim = Math.min(videoWidth, videoHeight);
            
            if (minDim > 0) {
              ctx.drawImage(
                video,
                (videoWidth - minDim) / 2,
                (videoHeight - minDim) / 2,
                minDim,
                minDim,
                0,
                0,
                300,
                300
              );

              const imageData = ctx.getImageData(0, 0, 300, 300);
              const code = jsQR(imageData.data, imageData.width, imageData.height, {
                inversionAttempts: 'dontInvert'
              });

              if (code && code.data) {
                const scannedValue = code.data.trim();
                // Prevent rapid double triggering of the same code
                if (scannedValue !== lastScannedKeyRef.current) {
                  lastScannedKeyRef.current = scannedValue;
                  setLastScannedKey(scannedValue);
                  playSuccessBeep();
                  onScanSuccessRef.current(scannedValue);

                  // Cooldown timeout
                  setTimeout(() => {
                    lastScannedKeyRef.current = null;
                    setLastScannedKey(null);
                  }, 3000);
                }
              }
            }
          }
        }
      }
      if (scanMode === 'camera') {
        animationFrameId = requestAnimationFrame(tick);
      }
    }

    if (scanMode === 'camera') {
      startCamera();
    } else {
      setCameraActive(false);
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [scanMode]);

  // Handle emulator triggers
  const handleSimTrigger = (id: string) => {
    playSuccessBeep();
    onScanSuccess(id);
  };

  // Filter lists based on search term
  const filteredProperties = Object.values(propertyLookupData).filter(p =>
    p.name.toLowerCase().includes(simSearchTerm.toLowerCase()) ||
    p.colorGroup.toLowerCase().includes(simSearchTerm.toLowerCase())
  );

  const filteredCards = Object.values(cardLookupData).filter(c =>
    c.description.toLowerCase().includes(simSearchTerm.toLowerCase()) ||
    c.type.toLowerCase().includes(simSearchTerm.toLowerCase())
  );

  const playerList = Object.values(players) as Player[];

  return (
    <div id="scanner-viewport-component" className="bg-[#151515] rounded-xl border border-white/10 text-[#F2F2F2] overflow-hidden shadow-xl relative">
      {/* Absolute corner ornament matching Artistic Flair accent-box */}
      <div className="absolute top-0 right-0 w-3.5 h-3.5 bg-[#FF4E00]" />

      {/* Target active player banner */}
      <div className="bg-[#0F0F0F] border-b border-white/10 px-6 py-3.5 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center space-x-2">
          <Zap className="h-4 w-4 text-[#FF4E00] animate-pulse" />
          <span className="text-xs font-semibold text-white uppercase tracking-wider">
            {activePlayerName ? `Active Register: ${activePlayerName}` : "Register scan to execute digital transfers"}
          </span>
        </div>
        <div className="flex space-x-1 bg-[#151515] p-1 rounded-lg border border-white/10">
          <button
            type="button"
            id="scan-simulator-trigger"
            onClick={() => setScanMode('simulator')}
            className={`px-3 py-1 text-xs rounded font-bold uppercase transition cursor-pointer ${
              scanMode === 'simulator' ? 'bg-[#FF4E00] text-white shadow-sm' : 'text-white/40 hover:text-white'
            }`}
          >
            Digital Simulator
          </button>
          <button
            type="button"
            id="scan-camera-trigger"
            onClick={() => setScanMode('camera')}
            className={`px-3 py-1 text-xs rounded font-bold uppercase flex items-center space-x-1 transition cursor-pointer ${
              scanMode === 'camera' ? 'bg-[#FF4E00] text-white shadow-sm' : 'text-white/40 hover:text-white'
            }`}
          >
            <Camera className="h-3 w-3 mr-0.5" />
            <span>Web Camera</span>
          </button>
        </div>
      </div>

      <div className="p-6">
        {scanMode === 'camera' ? (
          <div className="relative flex flex-col items-center justify-center">
            {/* Mirror Canvas or Video Feed */}
            <div className="relative h-64 w-64 rounded-xl border-2 border-dashed border-[#FF4E00]/40 overflow-hidden bg-[#0F0F0F] flex items-center justify-center">
              <video
                ref={videoRef}
                className="absolute inset-0 h-full w-full object-cover opacity-70"
                muted
                playsInline
              />
              <canvas ref={canvasRef} className="hidden" />

              {/* Laser Target Overlay */}
              <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 h-0.5 bg-[#FF4E00] shadow-[0_0_10px_#FF4E00] animate-bounce" />
              <div className="absolute inset-4 border border-white/5 rounded-lg pointer-events-none" />

              {!cameraActive && !cameraError && (
                <div id="camera-loading-state" className="absolute text-center bg-[#0F0F0F]/90 inset-0 flex flex-col items-center justify-center p-4">
                  <RefreshCw className="h-8 w-8 text-[#FF4E00] animate-spin mb-2" />
                  <p className="text-xs text-white/50 uppercase tracking-widest font-semibold">Requesting camera feed...</p>
                </div>
              )}

              {cameraError && (
                <div id="camera-error-banner" className="absolute text-center bg-[#0F0F0F] inset-0 flex flex-col items-center justify-center p-4">
                  <AlertTriangle className="h-8 w-8 text-[#FF4E00] mb-2" />
                  <p className="text-xs text-white uppercase tracking-wider font-bold mb-1">Hardware Busy</p>
                  <p className="text-[10px] text-white/50 max-w-xs">{cameraError}</p>
                </div>
              )}
            </div>
            
            <p className="text-xs text-white/40 mt-4 text-center uppercase tracking-wider font-medium">
              Position debit QR or deed stickers inside targeting crosshair.
            </p>
          </div>
        ) : (
          <div className="flex flex-col">
            {/* Simulator Control Panel */}
            <div className="flex space-x-1 mb-4 bg-[#0F0F0F] p-1.5 rounded-lg border border-white/10">
              <button
                type="button"
                id="sim-type-prop"
                onClick={() => { setSelectedSimType('PROP'); setSimSearchTerm(''); }}
                className={`flex-1 py-1.5 text-[10px] font-bold uppercase rounded-md transition cursor-pointer ${
                  selectedSimType === 'PROP' ? 'bg-[#FF4E00] text-white' : 'text-white/40 hover:text-white'
                }`}
              >
                Board Properties
              </button>
              <button
                type="button"
                id="sim-type-card"
                onClick={() => { setSelectedSimType('CARD'); setSimSearchTerm(''); }}
                className={`flex-1 py-1.5 text-[10px] font-bold uppercase rounded-md transition cursor-pointer ${
                  selectedSimType === 'CARD' ? 'bg-[#FF4E00] text-white' : 'text-white/40 hover:text-white'
                }`}
              >
                Chance / Chest
              </button>
              <button
                type="button"
                id="sim-type-debit"
                onClick={() => { setSelectedSimType('DEBIT'); setSimSearchTerm(''); }}
                className={`flex-1 py-1.5 text-[10px] font-bold uppercase rounded-md transition cursor-pointer flex items-center justify-center space-x-1 ${
                  selectedSimType === 'DEBIT' ? 'bg-[#FF4E00] text-white' : 'text-white/40 hover:text-white'
                }`}
              >
                <CreditCard className="h-3 w-3 shrink-0" />
                <span>NFC Debit Cards</span>
              </button>
            </div>

            {selectedSimType !== 'DEBIT' && (
              <input
                id="sim-search-input"
                type="text"
                placeholder={`Search ${selectedSimType === 'PROP' ? 'by street name or color...' : 'by event action description...'}`}
                value={simSearchTerm}
                onChange={(e) => setSimSearchTerm(e.target.value)}
                className="w-full bg-[#0F0F0F] border border-white/10 rounded-lg py-2.5 px-4 text-xs text-white placeholder:text-white/20 focus:outline-none focus:border-[#FF4E00] transition mb-3"
              />
            )}

            {/* List box height lock */}
            <div className="h-48 overflow-y-auto pr-1 space-y-2">
              {selectedSimType === 'PROP' && (
                filteredProperties.map(prop => (
                  <button
                    key={prop.id}
                    type="button"
                    id={`sim-trigger-prop-${prop.id}`}
                    onClick={() => handleSimTrigger(prop.id)}
                    className="w-full flex items-center justify-between p-3 rounded-lg border border-white/10 bg-[#0F0F0F] hover:bg-[#1C1C1C] hover:border-[#FF4E00]/50 transition text-left group cursor-pointer"
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className="w-3 h-3 rounded-full shadow-sm blink-subtle"
                        style={{
                          backgroundColor:
                            prop.colorGroup === 'Brown' ? '#795548' :
                            prop.colorGroup === 'LightBlue' ? '#87CEEB' :
                            prop.colorGroup === 'Pink' ? '#FF69B4' :
                            prop.colorGroup === 'Orange' ? '#FF8C00' :
                            prop.colorGroup === 'Red' ? '#FF0000' :
                            prop.colorGroup === 'Yellow' ? '#FFD700' :
                            prop.colorGroup === 'Green' ? '#008000' :
                            prop.colorGroup === 'DarkBlue' ? '#00008B' :
                            prop.colorGroup === 'Railroads' ? '#333333' : '#a855f7'
                        }}
                      />
                      <div>
                        <p className="text-xs font-bold text-white group-hover:text-[#FF4E00] transition">{prop.name}</p>
                        <p className="text-[10px] text-white/50 uppercase tracking-wider font-medium mt-0.5">
                          {prop.colorGroup} • VALUE: <span className="font-serif italic text-white/70">£{prop.cost}</span>
                        </p>
                      </div>
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-wider text-white/50 group-hover:text-white group-hover:bg-[#FF4E00] transition bg-[#151515] py-1 px-3 rounded-md border border-white/10">
                      Scan
                    </span>
                  </button>
                ))
              )}

              {selectedSimType === 'CARD' && (
                filteredCards.map(cd => (
                  <button
                    key={cd.id}
                    type="button"
                    id={`sim-trigger-card-${cd.id}`}
                    onClick={() => handleSimTrigger(cd.id)}
                    className="w-full flex items-center justify-between p-3 rounded-lg border border-white/10 bg-[#0F0F0F] hover:bg-[#1C1C1C] hover:border-[#FF4E00]/50 transition text-left group cursor-pointer"
                  >
                    <div>
                      <span className={`inline-block text-[8px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider mb-1 bg-white/5 border border-white/10 text-white/75`}>
                        {cd.type}
                      </span>
                      <p className="text-xs text-white line-clamp-1 group-hover:text-[#FF4E00] transition pr-2">{cd.description}</p>
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-wider text-white/50 group-hover:text-white group-hover:bg-[#FF4E00] transition bg-[#151515] py-1 px-3 rounded-md border border-white/10 whitespace-nowrap">
                      Draw
                    </span>
                  </button>
                ))
              )}

              {selectedSimType === 'DEBIT' && (
                <div className="space-y-3">
                  
                  {/* Explainer */}
                  <div className="p-3 bg-indigo-950/20 border border-indigo-800/20 rounded-lg text-indigo-300 text-[10px] uppercase font-mono tracking-wider leading-relaxed">
                    Swipe a candidate's linked debit tag to immediately open their profile window on the controller desk! Or mock tap a custom tag name below to register or link.
                  </div>

                  {/* Registered Lists */}
                  <div className="space-y-2">
                    {playerList.map(p => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between p-2.5 rounded-lg border border-white/5 bg-[#0F0F0F]"
                      >
                        <div>
                          <p className="text-xs font-bold text-white uppercase tracking-wider">{p.token} {p.name}</p>
                          {p.nfcUid ? (
                            <p className="text-[9px] font-mono text-emerald-400 uppercase tracking-widest mt-1">
                              ✓ LINKED: <span className="underline">{p.nfcUid}</span>
                            </p>
                          ) : (
                            <p className="text-[9px] font-mono text-amber-500 uppercase tracking-widest mt-1">
                              ⚠️ NO DEBIT TAG LINKED
                            </p>
                          )}
                        </div>
                        
                        {p.nfcUid && (
                          <button
                            type="button"
                            id={`sim-swipe-${p.id}`}
                            onClick={() => handleSimTrigger(p.nfcUid!)}
                            className="text-[9px] font-mono tracking-widest font-bold uppercase py-1 px-2.5 bg-indigo-600 hover:bg-indigo-500 border border-indigo-500 rounded text-white transition-all cursor-pointer"
                          >
                            💳 Tap Card
                          </button>
                        )}
                      </div>
                    ))}

                    {playerList.length === 0 && (
                      <p className="text-xs text-white/30 italic text-center py-6">No enrolled candidates available.</p>
                    )}
                  </div>

                  {/* Custom NFC tag generator to simulate tap of any plastic tag */}
                  <div className="border-t border-white/5 pt-3.5 space-y-2">
                    <label className="text-[9px] uppercase font-bold text-white/50 tracking-widest font-mono block">Simulate Raw Hardware Swipe</label>
                    <div className="flex gap-2">
                      <input
                        id="custom-nfc-tag-input"
                        type="text"
                        value={customNfcTag}
                        onChange={(e) => setCustomNfcTag(e.target.value)}
                        placeholder="Tag code e.g. DEBIT_COSMIC"
                        className="flex-1 bg-[#0F0F0F] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white font-mono focus:outline-none"
                      />
                      <button
                        type="button"
                        id="btn-trigger-custom-nfc"
                        onClick={() => handleSimTrigger(customNfcTag)}
                        className="bg-[#FF4E00] hover:bg-[#FF5F15] text-white px-3.5 py-1.5 text-[9px] font-mono font-bold tracking-widest uppercase rounded-lg transition-all cursor-pointer whitespace-nowrap"
                      >
                        📡 Tap Tag
                      </button>
                    </div>
                  </div>

                </div>
              )}

              {selectedSimType === 'PROP' && filteredProperties.length === 0 && (
                <div className="py-8 text-center text-xs text-white/40 font-serif italic font-mono uppercase">
                  No properties matched search query.
                </div>
              )}
              {selectedSimType === 'CARD' && filteredCards.length === 0 && (
                <div className="py-8 text-center text-xs text-white/40 font-serif italic font-mono uppercase">
                  No event cards matched search query.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
