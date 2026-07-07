/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { PRD_SECTIONS, PrdSection } from '../prdData';
import { Search, BookOpen, Download, Copy, Check, Filter } from 'lucide-react';

export default function PrdViewer() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeSectionId, setActiveSectionId] = useState<string>(PRD_SECTIONS[0].id);
  const [copiedSectionId, setCopiedSectionId] = useState<string | null>(null);

  const categories = ['All', 'Business', 'Functional & Tech', 'Database & API', 'Operations & Quality'];

  const filteredSections = useMemo(() => {
    return PRD_SECTIONS.filter((sec) => {
      const matchesSearch = 
        sec.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sec.content.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || sec.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, selectedCategory]);

  const activeSection = useMemo(() => {
    return PRD_SECTIONS.find((s) => s.id === activeSectionId) || PRD_SECTIONS[0];
  }, [activeSectionId]);

  const handleCopySection = (section: PrdSection) => {
    navigator.clipboard.writeText(section.content);
    setCopiedSectionId(section.id);
    setTimeout(() => setCopiedSectionId(null), 2000);
  };

  const handleDownloadPrd = () => {
    const fullMarkdown = PRD_SECTIONS.map(
      (sec) => `# ${sec.title}\nCategory: ${sec.category}\n\n${sec.content}\n\n---\n`
    ).join('\n');
    
    const blob = new Blob([fullMarkdown], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'Smart_Sales_Profit_Simulator_PRD.md');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] bg-slate-50 border border-slate-200 rounded-lg overflow-hidden">
      {/* Top Bar / Actions */}
      <div className="bg-white border-b border-slate-200 px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-black tracking-tight uppercase text-slate-900 flex items-center gap-2">
            <BookOpen className="h-4.5 w-4.5 text-indigo-600" />
            Interactive PRD & Documentation Console
          </h2>
          <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">
            Arsitektur & Spesifikasi Enterprise Lengkap (33 Klausul Siap Developer & QA)
          </p>
        </div>
        <button
          onClick={handleDownloadPrd}
          className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors cursor-pointer self-start md:self-auto"
        >
          <Download className="h-4 w-4" />
          Download Full PRD (.md)
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Navigation List */}
        <div className="w-80 border-r border-slate-200 bg-slate-50 flex flex-col overflow-hidden">
          {/* Search Box */}
          <div className="p-2 border-b border-slate-200 bg-white">
            <div className="relative">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Cari klausul PRD..."
                className="w-full pl-8 pr-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white text-slate-700"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Category Filter */}
          <div className="p-1.5 bg-slate-100 border-b border-slate-200 flex flex-wrap gap-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2 py-0.5 text-[9px] font-bold rounded transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* List Section */}
          <div className="flex-1 overflow-y-auto p-1.5 space-y-1">
            {filteredSections.length > 0 ? (
              filteredSections.map((sec) => (
                <button
                  key={sec.id}
                  onClick={() => setActiveSectionId(sec.id)}
                  className={`w-full text-left p-2 rounded-lg text-xs font-medium transition-colors flex flex-col gap-0.5 cursor-pointer ${
                    activeSectionId === sec.id
                      ? 'bg-indigo-50 text-indigo-700 border-l-4 border-indigo-600'
                      : 'hover:bg-slate-100 text-slate-700 border-l-4 border-transparent'
                  }`}
                >
                  <span className="truncate font-bold">{sec.title}</span>
                  <span className="text-[9px] text-slate-400">{sec.category}</span>
                </button>
              ))
            ) : (
              <div className="text-center py-8 text-xs text-slate-400 font-medium">
                Klausul tidak ditemukan
              </div>
            )}
          </div>
        </div>

        {/* Right Pane - Content Viewer */}
        <div className="flex-1 bg-white overflow-y-auto p-6 flex flex-col">
          {activeSection ? (
            <div className="max-w-3xl w-full mx-auto">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <div>
                  <span className="inline-block px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[9px] font-bold uppercase mb-1">
                    Kategori: {activeSection.category}
                  </span>
                  <h1 className="text-xl font-black text-slate-900 tracking-tight uppercase">
                    {activeSection.title}
                  </h1>
                </div>
                <button
                  onClick={() => handleCopySection(activeSection)}
                  className="flex items-center gap-1 px-2 py-1 bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-lg text-[10px] font-bold cursor-pointer transition-colors"
                >
                  {copiedSectionId === activeSection.id ? (
                    <>
                      <Check className="h-3 w-3 text-green-500" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy Markdown
                    </>
                  )}
                </button>
              </div>

              {/* Document Body */}
              <div className="prose prose-slate max-w-none text-slate-700 text-xs leading-relaxed space-y-3">
                {activeSection.content.split('\n\n').map((paragraph, idx) => {
                  const pTrimmed = paragraph.trim();
                  
                  // Render Headings
                  if (pTrimmed.startsWith('### ')) {
                    return (
                      <h3 key={idx} className="text-sm font-black uppercase text-slate-800 mt-4 mb-1 border-b border-slate-100 pb-1">
                        {pTrimmed.replace('### ', '')}
                      </h3>
                    );
                  }
                  if (pTrimmed.startsWith('#### ')) {
                    return (
                      <h4 key={idx} className="text-xs font-black text-indigo-700 uppercase mt-3 mb-1">
                        {pTrimmed.replace('#### ', '')}
                      </h4>
                    );
                  }
                  if (pTrimmed.startsWith('**') && pTrimmed.endsWith('**')) {
                    return (
                      <p key={idx} className="font-extrabold text-slate-800">
                        {pTrimmed.replace(/\*\*/g, '')}
                      </p>
                    );
                  }

                  // Render Code Blocks
                  if (pTrimmed.startsWith('```sql') || pTrimmed.startsWith('```json') || pTrimmed.startsWith('```')) {
                    const codeClean = pTrimmed
                      .replace(/```sql|```json|```/g, '')
                      .trim();
                    return (
                      <pre key={idx} className="bg-slate-950 text-slate-100 p-3 rounded-lg font-mono text-[10px] overflow-x-auto my-3 shadow-inner">
                        <code>{codeClean}</code>
                      </pre>
                    );
                  }

                  // Render bullet lists
                  if (pTrimmed.startsWith('* ') || pTrimmed.startsWith('- ')) {
                    return (
                      <ul key={idx} className="list-disc list-inside space-y-1 pl-2 my-2 font-medium">
                        {pTrimmed.split('\n').map((li, lidx) => (
                          <li key={lidx} className="text-slate-600">
                            {li.replace(/^[\*\-]\s+/, '').replace(/\*\*([^*]+)\*\*/g, '$1')}
                          </li>
                        ))}
                      </ul>
                    );
                  }

                  // Render ordered lists
                  if (/^\d+\.\s+/.test(pTrimmed)) {
                    return (
                      <ol key={idx} className="list-decimal list-inside space-y-1 pl-2 my-2 font-medium">
                        {pTrimmed.split('\n').map((li, lidx) => (
                          <li key={lidx} className="text-slate-600">
                            {li.replace(/^\d+\.\s+/, '').replace(/\*\*([^*]+)\*\*/g, '$1')}
                          </li>
                        ))}
                      </ol>
                    );
                  }

                  // Render simple tables (Indonesian Markdown specs)
                  if (pTrimmed.includes('|') && pTrimmed.split('\n')[1]?.includes('---')) {
                    const rows = pTrimmed.split('\n').filter(r => r.trim() !== '');
                    const headers = rows[0].split('|').map(h => h.trim()).filter(h => h !== '');
                    const bodyRows = rows.slice(2);

                    return (
                      <div key={idx} className="overflow-x-auto my-3 border border-slate-200 rounded-lg">
                        <table className="min-w-full divide-y divide-slate-200">
                          <thead className="bg-slate-50">
                            <tr>
                              {headers.map((h, hidx) => (
                                <th key={hidx} className="px-3 py-1.5 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-slate-150 text-[11px] font-medium">
                            {bodyRows.map((brow, bidx) => {
                              const cols = brow.split('|').map(c => c.trim()).filter(c => c !== '');
                              return (
                                <tr key={bidx} className="hover:bg-slate-50/50">
                                  {cols.map((col, cidx) => (
                                    <td key={cidx} className="px-3 py-1.5 text-slate-600 font-medium whitespace-nowrap">
                                      {col.replace(/\*\*/g, '')}
                                    </td>
                                  ))}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    );
                  }

                  // Default simple paragraph
                  return (
                    <p key={idx} className="text-slate-600 text-[11.5px] leading-relaxed">
                      {pTrimmed.split(' ').map((word, widx) => {
                        // Bold parsing
                        if (word.startsWith('**') && word.endsWith('**')) {
                          return <strong key={widx} className="text-slate-950 font-bold">{word.replace(/\*\*/g, '')} </strong>;
                        }
                        // Inline code parsing
                        if (word.startsWith('`') && word.endsWith('`')) {
                          return <code key={widx} className="bg-slate-100 text-indigo-700 px-1 py-0.5 rounded font-mono text-[10px]">{word.replace(/`/g, '')} </code>;
                        }
                        return word + ' ';
                      })}
                    </p>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
              <BookOpen className="h-10 w-10 mb-1.5 stroke-1" />
              Pilih salah satu klausul untuk melihat isi dokumentasi PRD
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
