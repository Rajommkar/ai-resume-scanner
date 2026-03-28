import { useState, useEffect } from 'react'
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip, Legend } from 'recharts';

function App() {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [industry, setIndustry] = useState('software-eng');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [coverLetter, setCoverLetter] = useState(null);
  const [linkedinSummary, setLinkedinSummary] = useState(null);
  const [loadingLetter, setLoadingLetter] = useState(false);
  const [loadingLinkedin, setLoadingLinkedin] = useState(false);
  const [history, setHistory] = useState([]);

  const industries = [
    { id: 'software-eng', name: 'Software Engineering' }, { id: 'data-science', name: 'Data Science & AI' },
    { id: 'web-dev', name: 'Web Development (MERN)' }, { id: 'mobile-dev', name: 'Mobile Development' },
    { id: 'cybersecurity', name: 'Cybersecurity' }, { id: 'cloud-computing', name: 'Cloud Computing' },
    { id: 'ies-govt', name: 'IES / Engineering Services' }, { id: 'ssc-psu', name: 'SSC / PSU / Govt' },
    { id: 'finance', name: 'Finance & Banking' }, { id: 'marketing', name: 'Digital Marketing' },
    { id: 'product-mgmt', name: 'Product Management' }, { id: 'ui-ux', name: 'UI/UX Design' },
    { id: 'civil-eng', name: 'Civil Engineering' }, { id: 'mech-eng', name: 'Mechanical Engineering' },
    { id: 'elec-eng', name: 'Electrical Engineering' }, { id: 'healthcare', name: 'Healthcare' },
    { id: 'sales', name: 'Sales & Business' }, { id: 'hr', name: 'Human Resources' },
    { id: 'education', name: 'Education' }, { id: 'content-writing', name: 'Content Writing' },
    { id: 'cricket-analytics', name: 'Sports Analytics' }
  ];

  const adviceMap = {
    'software-eng': "Focus: System Design, DS/Algo, and SOLID principles. Tip: Quantify impact.",
    'data-science': "Focus: ML Pipelines, Feature Engineering, and Python/SQL. Tip: Link Kaggle.",
    'web-dev': "Focus: Responsive UI, API Security, and State Management. Tip: Show Full-Stack depth.",
    'ies-govt': "Focus: Technical depth, Academic excellence, and formal formatting.",
    'cricket-analytics': "Focus: Statistical Modeling, Python (Pandas), and Viz. Tip: Highlight sports metrics."
  };

  // PERSISTENCE LOGIC
  useEffect(() => {
    const saved = localStorage.getItem('resumeScannerHistory');
    if (saved) setHistory(JSON.parse(saved));
    if (isDarkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDarkMode]);

  const saveToHistory = (newResult, industryName) => {
    const scanEntry = { id: Date.now(), industry: industryName, score: newResult.match_percentage, date: new Date().toLocaleDateString(), data: newResult };
    const updated = [scanEntry, ...history].slice(0, 5);
    setHistory(updated);
    localStorage.setItem('resumeScannerHistory', JSON.stringify(updated));
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setResults(null); setCoverLetter(null); setLinkedinSummary(null);
    const formData = new FormData();
    formData.append('resume', file); formData.append('job_description', jobDescription); formData.append('industry', industry);
    try {
      const resp = await fetch('http://localhost:8000/api/analyze-resume', { method: 'POST', body: formData });
      const data = await resp.json();
      const parsed = JSON.parse(data.data);
      setResults(parsed);
      saveToHistory(parsed, industries.find(i => i.id === industry)?.name);
    } catch (err) { alert("Backend error."); } finally { setLoading(false); }
  };

  const handleAction = async (type) => {
    type === 'letter' ? setLoadingLetter(true) : setLoadingLinkedin(true);
    const endpoint = type === 'letter' ? 'generate-cover-letter' : 'optimize-linkedin';
    const formData = new FormData();
    formData.append('resume', file); formData.append('job_description', jobDescription); formData.append('industry', industry);
    try {
      const resp = await fetch(`http://localhost:8000/api/${endpoint}`, { method: 'POST', body: formData });
      const data = await resp.json();
      type === 'letter' ? setCoverLetter(data.cover_letter) : setLinkedinSummary(data.linkedin_summary);
    } catch (e) { alert("Failed."); } finally { type === 'letter' ? setLoadingLetter(false) : setLoadingLinkedin(false); }
  };

  return (
    <div className={`relative min-h-screen transition-all font-sans pb-20 overflow-hidden ${isDarkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* FLOATING HISTORY SIDEBAR */}
      <aside className={`fixed left-0 top-1/4 z-40 w-64 p-6 rounded-r-[2rem] border-y border-r transition-all duration-500 transform ${history.length > 0 ? 'translate-x-0' : '-translate-x-full'} ${isDarkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200 shadow-xl'}`}>
        <h3 className="text-xs font-black uppercase tracking-widest mb-6 opacity-40">Recent History</h3>
        <div className="space-y-3">
          {history.map((scan) => (
            <button key={scan.id} onClick={() => setResults(scan.data)} className="w-full text-left p-3 rounded-xl border border-transparent hover:border-blue-500/20 hover:bg-blue-500/5 transition-all group">
              <p className="text-xs font-black truncate group-hover:text-blue-500">{scan.industry}</p>
              <div className="flex justify-between mt-1"><span className="text-[10px] opacity-30">{scan.date}</span><span className="text-xs font-black text-blue-500">{scan.score}%</span></div>
            </button>
          ))}
        </div>
      </aside>

      {/* Background Blobs */}
      <div className={`fixed top-0 left-0 w-[500px] h-[500px] rounded-full blur-[120px] pointer-events-none ${isDarkMode ? 'bg-blue-900/10' : 'bg-blue-100/50'}`}></div>

      {/* Navbar */}
      <nav className={`sticky top-0 z-50 border-b backdrop-blur-md px-6 py-4 flex justify-between items-center ${isDarkMode ? 'bg-slate-900/80 border-slate-800' : 'bg-white/80 border-slate-200 shadow-sm'}`}>
        <div className="flex items-center gap-2"><div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black italic">AI</div><span className="text-2xl font-black tracking-tighter">SCANNER.PRO</span></div>
        <button onClick={() => setIsDarkMode(!isDarkMode)} className="px-4 py-2 rounded-xl font-bold border dark:border-slate-700">{isDarkMode ? "☀️ Light" : "🌙 Dark"}</button>
      </nav>

      <div className="relative z-10 max-w-5xl mx-auto mt-12 px-4 space-y-10">
        <header className="text-center space-y-4">
          <h1 className="text-6xl font-black tracking-tight leading-tight">Master the Job Market.</h1>
          <p className="text-xl opacity-60 font-medium italic">Precision ATS Analysis Powered by Llama 3.</p>
        </header>

        {/* INPUT PANEL */}
        <section className={`p-10 rounded-[2.5rem] border shadow-2xl transition-all ${isDarkMode ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200'}`}>
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-3">
                <label className="text-xs font-black uppercase tracking-widest opacity-50">1. Target Industry</label>
                <select value={industry} onChange={(e) => setIndustry(e.target.value)} className={`w-full p-5 rounded-2xl border font-bold outline-none transition-all ${isDarkMode ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-300'}`}>
                  {industries.map(ind => <option key={ind.id} value={ind.id}>{ind.name}</option>)}
                </select>
                <div className={`p-4 rounded-2xl border border-dashed transition-all ${isDarkMode ? 'bg-blue-950/20 border-blue-500/30 text-blue-300' : 'bg-blue-50 border-blue-200 text-blue-700'}`}>
                  <p className="text-xs font-black uppercase mb-1 opacity-70">💡 AI Insight</p>
                  <p className="text-sm font-bold">{adviceMap[industry] || "AI analyzing against industry standards."}</p>
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-xs font-black uppercase tracking-widest opacity-50">2. Resume Upload</label>
                <input type="file" accept=".pdf" onChange={(e) => setFile(e.target.files[0])} className={`w-full p-3.5 rounded-2xl border font-bold ${isDarkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-300'}`} />
              </div>
            </div>
            <div className="space-y-3">
              <label className="text-xs font-black uppercase tracking-widest opacity-50">3. Job Description</label>
              <textarea value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} rows="5" className={`w-full p-6 rounded-3xl border font-medium transition-all resize-none ${isDarkMode ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-300'}`} placeholder="Paste requirements here..." />
            </div>
            <button disabled={loading} className="w-full py-6 bg-blue-600 text-white font-black text-2xl rounded-3xl shadow-2xl hover:bg-blue-500 active:scale-95 transition-all">
              {loading ? "ANALYZING..." : "ANALYZE NOW →"}
            </button>
          </form>
        </section>

        {/* RESULTS PANEL */}
        {results && (
          <div className={`p-10 rounded-[2.5rem] border shadow-2xl space-y-12 transition-all ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
            <div className="w-full space-y-4">
              <div className="flex justify-between items-end">
                <div><h4 className="text-sm font-black uppercase tracking-widest opacity-40">Match Quality</h4><p className={`text-lg font-black ${results.match_percentage >= 75 ? 'text-green-500' : 'text-yellow-500'}`}>{results.match_percentage >= 75 ? '● Strong Match' : '● Needs Optimization'}</p></div>
                <div className="text-7xl font-black italic tracking-tighter">{results.match_percentage}%</div>
              </div>
              <div className="w-full h-5 rounded-full overflow-hidden bg-slate-800/20"><div className="h-full bg-blue-600 transition-all duration-[1500ms]" style={{ width: `${results.match_percentage}%` }}></div></div>
            </div>

            {/* RADAR CHART */}
            {results.skills_gap && (
              <div className="h-[450px] w-full p-8 border rounded-[2rem] dark:border-slate-800">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={results.skills_gap}>
                    <PolarGrid stroke="#334155" />
                    <PolarAngleAxis dataKey="skill" tick={{fill: isDarkMode ? "#64748b" : "#475569", fontWeight: '900'}} />
                    <Radar name="You" dataKey="candidate_score" stroke="#2563eb" fill="#2563eb" fillOpacity={0.6} />
                    <Radar name="Job" dataKey="required_score" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.4} />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className="flex flex-col md:flex-row justify-center gap-8 pt-10 border-t border-slate-800/10">
              <button onClick={() => handleAction('linkedin')} disabled={loadingLinkedin} className="px-12 py-5 bg-blue-600 text-white text-xl font-black rounded-3xl shadow-2xl transition-all">{loadingLinkedin ? "OPTIMIZING..." : "🚀 OPTIMIZE LINKEDIN"}</button>
              <button onClick={() => handleAction('letter')} disabled={loadingLetter} className="px-12 py-5 bg-indigo-600 text-white text-xl font-black rounded-3xl shadow-2xl transition-all">{loadingLetter ? "WRITING..." : "✨ AI COVER LETTER"}</button>
            </div>

            <div className="space-y-10">
              {linkedinSummary && <div className="p-10 rounded-[2.5rem] border bg-slate-950/50"><h3 className="text-2xl font-black text-blue-500 italic mb-6 uppercase">LinkedIn Bio</h3><p className="whitespace-pre-wrap font-bold text-lg opacity-80">{linkedinSummary}</p></div>}
              {coverLetter && <div className="p-10 rounded-[2.5rem] border bg-slate-950/50"><h3 className="text-2xl font-black text-indigo-500 italic mb-6 uppercase">Cover Letter</h3><p className="whitespace-pre-wrap font-bold text-lg opacity-80">{coverLetter}</p></div>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App