import { useState, useEffect, useRef } from 'react'

function App() {
  const [design, setDesign] = useState({
    themeColor: '#059669', 
    lineHeight: 1.5,       
    sectionSpacing: 24,    
    itemSpacing: 16,       
    pageMargin: 48,        
    fontSize: 10.5,        
  })

  // 📝 Default Data Model
  const [cvData, setCvData] = useState({
    name: '', title: '', email: '', phone: '', summary: '',
    sections: [
      {
        id: 1, title: 'Skills', type: 'bullets', text: '', isGrid: true,
        bullets: ['Running', 'Walking', 'Reading', 'Singing'], items: []
      },
      {
        id: 2, title: 'Experience', type: 'advanced', text: '', isGrid: false, bullets: [],
        items: [{ id: 101, title: '', subtitle: '', timeline: '', bullets: [] }]
      }
    ]
  })

  const [leftWidth, setLeftWidth] = useState(45);
  const [isResizing, setIsResizing] = useState(false);
  const [mobileTab, setMobileTab] = useState('editor'); 
  
  // Mobile Zoom Calculation State
  const [mobileZoom, setMobileZoom] = useState(1);
  const leftPaneRef = useRef(null);
  const rightPaneRef = useRef(null);

  // Auto-scroll function
  const scrollToBottom = () => {
    setTimeout(() => {
      if (leftPaneRef.current) leftPaneRef.current.scrollTo({ top: leftPaneRef.current.scrollHeight, behavior: 'smooth' });
      if (rightPaneRef.current) rightPaneRef.current.scrollTo({ top: rightPaneRef.current.scrollHeight, behavior: 'smooth' });
    }, 50);
  }

  // Window Resize & Zoom Logic
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setMobileZoom((window.innerWidth - 32) / 794); 
      } else {
        setMobileZoom(1);
      }
    };
    handleResize(); 
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Resizer Divider Logic
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isResizing) return;
      const newWidth = (e.clientX / window.innerWidth) * 100;
      if (newWidth >= 25 && newWidth <= 75) setLeftWidth(newWidth);
    };
    const handleMouseUp = () => setIsResizing(false);
    if (isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  // --- Handlers ---
  const handleDesignChange = (e) => setDesign({ ...design, [e.target.name]: parseFloat(e.target.value) || e.target.value })
  const handleBasicInfoChange = (e) => setCvData({ ...cvData, [e.target.name]: e.target.value })

  const addSection = () => {
    setCvData({ ...cvData, sections: [...cvData.sections, { id: Date.now(), title: 'New Section', type: 'advanced', text: '', isGrid: false, bullets: [''], items: [] }] });
    scrollToBottom();
  }

  const addDeclaration = () => {
    setCvData({ ...cvData, sections: [...cvData.sections, { id: Date.now(), title: 'Declaration', type: 'declaration', text: 'I hereby declare that the information provided above is true and correct to the best of my knowledge.', isGrid: false, bullets: [], items: [] }] });
    scrollToBottom();
  }

  const removeSection = (id) => setCvData({ ...cvData, sections: cvData.sections.filter(sec => sec.id !== id) })
  const moveSection = (index, direction) => {
    const newSections = [...cvData.sections];
    if (direction === 'up' && index > 0) [newSections[index - 1], newSections[index]] = [newSections[index], newSections[index - 1]];
    else if (direction === 'down' && index < newSections.length - 1) [newSections[index + 1], newSections[index]] = [newSections[index], newSections[index + 1]];
    setCvData({ ...cvData, sections: newSections });
  }
  const updateSection = (id, field, value) => setCvData({ ...cvData, sections: cvData.sections.map(sec => sec.id === id ? { ...sec, [field]: value } : sec) })
  
  const toggleGrid = (id) => setCvData({ ...cvData, sections: cvData.sections.map(sec => sec.id === id ? { ...sec, isGrid: !sec.isGrid } : sec) })

  // Items & Bullets
  const addItem = (sectionId) => setCvData({ ...cvData, sections: cvData.sections.map(sec => sec.id === sectionId ? { ...sec, items: [...(sec.items || []), { id: Date.now(), title: '', subtitle: '', timeline: '', bullets: [] }] } : sec) })
  const updateItem = (sectionId, itemId, field, value) => setCvData({ ...cvData, sections: cvData.sections.map(sec => sec.id === sectionId ? { ...sec, items: sec.items.map(item => item.id === itemId ? { ...item, [field]: value } : item) } : sec) })
  const removeItem = (sectionId, itemId) => setCvData({ ...cvData, sections: cvData.sections.map(sec => sec.id === sectionId ? { ...sec, items: sec.items.filter(item => item.id !== itemId) } : sec) })
  
  const addBullet = (sectionId) => setCvData({ ...cvData, sections: cvData.sections.map(sec => sec.id === sectionId ? { ...sec, bullets: [...sec.bullets, ''] } : sec) })
  const updateBullet = (sectionId, index, value) => setCvData({ ...cvData, sections: cvData.sections.map(sec => sec.id === sectionId ? { ...sec, bullets: sec.bullets.map((b, i) => i === index ? value : b) } : sec) })
  const removeBullet = (sectionId, index) => setCvData({ ...cvData, sections: cvData.sections.map(sec => sec.id === sectionId ? { ...sec, bullets: sec.bullets.filter((_, i) => i !== index) } : sec) })
  
  const addItemBullet = (sectionId, itemId) => setCvData({ ...cvData, sections: cvData.sections.map(sec => sec.id === sectionId ? { ...sec, items: sec.items.map(item => item.id === itemId ? { ...item, bullets: [...item.bullets, ''] } : item) } : sec) })
  const updateItemBullet = (sectionId, itemId, bI, value) => setCvData({ ...cvData, sections: cvData.sections.map(sec => sec.id === sectionId ? { ...sec, items: sec.items.map(item => item.id === itemId ? { ...item, bullets: item.bullets.map((b, i) => i === bI ? value : b) } : item) } : sec) })
  const removeItemBullet = (sectionId, itemId, bI) => setCvData({ ...cvData, sections: cvData.sections.map(sec => sec.id === sectionId ? { ...sec, items: sec.items.map(item => item.id === itemId ? { ...item, bullets: item.bullets.filter((_, i) => i !== bI) } : item) } : sec) })

  // PDF & Word Exports
  const downloadPDF = () => window.print()
  const downloadWord = () => {
    const previewContent = document.getElementById('cv-print-area').innerHTML
    const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head><title>CV</title><style>
      body { font-family: Arial, sans-serif; font-size: ${design.fontSize}pt; line-height: ${design.lineHeight}; }
      h1 { font-size: 28pt; text-transform: uppercase; margin: 0; }
      h2 { color: ${design.themeColor}; font-size: 14pt; text-transform: uppercase; margin-top: 5px; }
      h3 { color: ${design.themeColor}; font-size: 12pt; text-transform: uppercase; border-bottom: 1px solid #e2e8f0; padding-bottom: 2px; margin-bottom: 10px; }
    </style></head><body>`
    const blob = new Blob(['\ufeff' + header + previewContent + "</body></html>"], { type: 'application/msword' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${cvData.name.replace(/\s+/g, '_') || 'Resume'}.doc`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  }

  const slidersJSX = (
    <>
      <div>
        <div className="flex justify-between mb-1"><label className="text-[10px] font-bold text-slate-500 uppercase">Font Size</label><span className="text-[10px] text-slate-700 font-mono">{design.fontSize.toFixed(1)} pt</span></div>
        <input type="range" name="fontSize" min="8" max="14" step="0.2" value={design.fontSize} onChange={handleDesignChange} className="w-full accent-red-600" />
      </div>
      <div>
        <div className="flex justify-between mb-1"><label className="text-[10px] font-bold text-slate-500 uppercase">Page Margin</label><span className="text-[10px] text-slate-700 font-mono">{design.pageMargin} px</span></div>
        <input type="range" name="pageMargin" min="20" max="80" step="2" value={design.pageMargin} onChange={handleDesignChange} className="w-full accent-red-600" />
      </div>
      <div>
        <div className="flex justify-between mb-1"><label className="text-[10px] font-bold text-slate-500 uppercase">Line Spacing</label><span className="text-[10px] text-slate-700 font-mono">{design.lineHeight}</span></div>
        <input type="range" name="lineHeight" min="1.2" max="2.3" step="0.1" value={design.lineHeight} onChange={handleDesignChange} className="w-full accent-red-600" />
      </div>
      <div>
        <div className="flex justify-between mb-1"><label className="text-[10px] font-bold text-slate-500 uppercase">Section Gap</label><span className="text-[10px] text-slate-700 font-mono">{design.sectionSpacing} px</span></div>
        <input type="range" name="sectionSpacing" min="10" max="60" step="2" value={design.sectionSpacing} onChange={handleDesignChange} className="w-full accent-red-600" />
      </div>
      <div>
        <div className="flex justify-between mb-1"><label className="text-[10px] font-bold text-slate-500 uppercase">Item Gap</label><span className="text-[10px] text-slate-700 font-mono">{design.itemSpacing} px</span></div>
        <input type="range" name="itemSpacing" min="5" max="40" step="2" value={design.itemSpacing} onChange={handleDesignChange} className="w-full accent-red-600" />
      </div>
    </>
  );

  return (
    <div className="flex flex-col lg:flex-row h-screen w-full bg-slate-100 font-sans overflow-hidden print:block print:h-auto print:bg-white print:overflow-visible">
      
      <style>{`
        /* 🚨 MAGIC PAGE BREAK LINE (Shows only on screen, hidden in PDF) */
        @media screen {
          .page-break-lines {
            background-image: repeating-linear-gradient(
              to bottom, 
              transparent 0mm, 
              transparent 296.5mm, 
              rgba(239, 68, 68, 0.4) 296.5mm, 
              rgba(239, 68, 68, 0.4) 297mm
            );
          }
        }
        
        /* 🖨️ STRICT PRINT STYLES FIXED - Solves the Page 2 cutoff issue & Header Bug */
        @media print {
          @page { size: A4; margin: 0; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; background: white !important; }
          
          /* Hide non-printable areas securely */
          #editor-pane, #mobile-slider-pane, .no-print, .no-print-strict { 
            display: none !important; 
          }
          
          /* Kill flexbox constraints during print but avoid targeting the header */
          html, body, #root, #preview-pane {
            display: block !important; 
            height: auto !important; 
            min-height: auto !important; 
            overflow: visible !important;
            width: auto !important;
            position: static !important;
          }
          
          #cv-print-area { 
            position: relative !important; 
            width: 210mm !important; 
            max-width: 210mm !important; 
            margin: 0 auto !important;
            padding: ${design.pageMargin}px !important; 
            box-shadow: none !important;
            zoom: 1 !important; /* Disables mobile zoom during print */
            transform: none !important;
          }
          
          .page-break-lines { background-image: none !important; }
          .break-inside-avoid { page-break-inside: avoid; break-inside: avoid; }
        }
      `}</style>

      {/* ========================================== */}
      {/* LEFT PANE: Editor */}
      {/* ========================================== */}
      <div 
        id="editor-pane"
        style={{ width: window.innerWidth > 1024 ? `${leftWidth}%` : '100%' }} 
        className={`h-[100dvh] bg-slate-50 flex-col relative shrink-0 z-10 border-r border-slate-300 no-print-strict print:hidden ${mobileTab === 'preview' ? 'hidden lg:flex' : 'flex'}`}
      >
        <div className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm pb-4 pt-4 px-6 shrink-0">
          <div className="flex justify-between items-center mb-4 lg:mb-5">
            <h1 className="text-lg lg:text-xl font-extrabold text-slate-900 tracking-tight">ConvertKaro <span className="text-red-600">CV Builder</span></h1>
            <div className="hidden lg:flex gap-2">
              <button onClick={downloadWord} className="text-xs bg-slate-600 text-white px-4 py-2 rounded-md font-bold hover:bg-slate-700 shadow">Word</button>
              <button onClick={downloadPDF} className="text-xs bg-red-600 text-white px-4 py-2 rounded-md font-bold hover:bg-red-700 shadow">PDF</button>
            </div>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
            {slidersJSX}
          </div>
        </div>

        <div ref={leftPaneRef} className="overflow-y-auto flex-1 p-4 lg:p-6 space-y-6 pb-6">
          <section className="bg-white p-4 lg:p-5 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 border-b pb-2">👤 Basic Information</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <input type="text" name="name" value={cvData.name} onChange={handleBasicInfoChange} placeholder="John Doe" className="w-full p-2.5 text-sm border rounded-md outline-none focus:border-red-500 font-bold" />
                <input type="text" name="title" value={cvData.title} onChange={handleBasicInfoChange} placeholder="Software Engineer" className="w-full p-2.5 text-sm border rounded-md outline-none focus:border-red-500" />
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <input type="email" name="email" value={cvData.email} onChange={handleBasicInfoChange} placeholder="john@example.com" className="w-full p-2.5 text-sm border rounded-md outline-none focus:border-red-500" />
                <input type="text" name="phone" value={cvData.phone} onChange={handleBasicInfoChange} placeholder="+91 98765 00000" className="w-full p-2.5 text-sm border rounded-md outline-none focus:border-red-500" />
              </div>
              <textarea name="summary" value={cvData.summary} onChange={handleBasicInfoChange} rows="3" placeholder="A highly motivated professional with experience in..." className="w-full p-3 text-sm border rounded-md outline-none focus:border-red-500 resize-none"></textarea>
            </div>
          </section>

          <div className="space-y-5">
            {cvData.sections.map((section, index) => (
              <section key={section.id} className="bg-white p-4 lg:p-5 rounded-xl shadow-sm border border-slate-200">
                <div className="flex flex-wrap lg:flex-nowrap items-center gap-2 mb-4">
                  <input type="text" value={section.title} onChange={(e) => updateSection(section.id, 'title', e.target.value)} placeholder="Section Title" className="flex-1 w-full lg:w-auto p-2 text-sm border border-slate-300 rounded-md font-bold focus:border-red-500 outline-none" />
                  <div className="flex w-full lg:w-auto items-center gap-2">
                    <select value={section.type} onChange={(e) => updateSection(section.id, 'type', e.target.value)} className="flex-1 lg:w-36 p-2 text-xs border border-slate-300 rounded-md bg-slate-50 font-semibold focus:border-red-500 outline-none">
                      <option value="text">Paragraph</option>
                      <option value="bullets">Basic Bullets</option>
                      <option value="advanced">Advanced (Jobs/Edu)</option>
                      <option value="declaration">Declaration</option>
                    </select>
                    <div className="flex bg-slate-50 rounded border border-slate-200 h-[34px] items-center shrink-0">
                      <button onClick={() => moveSection(index, 'up')} disabled={index === 0} className="px-2 h-full flex items-center text-slate-400 hover:bg-slate-100 hover:text-blue-500 disabled:opacity-30 font-bold">↑</button>
                      <div className="w-[1px] h-full bg-slate-200"></div>
                      <button onClick={() => moveSection(index, 'down')} disabled={index === cvData.sections.length - 1} className="px-2 h-full flex items-center text-slate-400 hover:bg-slate-100 hover:text-blue-500 disabled:opacity-30 font-bold">↓</button>
                    </div>
                    <button onClick={() => removeSection(section.id)} className="text-red-500 text-xs font-bold tracking-wider hover:underline px-1 shrink-0">DEL</button>
                  </div>
                </div>

                {section.type === 'text' && <textarea value={section.text} onChange={(e) => updateSection(section.id, 'text', e.target.value)} rows="3" placeholder="Start typing your paragraph here..." className="w-full p-3 text-sm border rounded-md outline-none focus:border-red-500 bg-slate-50 resize-none"></textarea>}

                {section.type === 'bullets' && (
                  <div className="bg-slate-50 p-3 rounded-md border border-slate-200">
                    <div className="flex justify-between items-center mb-3 border-b border-slate-200 pb-2">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Layout Style</span>
                      <button onClick={() => toggleGrid(section.id)} className={`text-[10px] font-bold px-2 py-1 rounded transition-colors ${section.isGrid ? 'bg-red-100 text-red-600' : 'bg-slate-200 text-slate-600'}`}>
                        {section.isGrid ? '⊞ Grid View Active' : '☰ List View Active'}
                      </button>
                    </div>
                    <div className="space-y-2">
                      {section.bullets.map((bullet, index) => (
                        <div key={index} className="flex gap-2 items-center">
                          <span className="text-slate-400 text-sm">•</span>
                          <input type="text" value={bullet} onChange={(e) => updateBullet(section.id, index, e.target.value)} placeholder="Enter bullet point..." className="w-full p-2 text-sm border border-slate-300 rounded focus:border-red-500 outline-none" />
                          <button onClick={() => removeBullet(section.id, index)} className="text-slate-400 hover:text-red-500 text-lg px-2 py-1">&times;</button>
                        </div>
                      ))}
                    </div>
                    <button onClick={() => addBullet(section.id)} className="text-[11px] font-bold text-red-600 hover:underline mt-2">+ Add Bullet Point</button>
                  </div>
                )}

                {section.type === 'advanced' && (
                  <div className="space-y-4">
                    {(section.items || []).map((item) => (
                      <div key={item.id} className="bg-slate-50 p-4 rounded-md border relative">
                        <button onClick={() => removeItem(section.id, item.id)} className="absolute top-2 right-2 text-slate-400 hover:text-red-500 text-lg leading-none">&times;</button>
                        <div className="grid grid-cols-2 gap-3 mb-3 pr-6">
                          <input type="text" value={item.title} onChange={(e) => updateItem(section.id, item.id, 'title', e.target.value)} placeholder="Role or Degree" className="w-full p-2 text-sm border rounded font-semibold outline-none focus:border-red-500" />
                          <input type="text" value={item.timeline} onChange={(e) => updateItem(section.id, item.id, 'timeline', e.target.value)} placeholder="Timeline (e.g., 2024)" className="w-full p-2 text-sm border rounded outline-none focus:border-red-500" />
                          <input type="text" value={item.subtitle} onChange={(e) => updateItem(section.id, item.id, 'subtitle', e.target.value)} placeholder="Company or University" className="w-full p-2 text-sm border rounded col-span-2 italic outline-none focus:border-red-500" />
                        </div>
                        <div className="space-y-2 mt-2 pl-2 border-l-2 border-slate-200">
                          {item.bullets.map((b, bI) => (
                            <div key={bI} className="flex gap-2 items-center">
                              <span className="text-slate-400 text-xs">•</span>
                              <input type="text" value={b} onChange={(e) => updateItemBullet(section.id, item.id, bI, e.target.value)} className="w-full p-1.5 text-xs border border-slate-300 rounded outline-none focus:border-red-500" placeholder="Add detail or achievement..." />
                              <button onClick={() => removeItemBullet(section.id, item.id, bI)} className="text-slate-400 hover:text-red-500 text-sm px-1">&times;</button>
                            </div>
                          ))}
                          <button onClick={() => addItemBullet(section.id, item.id)} className="text-[10px] text-red-600 font-bold hover:underline">+ Add Detail / Subhead</button>
                        </div>
                      </div>
                    ))}
                    <button onClick={() => addItem(section.id)} className="text-[11px] font-bold bg-slate-200 text-slate-700 py-2 rounded-md w-full hover:bg-slate-300">+ Add Card</button>
                  </div>
                )}

                {section.type === 'declaration' && (
                  <div className="bg-slate-50 p-4 rounded-md border">
                    <textarea value={section.text} onChange={(e) => updateSection(section.id, 'text', e.target.value)} rows="2" className="w-full p-3 text-sm border rounded-md outline-none focus:border-red-500 resize-none"></textarea>
                  </div>
                )}
              </section>
            ))}
          </div>
        </div>

        <div className="sticky bottom-0 z-40 bg-white border-t border-slate-200 p-3 lg:p-4 shadow-[0_-10px_15px_-3px_rgba(0,0,0,0.05)]">
          <div className="hidden lg:flex gap-3">
            <button onClick={addSection} className="flex-1 bg-slate-900 text-white py-2.5 rounded-md text-sm font-bold hover:bg-slate-800 shadow-md">+ Add Section</button>
            <button onClick={addDeclaration} className="flex-1 bg-white border-2 border-slate-200 text-slate-700 py-2.5 rounded-md text-sm font-bold hover:bg-slate-50 shadow-sm">✎ Add Declaration</button>
            <input type="color" value={design.themeColor} onChange={(e) => setDesign({...design, themeColor: e.target.value})} title="Theme Color" className="w-11 h-[42px] rounded cursor-pointer border border-slate-200 p-0.5 bg-white shrink-0" />
          </div>
          <div className="flex lg:hidden flex-col gap-2">
            <div className="flex gap-2">
              <button onClick={addSection} className="flex-1 bg-slate-900 text-white py-2 rounded text-xs font-bold shadow">+ Section</button>
              <button onClick={addDeclaration} className="flex-1 bg-white border border-slate-300 text-slate-700 py-2 rounded text-xs font-bold shadow-sm">✎ Declaration</button>
              <input type="color" value={design.themeColor} onChange={(e) => setDesign({...design, themeColor: e.target.value})} className="w-9 h-8 rounded cursor-pointer border border-slate-200 p-0.5 bg-white shrink-0" />
            </div>
            <button onClick={() => setMobileTab('preview')} className="w-full bg-red-600 text-white py-2.5 rounded text-sm font-bold shadow-md shadow-red-200">👁️ View Preview & Download</button>
          </div>
        </div>
      </div>

      <div 
        onMouseDown={(e) => { e.preventDefault(); setIsResizing(true); }}
        className={`hidden lg:flex w-1.5 shrink-0 cursor-col-resize flex-col justify-center items-center transition-colors z-20 no-print-strict print:hidden ${isResizing ? 'bg-red-500' : 'bg-slate-300 hover:bg-slate-400'}`}
      >
        <div className="h-8 w-0.5 bg-slate-500 rounded-full opacity-50"></div>
      </div>

      {/* ========================================== */}
      {/* RIGHT PANE: Live Preview */}
      {/* ========================================== */}
      <div 
        id="preview-pane"
        ref={rightPaneRef}
        style={{ width: window.innerWidth > 1024 ? `${100 - leftWidth}%` : '100%' }} 
        className={`h-[100dvh] bg-slate-300 flex-col overflow-y-auto scroll-smooth print:block print:h-auto print:bg-white print:overflow-visible ${mobileTab === 'editor' ? 'hidden lg:flex' : 'flex'}`}
      >
        <div className="no-print-strict lg:hidden sticky top-0 z-50 w-full flex justify-between items-center bg-[#0f172a] text-white p-3 shadow-md print:hidden">
          <button onClick={() => setMobileTab('editor')} className="text-xs font-bold bg-slate-700 px-3 py-1.5 rounded hover:bg-slate-600 border border-slate-600 flex items-center gap-1.5 shadow-inner">
            <span className="text-[10px]">⬅</span> Back to Edit
          </button>
          <div className="flex gap-2">
            <button onClick={downloadWord} className="text-xs font-bold bg-slate-500 px-4 py-1.5 rounded hover:bg-slate-600 shadow">Word</button>
            <button onClick={downloadPDF} className="text-xs font-bold bg-red-600 px-4 py-1.5 rounded hover:bg-red-700 shadow">PDF</button>
          </div>
        </div>

        <div className="w-full flex flex-col items-center p-4 lg:p-8 relative min-h-full print:block print:p-0">
          
          <div 
            id="cv-print-area"
            className="page-break-lines bg-white shadow-2xl shrink-0 text-slate-900 break-words"
            style={{ 
              width: '210mm', minHeight: '297mm', 
              padding: `${design.pageMargin}px`, 
              lineHeight: design.lineHeight,      
              fontSize: `${design.fontSize}pt`,
              zoom: mobileZoom
            }}
          >
            <header className="border-b-[3px] pb-3" style={{ borderColor: design.themeColor, marginBottom: `${design.sectionSpacing}px` }}>
              <h1 className="font-extrabold uppercase tracking-tight" style={{ color: design.themeColor, fontSize: '2.6em' }}>{cvData.name || 'YOUR NAME'}</h1>
              <h2 className="font-bold mt-1 uppercase tracking-widest text-slate-700" style={{ fontSize: '1.1em' }}>{cvData.title || 'Professional Title'}</h2>
              <div className="flex gap-4 mt-2 font-medium text-slate-600" style={{ fontSize: '0.9em' }}>
                <span>{cvData.email || 'email@example.com'}</span><span>|</span><span>{cvData.phone || '+91 00000 00000'}</span>
              </div>
            </header>

            <main>
              <section style={{ marginBottom: `${design.sectionSpacing}px` }}>
                <h3 className="font-bold uppercase tracking-widest mb-2 border-b pb-1" style={{ color: design.themeColor, borderColor: '#e2e8f0', fontSize: '1.1em' }}>Professional Summary</h3>
                <p className="text-justify">{cvData.summary || 'Your professional summary will appear here...'}</p>
              </section>
              
              {cvData.sections.map((section) => (
                <section key={section.id} style={{ marginBottom: `${design.sectionSpacing}px` }} className="break-inside-avoid">
                  <h3 className="font-bold uppercase tracking-widest mb-3 border-b pb-1" style={{ color: design.themeColor, borderColor: '#e2e8f0', fontSize: '1.1em' }}>{section.title || 'Section Title'}</h3>
                  
                  {section.type === 'text' && <p className="text-justify whitespace-pre-wrap">{section.text || 'Paragraph text will appear here...'}</p>}

                  {section.type === 'bullets' && (
                    <ul className={`${section.isGrid ? 'grid grid-cols-2 gap-x-6 gap-y-1' : 'space-y-1.5'}`} style={{ paddingLeft: '1.4em' }}>
                      {section.bullets.map((bullet, i) => (
                        <li key={i} className="pl-1 text-justify" style={{ display: 'list-item', listStyleType: 'disc' }}>{bullet || 'Bullet point item...'}</li>
                      ))}
                    </ul>
                  )}

                  {section.type === 'advanced' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: `${design.itemSpacing}px` }}>
                      {(section.items || []).map(item => (
                        <div key={item.id} className="break-inside-avoid">
                          <div className="flex justify-between items-baseline font-bold mb-0.5">
                            <h4 style={{ fontSize: '1.05em' }}>{item.title || 'Role/Degree'}</h4>
                            <span className="text-right font-semibold" style={{ fontSize: '0.9em', color: design.themeColor }}>{item.timeline || 'Timeline'}</span>
                          </div>
                          {item.subtitle && <div className="italic text-slate-700" style={{ fontSize: '0.95em' }}>{item.subtitle}</div>}
                          
                          {item.bullets.length > 0 && (
                            <ul className="space-y-1 mt-1.5" style={{ paddingLeft: '1.4em', fontSize: '0.95em' }}>
                              {item.bullets.map((bullet, i) => (
                                <li key={i} className="pl-1 text-justify" style={{ display: 'list-item', listStyleType: 'disc' }}>{bullet || 'Detail or achievement...'}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {section.type === 'declaration' && (
                    <div className="break-inside-avoid mt-4">
                      {/* mb-4 instead of mb-10 applied below */}
                      <p className="text-justify mb-4">{section.text}</p>
                      <div className="flex justify-between items-end">
                        <div className="space-y-4">
                          <div className="font-semibold flex items-end">
                            <span className="w-12">Date:</span> 
                            <span className="text-slate-300 font-normal tracking-[0.2em] relative top-1">..............................</span>
                          </div>
                          <div className="font-semibold flex items-end">
                            <span className="w-12">Place:</span> 
                            <span className="text-slate-300 font-normal tracking-[0.2em] relative top-1">..............................</span>
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="mb-2 text-slate-300 font-normal tracking-[0.2em]">......................................................</div>
                          <div className="font-extrabold tracking-wide" style={{ fontSize: '1.2em' }}>
                            ( {cvData.name ? cvData.name.toLowerCase() : 'your name'} )
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </section>
              ))}
            </main>
          </div>

          <div id="mobile-slider-pane" className="no-print-strict print:hidden lg:hidden sticky bottom-4 z-50 w-[calc(100%-2rem)] max-w-[210mm] mt-auto bg-white p-4 rounded-xl shadow-[0_0_20px_rgba(0,0,0,0.15)] border border-slate-200">
             <div className="grid grid-cols-2 gap-x-6 gap-y-4 w-full">
               {slidersJSX}
             </div>
          </div>

        </div>
      </div>
    </div>
  )
}

export default App