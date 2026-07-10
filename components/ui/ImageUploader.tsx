'use client';
import { useState, useRef, useCallback } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CloudArrowUpIcon, XMarkIcon, LinkIcon, ArrowsPointingOutIcon,
  ArrowPathIcon, SparklesIcon
} from '@heroicons/react/24/outline';

interface ImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  maxImages?: number;
}

export function ImageUploader({ images, onChange, maxImages = 10 }: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [brokenImages, setBrokenImages] = useState<Set<number>>(new Set());
  const inputRef = useRef<HTMLInputElement>(null);

  const uploadFiles = useCallback(async (files: FileList | File[]) => {
    const remaining = maxImages - images.length;
    if (remaining <= 0) return;
    const toUpload = Array.from(files).slice(0, remaining);
    setUploading(true);
    try {
      const formData = new FormData();
      toUpload.forEach(f => formData.append('files', f));
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.urls) onChange([...images, ...data.urls]);
    } catch { alert('Upload failed'); }
    setUploading(false);
  }, [images, onChange, maxImages]);

  const addUrl = () => {
    const trimmed = urlInput.trim();
    if (trimmed && images.length < maxImages) {
      onChange([...images, trimmed]);
      setUrlInput('');
    }
  };

  const removeImage = (idx: number) => onChange(images.filter((_, i) => i !== idx));

  const makePrimary = (idx: number) => {
    const updated = [...images];
    const [item] = updated.splice(idx, 1);
    onChange([item, ...updated]);
  };

  const handleDragStart = (idx: number) => setDragIdx(idx);
  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    if (dragIdx === null || dragIdx === idx) return;
    const updated = [...images];
    const [item] = updated.splice(dragIdx, 1);
    updated.splice(idx, 0, item);
    onChange(updated);
    setDragIdx(idx);
  };
  const handleDragEnd = () => setDragIdx(null);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Images</label>
        <span className="text-xs text-gray-400">({images.length}/{maxImages})</span>
      </div>

      <div className="flex flex-wrap gap-2">
        <AnimatePresence>
          {images.map((url, i) => (
            <motion.div key={url} layout
              initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
              draggable onDragStart={() => handleDragStart(i)} onDragOver={e => handleDragOver(e, i)} onDragEnd={handleDragEnd}
              className={`relative group w-20 h-20 rounded-xl overflow-hidden border-2 bg-gray-50 dark:bg-gray-900 cursor-grab active:cursor-grabbing transition-colors ${dragIdx === i ? 'border-violet-500 opacity-60' : 'border-gray-200 dark:border-gray-600'}`}>
              {brokenImages.has(i) ? (
                <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-800">
                  <span className="text-[9px] text-gray-400 text-center px-1">Broken</span>
                </div>
              ) : (
                <Image src={url} alt="" width={80} height={80} className="w-full h-full object-cover" onError={() => setBrokenImages(prev => new Set(prev).add(i))} />
              )}

              {i === 0 && (
                <div className="absolute top-1 left-1 px-1.5 py-0.5 bg-amber-400 text-amber-900 text-[9px] font-bold rounded-md shadow-sm">
                  PRIMARY
                </div>
              )}

              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                <button type="button" onClick={() => setEditingIdx(i)} title="Edit"
                  className="p-1 bg-white/90 hover:bg-white rounded-lg text-gray-700 transition-all">
                  <ArrowsPointingOutIcon className="w-3.5 h-3.5" />
                </button>
                {i > 0 && (
                  <button type="button" onClick={() => makePrimary(i)} title="Set as Primary"
                    className="p-1 bg-white/90 hover:bg-white rounded-lg text-amber-600 transition-all">
                    <SparklesIcon className="w-3.5 h-3.5" />
                  </button>
                )}
                <button type="button" onClick={() => removeImage(i)} title="Remove"
                  className="p-1 bg-white/90 hover:bg-white rounded-lg text-red-600 transition-all">
                  <XMarkIcon className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {images.length < maxImages && (
          <div
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={e => { e.preventDefault(); setDragOver(false); uploadFiles(e.dataTransfer.files); }}
            onClick={() => inputRef.current?.click()}
            className={`w-20 h-20 rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all ${dragOver ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/20' : 'border-gray-300 dark:border-gray-600 hover:border-violet-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
            {uploading ? (
              <div className="animate-spin w-5 h-5 border-2 border-violet-500 border-t-transparent rounded-full" />
            ) : (
              <>
                <CloudArrowUpIcon className="w-5 h-5 text-gray-400" />
                <span className="text-[10px] text-gray-400 mt-0.5">Upload</span>
              </>
            )}
            <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={e => { if (e.target.files) uploadFiles(e.target.files); e.target.value = ''; }} />
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button type="button" onClick={() => setShowUrlInput(!showUrlInput)}
          className="flex items-center gap-1 text-xs text-violet-600 dark:text-violet-400 hover:text-violet-700 font-medium transition-colors">
          <LinkIcon className="w-3 h-3" /> {showUrlInput ? 'Hide URL input' : 'Or paste image URL'}
        </button>
      </div>

      <AnimatePresence>
        {showUrlInput && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="flex gap-2">
            <input type="text" value={urlInput} onChange={e => setUrlInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addUrl(); } }}
              placeholder="https://example.com/image.jpg" className="flex-1 px-3 py-2 text-sm bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500" />
            <button type="button" onClick={addUrl} disabled={!urlInput.trim()}
              className="px-3 py-2 text-sm font-medium bg-violet-600 hover:bg-violet-700 disabled:bg-violet-300 text-white rounded-xl transition-all">Add</button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {editingIdx !== null && (
          <ImageEditor url={images[editingIdx]} onClose={() => setEditingIdx(null)}
            onSave={newUrl => {
              const updated = [...images];
              updated[editingIdx] = newUrl;
              onChange(updated);
              setEditingIdx(null);
            }} />
        )}
      </AnimatePresence>
    </div>
  );
}

function ImageEditor({ url, onClose, onSave }: { url: string; onClose: () => void; onSave: (url: string) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState(0);
  const [mode, setMode] = useState<'view' | 'crop'>('view');
  const [cropRect, setCropRect] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [start, setStart] = useState<{ x: number; y: number } | null>(null);
  const [processing, setProcessing] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgDimensions, setImgDimensions] = useState({ w: 0, h: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    if (mode !== 'crop') return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left);
    const y = (e.clientY - rect.top);
    setDrawing(true);
    setStart({ x, y });
    setCropRect(null);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!drawing || !start) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left);
    const y = (e.clientY - rect.top);
    setCropRect({
      x: Math.min(start.x, x),
      y: Math.min(start.y, y),
      w: Math.abs(x - start.x),
      h: Math.abs(y - start.y),
    });
  };

  const handleMouseUp = () => setDrawing(false);

  const rotate = (dir: 1 | -1) => {
    setRotation(r => (r + dir * 90 + 360) % 360);
  };

  const applyEdit = async () => {
    const img = imgRef.current;
    const canvas = canvasRef.current;
    if (!img || !canvas) return;

    setProcessing(true);
    const ctx = canvas.getContext('2d')!;
    const rad = (rotation * Math.PI) / 180;

    let sw = img.naturalWidth, sh = img.naturalHeight;
    let sx = 0, sy = 0;

    if (cropRect && mode === 'crop') {
      const scaleX = img.naturalWidth / containerRef.current!.clientWidth;
      const scaleY = img.naturalHeight / containerRef.current!.clientHeight;
      sx = cropRect.x * scaleX;
      sy = cropRect.y * scaleY;
      sw = cropRect.w * scaleX;
      sh = cropRect.h * scaleY;
    }

    if (rotation % 180 !== 0) {
      canvas.width = sh;
      canvas.height = sw;
    } else {
      canvas.width = sw;
      canvas.height = sh;
    }

    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(rad);
    ctx.drawImage(img, sx, sy, sw, sh, -sw / 2, -sh / 2, sw, sh);

    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.92));
    if (!blob) { setProcessing(false); return; }

    const formData = new FormData();
    formData.append('files', blob, 'edited.jpg');
    const res = await fetch('/api/upload', { method: 'POST', body: formData });
    const data = await res.json();
    if (data.urls?.[0]) onSave(data.urls[0]);
    setProcessing(false);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-2xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden"
        onClick={e => e.stopPropagation()}>

        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Edit Image</h3>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="relative" ref={containerRef} onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}
          style={{ cursor: mode === 'crop' ? 'crosshair' : 'default' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={imgRef} src={url} alt=""
            onLoad={() => { setImgLoaded(true); if (imgRef.current) setImgDimensions({ w: imgRef.current.naturalWidth, h: imgRef.current.naturalHeight }); }}
            className="w-full max-h-[50vh] object-contain bg-gray-100 dark:bg-gray-900 select-none"
            draggable={false} style={{ transform: `rotate(${rotation}deg)` }} />

          {mode === 'crop' && cropRect && (
            <div className="absolute border-2 border-violet-500 bg-violet-500/20 pointer-events-none"
              style={{ left: cropRect.x, top: cropRect.y, width: cropRect.w, height: cropRect.h }} />
          )}

          <div className="absolute bottom-3 left-3 text-xs text-gray-400 bg-white/80 dark:bg-gray-900/80 px-2 py-1 rounded-lg backdrop-blur-sm">
            {imgLoaded && `${imgDimensions.w}x${imgDimensions.h}`}
          </div>
        </div>

        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
          <div className="flex items-center gap-2">
            <button onClick={() => rotate(-1)}
              className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-xl transition-all">
              <ArrowPathIcon className="w-4 h-4 rotate-[270deg]" /> Rotate L
            </button>
            <button onClick={() => rotate(1)}
              className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-xl transition-all">
              <ArrowPathIcon className="w-4 h-4 rotate-90" /> Rotate R
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => { setMode(m => m === 'crop' ? 'view' : 'crop'); setCropRect(null); }}
              className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-xl transition-all ${mode === 'crop' ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
              <ArrowsPointingOutIcon className="w-4 h-4" /> Crop
            </button>
            <button onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-xl transition-all">Cancel</button>
            <button onClick={applyEdit} disabled={processing || (!rotation && !cropRect)}
              className="flex items-center gap-1.5 px-5 py-2 bg-violet-600 hover:bg-violet-700 disabled:bg-violet-400 text-white text-sm font-medium rounded-xl transition-all shadow-sm">
              {processing ? <><div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> Processing</> : 'Apply'}
            </button>
          </div>
        </div>
      </motion.div>

      <canvas ref={canvasRef} className="hidden" />
    </motion.div>
  );
}
