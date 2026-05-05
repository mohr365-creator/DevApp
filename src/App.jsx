import React, { useState, useMemo, useEffect } from 'react';
import { 
  Rocket, 
  CheckCircle, 
  AlertTriangle, 
  FileText, 
  LayoutDashboard, 
  Link as LinkIcon, 
  Plus, 
  Search, 
  Trash2, 
  Edit, 
  Save, 
  X, 
  Activity,
  ShieldCheck,
  Target,
  Compass,
  ArrowRight,
  BookOpen,
  Download,
  Flag,
  Scale,
  Filter,
  Paperclip,
  ChevronDown,
  Menu,
  Layers,
  GitBranch,
  Zap,
  Users,
  Wrench,
  Building2,
  Cog,
  Bug,
  Network,
  TestTube2,
  ClipboardCheck,
  FileCheck2,
  AlertCircle,
  ChevronRight,
  Award
} from 'lucide-react';

// ==========================================
// 1. HELPER COMPONENTS & UTILITIES
// ==========================================

const Card = ({ children, className = '' }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-200 ${className}`}>
    {children}
  </div>
);

const Badge = ({ children, color = 'blue', className = '' }) => {
  const colors = {
    blue: 'bg-blue-100 text-blue-800 border-blue-200',
    green: 'bg-green-100 text-green-800 border-green-200',
    yellow: 'bg-amber-100 text-amber-800 border-amber-200',
    red: 'bg-red-100 text-red-800 border-red-200',
    gray: 'bg-slate-100 text-slate-800 border-slate-200',
    purple: 'bg-purple-100 text-purple-800 border-purple-200',
    indigo: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    teal: 'bg-teal-100 text-teal-800 border-teal-200',
    orange: 'bg-orange-100 text-orange-800 border-orange-200',
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${colors[color] || colors.gray} ${className}`}>
      {children}
    </span>
  );
};

const NavButton = ({ active, onClick, icon, label }) => (
  <button
    onClick={onClick}
    className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
      active ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

const StatCard = ({ title, value, subtitle, icon, color }) => {
    const bgColors = {
      blue: 'bg-blue-50',
      green: 'bg-green-50',
      indigo: 'bg-indigo-50',
      amber: 'bg-amber-50',
    };
    
    return (
      <Card className="p-5 flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-lg ${bgColors[color] || 'bg-slate-50'}`}>
          {icon}
        </div>
      </Card>
    );
};

const StatusIndicator = ({ status }) => {
  const color = status === 'Validated' || status === 'Verified' ? 'blue' : 
                status === 'Failed' ? 'red' : 
                status.includes('Review') || status.includes('Progress') ? 'green' : 'gray';
  return <Badge color={color}>{status}</Badge>;
};

const getNextId = (items, prefix) => {
  const nums = items
    .filter(i => i.id && i.id.startsWith(prefix))
    .map(i => {
      const match = i.id.replace(prefix, '').match(/\d+/);
      return match ? parseInt(match[0], 10) : 0;
    })
    .filter(n => !isNaN(n));
  
  const max = nums.length > 0 ? Math.max(...nums) : 0;
  return `${prefix}${String(max + 1).padStart(3, '0')}`;
};

// ==========================================
// 2. CONSTANTS & MOCK DATA
// ==========================================

const REGULATORY_LIBRARY = [
  {
    code: '14 CFR 25.1309',
    title: 'Equipment, systems, and installations',
    source: 'FAA Part 25',
    category: 'Standard',
    text: 'The equipment, systems, and installations whose functioning is required by this subchapter, must be designed to ensure that they perform their intended functions under any foreseeable operating condition.'
  },
  {
    code: 'CS 25.1309',
    title: 'Equipment, systems, and installations',
    source: 'EASA CS-25',
    category: 'Standard',
    text: 'The equipment, systems, and installations must be designed to ensure that they perform their intended functions under any foreseeable operating condition.'
  },
  {
    code: '14 CFR 25.671',
    title: 'General: Control Systems',
    source: 'FAA Part 25',
    category: 'Standard',
    text: 'Each control and control system must operate with the ease, smoothness, and positiveness appropriate to its function.'
  },
  {
    code: '14 CFR 25.901',
    title: 'Installation: Powerplant',
    source: 'FAA Part 25',
    category: 'Standard',
    text: 'For each powerplant an installation must be established that includes the installation of instructions for continued airworthiness.'
  },
  {
    code: 'CS 25.801',
    title: 'Ditching',
    source: 'EASA CS-25',
    category: 'Standard',
    text: 'If certification with ditching provisions is requested, the aeroplane must meet the requirements of this paragraph and §§ 25.807(e), 25.1411 and 25.1415(a).'
  },
  {
    code: '14 CFR 25.1301',
    title: 'Function and installation',
    source: 'FAA Part 25',
    category: 'Standard',
    text: 'Each item of installed equipment must be of a kind and design appropriate to its intended function.'
  },
  {
    code: '14 CFR 25.981',
    title: 'Fuel Tank Ignition Prevention',
    source: 'FAA Part 25',
    category: 'Standard',
    text: 'No ignition source may be present at each point in the fuel tank or fuel tank system where catastrophic failure could occur.'
  },
  {
    code: 'AC 25.1309-1A',
    title: 'System Design and Analysis',
    source: 'Advisory Circular',
    category: 'Non-Standard',
    text: 'Describes acceptable means for showing compliance with the requirements of § 25.1309 regarding system safety assessments.'
  },
  {
    code: 'AC 20-115D',
    title: 'Airborne Software Assurance',
    source: 'Advisory Circular',
    category: 'Non-Standard',
    text: 'Recognizes DO-178C as an acceptable means of compliance for the software aspects of airborne systems and equipment.'
  },
  {
    code: 'AC 20-152A',
    title: 'Development Assurance (Hardware)',
    source: 'Advisory Circular',
    category: 'Non-Standard',
    text: 'Recognizes DO-254 as an acceptable means of compliance for the design assurance of airborne electronic hardware.'
  },
  {
    code: 'AC 25-17A',
    title: 'Transport Airplane EWIS',
    source: 'Advisory Circular',
    category: 'Non-Standard',
    text: 'Guidance for certification of electrical wiring interconnection systems (EWIS) on transport category airplanes.'
  }
];

const INITIAL_GOALS = [
  { id: 'GOAL-01', title: 'Safe', description: 'Ensure the highest level of safety for passengers and crew.' },
  { id: 'GOAL-02', title: 'Certifiable', description: 'Meet all regulatory requirements for Type Certification (TC).' },
  { id: 'GOAL-03', title: 'Market Leader', description: 'Provide superior performance and economics to capture market share.' }
];

const INITIAL_NEEDS = [
  {
    id: 'CUST-001',
    title: 'Long Range Capability',
    source: 'Customer',
    text: 'The aircraft must be capable of flying 3000nm with full payload without refueling.',
    linkedGoalId: 'GOAL-03'
  },
  {
    id: 'REG-001',
    title: 'Noise Abatement Stage 5',
    source: 'Regulatory (FAA)',
    text: 'Propulsion system noise levels must meet Stage 5 limits as defined in 14 CFR Part 36.',
    linkedGoalId: 'GOAL-02'
  }
];

const INITIAL_CONOPS = [
  {
    id: 'OPS-001',
    title: 'Trans-Atlantic Flight',
    phase: 'Cruise',
    text: 'The aircraft executes a 7-hour cruise at 40,000ft ensuring cabin comfort and fuel efficiency.',
    linkedNeedId: 'CUST-001'
  },
  {
    id: 'OPS-002',
    title: 'Rejected Takeoff (RTO)',
    phase: 'Takeoff',
    text: 'Pilots must be able to safely stop the aircraft on the runway if an engine failure occurs before V1.',
    linkedNeedId: 'REG-001'
  }
];

const INITIAL_REQS = [
  {
    id: 'SYS-001',
    title: 'Maximum Takeoff Weight',
    text: 'The system shall have a Maximum Takeoff Weight (MTOW) not exceeding 75,000 kg.',
    type: 'Performance',
    criticality: 'DAL B',
    verificationMethod: 'Analysis',
    validationStatus: 'Validated',
    verificationStatus: 'Verified',
    parentId: null,
    sourceNeedId: 'CUST-001', 
    sourceConOpsId: 'OPS-001',
    lastUpdated: '2023-10-15',
    validationArtifact: null,
    verificationArtifact: null,
  },
  {
    id: 'SYS-002',
    title: 'Thrust Reverser Deployment',
    text: 'The thrust reverser system shall prevent deployment in flight.',
    type: 'Safety',
    criticality: 'DAL A',
    verificationMethod: 'Test',
    validationStatus: 'Validated',
    verificationStatus: 'Open',
    parentId: null,
    sourceNeedId: 'REG-001',
    sourceConOpsId: 'OPS-002',
    lastUpdated: '2023-10-16',
    validationArtifact: null,
    verificationArtifact: null,
  },
  {
    id: 'SYS-003',
    title: 'Actuator Lock Mechanism',
    text: 'The actuator shall include a mechanical locking mechanism that engages when stowed.',
    type: 'Functional',
    criticality: 'DAL A',
    verificationMethod: 'Inspection',
    validationStatus: 'Draft',
    verificationStatus: 'Open',
    parentId: 'SYS-002',
    sourceNeedId: null,
    sourceConOpsId: null,
    lastUpdated: '2023-10-18',
    validationArtifact: null,
    verificationArtifact: null,
  }
];

// ==========================================
// 3. SUB-VIEW COMPONENTS
// ==========================================

const DashboardView = ({ stats, requirements, needs, conops, goals }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2">
        {goals.map(goal => (
          <div key={goal.id} className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-5 text-white shadow-md relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Flag size={64} />
            </div>
            <div className="relative z-10">
               <div className="flex items-center gap-2 mb-2">
                 <Flag size={16} className="text-orange-400" />
                 <span className="text-xs font-bold tracking-wider text-slate-400 uppercase">Top Level Goal</span>
               </div>
               <h3 className="text-xl font-bold mb-1">{goal.title}</h3>
               <p className="text-sm text-slate-300">{goal.description}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Requirements" value={stats.total} icon={<FileText className="text-blue-500" />} color="blue" />
        <StatCard title="Validated" value={`${Math.round((stats.validated / stats.total) * 100) || 0}%`} subtitle={`${stats.validated}/${stats.total} reqs`} icon={<ShieldCheck className="text-green-500" />} color="green" />
        <StatCard title="Verified" value={`${Math.round((stats.verified / stats.total) * 100) || 0}%`} subtitle={`${stats.verified}/${stats.total} reqs`} icon={<CheckCircle className="text-indigo-500" />} color="indigo" />
        <StatCard title="Safety Critical" value={stats.safetyCritical} subtitle="DAL A / Safety Type" icon={<AlertTriangle className="text-amber-500" />} color="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">Workflow Maturity</h3>
          <div className="relative">
            <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-slate-200" />
            <div className="space-y-8 relative">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center shrink-0 border-4 border-white shadow-sm z-10">
                  <Flag className="text-orange-600" size={20} />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900">Top Level Goals</h4>
                  <p className="text-sm text-slate-500 mt-1">3 Strategic Pillars Defined</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center shrink-0 border-4 border-white shadow-sm z-10">
                  <Target className="text-purple-600" size={20} />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900">Product Needs</h4>
                  <p className="text-sm text-slate-500 mt-1">{needs.length} Needs Identified</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-teal-100 flex items-center justify-center shrink-0 border-4 border-white shadow-sm z-10">
                  <Compass className="text-teal-600" size={20} />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900">Concept of Operations</h4>
                  <p className="text-sm text-slate-500 mt-1">{conops.length} Scenarios Defined</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center shrink-0 border-4 border-white shadow-sm z-10">
                  <FileText className="text-blue-600" size={20} />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900">System Requirements</h4>
                  <p className="text-sm text-slate-500 mt-1">{requirements.length} Requirements Generated</p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Quick Health Check</h3>
          <div className="space-y-4">
             <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
               <span className="text-sm text-slate-500">Orphan Requirements</span>
               <div className="flex justify-between items-end mt-1">
                 <span className="text-2xl font-bold text-slate-900">
                   {requirements.filter(r => !r.parentId && !r.sourceNeedId && !r.sourceConOpsId).length}
                 </span>
                 <span className="text-xs text-red-500 font-medium">Needs Attention</span>
               </div>
             </div>
             
             <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
               <span className="text-sm text-slate-500">Unverified Safety Reqs</span>
               <div className="flex justify-between items-end mt-1">
                 <span className="text-2xl font-bold text-slate-900">
                   {requirements.filter(r => r.type === 'Safety' && r.verificationStatus !== 'Verified').length}
                 </span>
                 <span className="text-xs text-amber-500 font-medium">Critical</span>
               </div>
             </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

const ComplianceView = ({ library, needs, onAddNeed }) => {
  const [filterCategory, setFilterCategory] = useState('All');

  const isActivated = (regCode) => needs.some(n => n.title.includes(regCode));

  const activateRegulation = (reg) => {
    if (isActivated(reg.code)) return;
    const newId = getNextId(needs, 'REG-');
    onAddNeed({
      id: newId,
      title: `${reg.code}: ${reg.title}`,
      source: reg.source.includes('FAA') ? 'Regulatory (FAA)' : 'Regulatory (EASA)',
      text: reg.text,
      linkedGoalId: 'GOAL-02'
    });
  };

  const filteredLibrary = library.filter(reg => {
    if (filterCategory === 'All') return true;
    return reg.category === filterCategory;
  });

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Scale className="text-slate-800" size={28} />
              <h2 className="text-2xl font-bold text-slate-900">Compliance Library</h2>
            </div>
            <p className="text-slate-600 max-w-2xl text-sm">
              Central repository for applicable FAA and EASA regulations.
            </p>
          </div>
          <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-lg border border-slate-200">
            <Filter size={16} className="text-slate-500 ml-2" />
            <select 
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="bg-transparent border-none text-sm font-medium text-slate-700 focus:ring-0 cursor-pointer"
            >
              <option value="All">All Regulations</option>
              <option value="Standard">Standard (FAR/CS)</option>
              <option value="Non-Standard">Non-Standard (AC/Policy)</option>
            </select>
          </div>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Code / Document</th>
                <th className="px-6 py-4">Title & Description</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLibrary.map((reg, idx) => {
                const active = isActivated(reg.code);
                return (
                  <tr key={idx} className={`hover:bg-slate-50 transition-colors ${active ? 'bg-slate-50/50' : ''}`}>
                    <td className="px-6 py-4">
                      <div className="font-mono font-bold text-slate-700">{reg.code}</div>
                      <div className="text-xs text-slate-400 mt-1">{reg.source}</div>
                    </td>
                    <td className="px-6 py-4 max-w-md">
                      <div className="font-medium text-slate-900">{reg.title}</div>
                      <div className="text-xs text-slate-500 mt-1 line-clamp-2">{reg.text}</div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge color={reg.category === 'Standard' ? 'blue' : 'orange'}>{reg.category}</Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {active ? (
                        <span className="inline-flex items-center gap-1 text-green-600 font-medium text-xs px-3 py-1 bg-green-50 rounded-full border border-green-100">
                          <CheckCircle size={14} /> Active
                        </span>
                      ) : (
                        <button
                          onClick={() => activateRegulation(reg)}
                          className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-300 hover:border-blue-400 hover:text-blue-600 text-slate-600 rounded-lg text-xs font-medium transition-all shadow-sm"
                        >
                          <Plus size={14} /> Add to Project
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

const NeedsView = ({ needs, goals, onAdd, onDelete, onEdit }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingNeed, setEditingNeed] = useState(null);
  const [showRegModal, setShowRegModal] = useState(false);
  const [source, setSource] = useState('Customer');
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [linkedGoalId, setLinkedGoalId] = useState('');

  const generatedId = useMemo(() => {
    const prefix = source === 'Customer' ? 'CUST-' : source.includes('Regulatory') ? 'REG-' : 'MKT-';
    return getNextId(needs, prefix);
  }, [needs, source]);

  const handleEdit = (need) => {
    setEditingNeed(need);
    setTitle(need.title);
    setSource(need.source);
    setText(need.text);
    setLinkedGoalId(need.linkedGoalId || '');
    setIsAdding(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (editingNeed) {
      onEdit({ ...editingNeed, title, source, text, linkedGoalId });
      setEditingNeed(null);
    } else {
      onAdd({ id: generatedId, title, source, text, linkedGoalId });
    }
    setIsAdding(false);
    resetForm();
  };

  const resetForm = () => {
    setTitle('');
    setText('');
    setSource('Customer');
    setLinkedGoalId('');
    setEditingNeed(null);
  };

  const importRegulation = (reg) => {
    const newId = getNextId(needs, 'REG-');
    onAdd({
      id: newId,
      title: `${reg.code}: ${reg.title}`,
      source: reg.source.includes('FAA') ? 'Regulatory (FAA)' : 'Regulatory (EASA)',
      text: reg.text,
      linkedGoalId: 'GOAL-02'
    });
    setShowRegModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200 gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">1. Product Needs</h2>
          <p className="text-sm text-slate-500">Stakeholder and Regulatory Constraints</p>
        </div>
        <div className="flex gap-2">
           <button onClick={() => setShowRegModal(true)} className="inline-flex items-center px-4 py-2 border border-slate-300 text-sm font-medium rounded-lg shadow-sm text-slate-700 bg-white hover:bg-slate-50">
            <BookOpen className="h-4 w-4 mr-2" /> Import Regs
          </button>
          <button onClick={() => setIsAdding(true)} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-purple-600 hover:bg-purple-700">
            <Plus className="h-4 w-4 mr-2" /> Add Need
          </button>
        </div>
      </div>

      {isAdding && (
        <Card className="p-6 border-purple-200 ring-2 ring-purple-50">
          <h3 className="text-md font-bold text-slate-800 mb-4">{editingNeed ? 'Edit Product Need' : 'Define New Product Need'}</h3>
          <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Source</label>
              <select value={source} onChange={e => setSource(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg">
                <option>Customer</option>
                <option>Regulatory (FAA)</option>
                <option>Regulatory (EASA)</option>
                <option>Market Research</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">ID {editingNeed ? '' : '(Auto-Generated)'}</label>
              <input value={editingNeed ? editingNeed.id : generatedId} readOnly className="w-full p-2 border border-slate-200 bg-slate-50 text-slate-500 rounded-lg font-mono" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Align with Top Goal</label>
              <select value={linkedGoalId} onChange={e => setLinkedGoalId(e.target.value)} className="w-full p-2 border border-orange-200 bg-orange-50 rounded-lg">
                <option value="">-- Select Alignment --</option>
                {goals.map(g => <option key={g.id} value={g.id}>{g.title}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
              <input required value={title} onChange={e => setTitle(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
              <textarea required value={text} onChange={e => setText(e.target.value)} rows={2} className="w-full p-2 border border-slate-300 rounded-lg" />
            </div>
            <div className="md:col-span-2 flex justify-end gap-2">
              <button type="button" onClick={() => { setIsAdding(false); resetForm(); }} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">{editingNeed ? 'Update Need' : 'Save Need'}</button>
            </div>
          </form>
        </Card>
      )}

      {showRegModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl overflow-hidden max-h-[80vh] flex flex-col">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center shrink-0">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2"><BookOpen size={20} className="text-purple-600"/> Import Regulation</h3>
              <button onClick={() => setShowRegModal(false)}><X size={24} className="text-slate-400" /></button>
            </div>
            <div className="p-6 overflow-y-auto">
              <div className="grid gap-3">
                {REGULATORY_LIBRARY.map((reg, idx) => (
                  <div key={idx} className="flex items-start justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50">
                    <div className="pr-4">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono font-bold text-slate-800">{reg.code}</span>
                        <Badge color={reg.source.includes('EASA') ? 'indigo' : 'blue'}>{reg.source}</Badge>
                      </div>
                      <h4 className="font-medium text-slate-900 text-sm mb-1">{reg.title}</h4>
                      <p className="text-xs text-slate-500 line-clamp-2">{reg.text}</p>
                    </div>
                    <button onClick={() => importRegulation(reg)} className="shrink-0 p-2 text-purple-600 hover:bg-purple-100 rounded-full"><Download size={20} /></button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {needs.map(need => {
          const linkedGoal = goals.find(g => g.id === need.linkedGoalId);
          return (
            <Card key={need.id} className="p-5 flex flex-col md:flex-row gap-4 items-start border-l-4 border-l-purple-500">
              <div className="flex-1">
                 <div className="flex items-center gap-3 mb-2">
                   <span className="font-mono text-sm font-bold text-purple-700 bg-purple-50 px-2 py-1 rounded">{need.id}</span>
                   <h4 className="text-lg font-semibold text-slate-900">{need.title}</h4>
                   <Badge color="purple">{need.source}</Badge>
                 </div>
                 <p className="text-slate-700 mb-3">{need.text}</p>
                 {linkedGoal && <div className="inline-flex items-center gap-2 px-2 py-1 bg-orange-50 border border-orange-100 rounded text-xs text-orange-800"><Flag size={12} /><span>Supports Goal: <strong>{linkedGoal.title}</strong></span></div>}
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleEdit(need)} className="text-slate-400 hover:text-blue-600 p-2"><Edit size={18} /></button>
                <button onClick={() => onDelete(need.id)} className="text-slate-400 hover:text-red-500 p-2"><Trash2 size={18} /></button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

const ConOpsView = ({ conops, needs, onAdd, onDelete, onEdit }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingConOps, setEditingConOps] = useState(null);
  const [newItem, setNewItem] = useState({ title: '', phase: 'Cruise', text: '', linkedNeedId: '' });
  const generatedId = useMemo(() => getNextId(conops, 'OPS-'), [conops]);

  const handleEdit = (conop) => {
    setEditingConOps(conop);
    setNewItem({
      title: conop.title,
      phase: conop.phase,
      text: conop.text,
      linkedNeedId: conop.linkedNeedId || ''
    });
    setIsAdding(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (editingConOps) {
      onEdit({ ...editingConOps, ...newItem });
      setEditingConOps(null);
    } else {
      onAdd({ ...newItem, id: generatedId });
    }
    setIsAdding(false);
    setNewItem({ title: '', phase: 'Cruise', text: '', linkedNeedId: '' });
  };

  const handleCancel = () => {
    setIsAdding(false);
    setEditingConOps(null);
    setNewItem({ title: '', phase: 'Cruise', text: '', linkedNeedId: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">2. Concept of Operations</h2>
          <p className="text-sm text-slate-500">Operational Scenarios, Use Cases, and Phases.</p>
        </div>
        <button onClick={() => setIsAdding(true)} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-teal-600 hover:bg-teal-700">
          <Plus className="h-4 w-4 mr-2" /> Add Scenario
        </button>
      </div>

      {isAdding && (
        <Card className="p-6 border-teal-200 ring-2 ring-teal-50">
          <h3 className="text-md font-bold text-slate-800 mb-4">{editingConOps ? 'Edit Operational Scenario' : 'Define Operational Scenario'}</h3>
          <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">ID {editingConOps ? '' : '(Auto)'}</label>
              <input value={editingConOps ? editingConOps.id : generatedId} readOnly className="w-full p-2 border border-slate-200 bg-slate-50 text-slate-500 font-mono rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Flight Phase</label>
              <select value={newItem.phase} onChange={e => setNewItem({...newItem, phase: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg">
                <option>Standing</option>
                <option>Engine Start</option>
                <option>Taxi</option>
                <option>Takeoff</option>
                <option>Climb</option>
                <option>Cruise</option>
                <option>Descent</option>
                <option>Arrival</option>
                <option>Landing</option>
                <option>Engine Shutdown</option>
                <option>Maintenance</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Satisfies Need (Optional)</label>
              <select value={newItem.linkedNeedId} onChange={e => setNewItem({...newItem, linkedNeedId: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg">
                <option value="">-- None --</option>
                {needs.map(n => <option key={n.id} value={n.id}>{n.id}: {n.title}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Scenario Title</label>
              <input required value={newItem.title} onChange={e => setNewItem({...newItem, title: e.target.value})} className="w-full p-2 border border-slate-300 rounded-lg" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
              <textarea required value={newItem.text} onChange={e => setNewItem({...newItem, text: e.target.value})} rows={2} className="w-full p-2 border border-slate-300 rounded-lg" />
            </div>
            <div className="md:col-span-2 flex justify-end gap-2">
              <button type="button" onClick={handleCancel} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700">{editingConOps ? 'Update Scenario' : 'Save Scenario'}</button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4">
        {conops.map(item => {
          const linkedNeed = needs.find(n => n.id === item.linkedNeedId);
          return (
            <Card key={item.id} className="p-5 flex flex-col md:flex-row gap-4 items-start border-l-4 border-l-teal-500">
              <div className="flex-1">
                 <div className="flex items-center gap-3 mb-2">
                   <span className="font-mono text-sm font-bold text-teal-700 bg-teal-50 px-2 py-1 rounded">{item.id}</span>
                   <h4 className="text-lg font-semibold text-slate-900">{item.title}</h4>
                   <Badge color="teal">{item.phase}</Badge>
                 </div>
                 <p className="text-slate-700 mb-2">{item.text}</p>
                 {linkedNeed && <div className="flex items-center gap-2 text-sm text-slate-500 mt-3 pt-3 border-t border-slate-100"><ArrowRight size={14} /><span>Satisfies:</span><span className="bg-purple-50 text-purple-700 px-2 py-0.5 rounded font-mono text-xs">{linkedNeed.id}</span></div>}
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleEdit(item)} className="text-slate-400 hover:text-blue-600 p-2"><Edit size={18} /></button>
                <button onClick={() => onDelete(item.id)} className="text-slate-400 hover:text-red-500 p-2"><Trash2 size={18} /></button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

const RequirementsView = ({ requirements, needs, conops, onEdit, onDelete, onAdd, onStatusChange, onLinkArtifact }) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  const filteredReqs = requirements.filter(req => 
    req.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    req.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
    req.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">3. Requirements</h2>
          <p className="text-sm text-slate-500">Functional & Technical Specifications</p>
        </div>
        <div className="flex gap-2">
          <input type="text" className="hidden sm:block pl-3 pr-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" placeholder="Search reqs..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          <button onClick={onAdd} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700"><Plus className="h-4 w-4 mr-2" /> New Req</button>
        </div>
      </div>

      <div className="space-y-4">
        {filteredReqs.map(req => (
          <Card key={req.id} className="p-0 overflow-hidden hover:shadow-md transition-shadow border-l-4 border-l-blue-500">
            <div className="p-5">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded">{req.id}</span>
                  <h4 className="text-lg font-semibold text-slate-900">{req.title}</h4>
                  <Badge color={req.type === 'Safety' ? 'red' : 'blue'}>{req.type}</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => onEdit(req)} className="p-1 text-slate-400 hover:text-blue-600 transition-colors"><Edit size={18} /></button>
                  <button onClick={() => onDelete(req.id)} className="p-1 text-slate-400 hover:text-red-600 transition-colors"><Trash2 size={18} /></button>
                </div>
              </div>
              
              <p className="mt-3 text-slate-700 leading-relaxed font-medium">{req.text}</p>
              
              <div className="mt-5 flex flex-wrap gap-y-3 gap-x-6 pt-4 border-t border-slate-100 text-sm">
                <div className="flex gap-4 mr-auto w-full md:w-auto mb-2 md:mb-0">
                   {req.sourceNeedId && <div className="flex items-center gap-1 text-purple-700"><Target size={14} /><span className="font-mono text-xs">{req.sourceNeedId}</span></div>}
                   {req.sourceConOpsId && <div className="flex items-center gap-1 text-teal-700"><Compass size={14} /><span className="font-mono text-xs">{req.sourceConOpsId}</span></div>}
                   {req.parentId && <div className="flex items-center gap-1 text-blue-700"><LinkIcon size={14} /><span className="font-mono text-xs">{req.parentId}</span></div>}
                </div>

                {/* Validation Dropdown */}
                <div className="flex items-center gap-2 relative group">
                  <span className="text-slate-500">Val:</span>
                  <div className="relative">
                    <select
                      value={req.validationStatus}
                      onChange={(e) => onStatusChange(req.id, 'validationStatus', e.target.value)}
                      className={`appearance-none pl-2 pr-6 py-0.5 rounded text-xs font-medium border cursor-pointer focus:outline-none focus:ring-1 focus:ring-blue-500 ${
                        req.validationStatus === 'Validated' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                        req.validationStatus === 'In Review' ? 'bg-green-100 text-green-800 border-green-200' :
                        'bg-slate-100 text-slate-800 border-slate-200'
                      }`}
                    >
                      <option value="Draft">Draft</option>
                      <option value="In Review">In Review</option>
                      <option value="Validated">Validated</option>
                    </select>
                    <ChevronDown size={12} className="absolute right-1 top-1.5 pointer-events-none text-current opacity-70" />
                  </div>
                  <button onClick={() => onLinkArtifact(req.id, 'validation')} className={`p-1 rounded hover:bg-slate-100 transition-colors ${req.validationArtifact ? 'text-blue-600' : 'text-slate-300 hover:text-slate-500'}`} title={req.validationArtifact ? `Linked: ${req.validationArtifact}` : "Link Validation Artifact"}><Paperclip size={14} /></button>
                </div>

                {/* Verification Dropdown */}
                <div className="flex items-center gap-2 relative group">
                  <span className="text-slate-500">Ver:</span>
                  <div className="relative">
                    <select
                      value={req.verificationStatus}
                      onChange={(e) => onStatusChange(req.id, 'verificationStatus', e.target.value)}
                      className={`appearance-none pl-2 pr-6 py-0.5 rounded text-xs font-medium border cursor-pointer focus:outline-none focus:ring-1 focus:ring-blue-500 ${
                        req.verificationStatus === 'Verified' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                        req.verificationStatus === 'In Progress' ? 'bg-green-100 text-green-800 border-green-200' :
                        req.verificationStatus === 'Failed' ? 'bg-red-100 text-red-800 border-red-200' :
                        'bg-slate-100 text-slate-800 border-slate-200'
                      }`}
                    >
                      <option value="Open">Open</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Verified">Verified</option>
                      <option value="Failed">Failed</option>
                    </select>
                    <ChevronDown size={12} className="absolute right-1 top-1.5 pointer-events-none text-current opacity-70" />
                  </div>
                  <button onClick={() => onLinkArtifact(req.id, 'verification')} className={`p-1 rounded hover:bg-slate-100 transition-colors ${req.verificationArtifact ? 'text-blue-600' : 'text-slate-300 hover:text-slate-500'}`} title={req.verificationArtifact ? `Linked: ${req.verificationArtifact}` : "Link Verification Artifact"}><Paperclip size={14} /></button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

const TraceabilityView = ({ requirements, needs, conops, goals }) => {
  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <LinkIcon className="text-slate-400" size={20} />
          4. Traceability Matrix
        </h3>
        <p className="text-sm text-slate-500 mb-6">Showing flow from Top Goal → Need → ConOps → Requirement</p>
        
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 w-1/6">Top Goal</th>
                <th className="px-4 py-3 w-1/6">Product Need</th>
                <th className="px-4 py-3 w-1/6">ConOps Scenario</th>
                <th className="px-4 py-3 w-1/4">Requirement</th>
                <th className="px-4 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requirements.map(req => {
                const conopsItem = conops.find(c => c.id === req.sourceConOpsId);
                const needItem = needs.find(n => n.id === req.sourceNeedId || (conopsItem && n.id === conopsItem.linkedNeedId));
                const parentReq = requirements.find(p => p.id === req.parentId);
                const goalItem = needItem ? goals.find(g => g.id === needItem.linkedGoalId) : null;
                const isOrphan = !conopsItem && !needItem && !parentReq;

                return (
                  <tr key={req.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs align-top">
                      {goalItem ? ( <div className="flex flex-col gap-1"><Badge color="orange">{goalItem.title}</Badge></div> ) : <span className="text-slate-300">--</span>}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs align-top">
                      {needItem ? ( <div className="p-2 bg-purple-50 rounded border border-purple-100 text-purple-900"><strong>{needItem.id}</strong><div className="truncate w-24 text-[10px] text-purple-700">{needItem.title}</div></div> ) : <span className="text-slate-300">--</span>}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs align-top">
                      {conopsItem ? ( <div className="p-2 bg-teal-50 rounded border border-teal-100 text-teal-900"><strong>{conopsItem.id}</strong><div className="truncate w-24 text-[10px] text-teal-700">{conopsItem.title}</div></div> ) : <span className="text-slate-300">--</span>}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs align-top">
                       <div className="p-2 bg-blue-50 rounded border border-blue-100 text-blue-900"><strong>{req.id}</strong><div className="truncate w-32 text-[10px] text-blue-700">{req.title}</div></div>
                       {parentReq && <div className="mt-1 text-[10px] text-slate-400">Child of {parentReq.id}</div>}
                    </td>
                    <td className="px-4 py-3 text-right align-middle">
                      {isOrphan ? <Badge color="red">Orphan</Badge> : <Badge color="green">Linked</Badge>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

const ValidationView = ({ requirements, onStatusChange, onLinkArtifact }) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  const filteredReqs = requirements.filter(req => 
    req.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    req.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
    req.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-3 mb-2">
          <ShieldCheck className="text-green-600" size={28} />
          <h2 className="text-2xl font-bold text-slate-900">5. Validation</h2>
        </div>
        <p className="text-slate-600 italic">"Are we building the right thing?"</p>
        <p className="text-sm text-slate-500 mt-2">
          Validate that requirements correctly address stakeholder needs and intended use.
        </p>
      </div>

      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div>
          <h3 className="text-md font-semibold text-slate-900">Validation Activities</h3>
          <p className="text-xs text-slate-500">Provide objective evidence that requirements are correct</p>
        </div>
        <input 
          type="text" 
          className="pl-3 pr-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-sm focus:outline-none focus:ring-1 focus:ring-green-500" 
          placeholder="Search requirements..." 
          value={searchTerm} 
          onChange={(e) => setSearchTerm(e.target.value)} 
        />
      </div>

      <div className="space-y-4">
        {filteredReqs.map(req => (
          <Card key={req.id} className="p-0 overflow-hidden hover:shadow-md transition-shadow border-l-4 border-l-green-500">
            <div className="p-5">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded">{req.id}</span>
                  <h4 className="text-lg font-semibold text-slate-900">{req.title}</h4>
                  <Badge color={req.type === 'Safety' ? 'red' : 'blue'}>{req.type}</Badge>
                </div>
                <div className="relative">
                  <select
                    value={req.validationStatus}
                    onChange={(e) => onStatusChange(req.id, 'validationStatus', e.target.value)}
                    className={`appearance-none pl-3 pr-8 py-1.5 rounded-lg text-sm font-medium border cursor-pointer focus:outline-none focus:ring-2 focus:ring-green-500 ${
                      req.validationStatus === 'Validated' ? 'bg-green-100 text-green-800 border-green-200' :
                      req.validationStatus === 'In Review' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                      'bg-slate-100 text-slate-800 border-slate-200'
                    }`}
                  >
                    <option value="Draft">Draft</option>
                    <option value="In Review">In Review</option>
                    <option value="Validated">Validated</option>
                  </select>
                  <ChevronDown size={14} className="absolute right-2 top-2 pointer-events-none text-current opacity-70" />
                </div>
              </div>
              
              <p className="text-slate-700 leading-relaxed mb-4">{req.text}</p>
              
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-slate-700">Validation Evidence</span>
                  <button 
                    onClick={() => onLinkArtifact(req.id, 'validation')} 
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-medium rounded-lg transition-colors"
                  >
                    <Paperclip size={14} />
                    {req.validationArtifact ? 'Update Evidence' : 'Link Evidence'}
                  </button>
                </div>
                {req.validationArtifact ? (
                  <div className="flex items-center gap-2 text-sm text-slate-600 bg-white p-2 rounded border border-slate-200">
                    <CheckCircle size={16} className="text-green-600" />
                    <span className="font-mono text-xs">{req.validationArtifact}</span>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No validation evidence linked</p>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

const VerificationView = ({ requirements, onStatusChange, onLinkArtifact }) => {
  const [searchTerm, setSearchTerm] = useState('');
  
  const filteredReqs = requirements.filter(req => 
    req.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    req.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
    req.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-3 mb-2">
          <CheckCircle className="text-indigo-600" size={28} />
          <h2 className="text-2xl font-bold text-slate-900">6. Verification</h2>
        </div>
        <p className="text-slate-600 italic">"Did we build the thing right?"</p>
        <p className="text-sm text-slate-500 mt-2">
          Verify that the implementation meets requirements through test, analysis, inspection, or demonstration.
        </p>
      </div>

      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div>
          <h3 className="text-md font-semibold text-slate-900">Verification Activities</h3>
          <p className="text-xs text-slate-500">Provide objective evidence that requirements are implemented correctly</p>
        </div>
        <input 
          type="text" 
          className="pl-3 pr-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" 
          placeholder="Search requirements..." 
          value={searchTerm} 
          onChange={(e) => setSearchTerm(e.target.value)} 
        />
      </div>

      <div className="space-y-4">
        {filteredReqs.map(req => (
          <Card key={req.id} className="p-0 overflow-hidden hover:shadow-md transition-shadow border-l-4 border-l-indigo-500">
            <div className="p-5">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded">{req.id}</span>
                  <h4 className="text-lg font-semibold text-slate-900">{req.title}</h4>
                  <Badge color={req.type === 'Safety' ? 'red' : 'blue'}>{req.type}</Badge>
                </div>
                <div className="relative">
                  <select
                    value={req.verificationStatus}
                    onChange={(e) => onStatusChange(req.id, 'verificationStatus', e.target.value)}
                    className={`appearance-none pl-3 pr-8 py-1.5 rounded-lg text-sm font-medium border cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      req.verificationStatus === 'Verified' ? 'bg-indigo-100 text-indigo-800 border-indigo-200' :
                      req.verificationStatus === 'In Progress' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                      req.verificationStatus === 'Failed' ? 'bg-red-100 text-red-800 border-red-200' :
                      'bg-slate-100 text-slate-800 border-slate-200'
                    }`}
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Verified">Verified</option>
                    <option value="Failed">Failed</option>
                  </select>
                  <ChevronDown size={14} className="absolute right-2 top-2 pointer-events-none text-current opacity-70" />
                </div>
              </div>
              
              <p className="text-slate-700 leading-relaxed mb-3">{req.text}</p>
              
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <span className="text-xs font-semibold text-slate-500">Method</span>
                  <p className="text-sm text-slate-900 font-medium mt-1">{req.verificationMethod || 'Not specified'}</p>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <span className="text-xs font-semibold text-slate-500">Criticality</span>
                  <p className="text-sm text-slate-900 font-medium mt-1">{req.criticality || 'Not specified'}</p>
                </div>
              </div>
              
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-slate-700">Verification Evidence</span>
                  <button 
                    onClick={() => onLinkArtifact(req.id, 'verification')} 
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-lg transition-colors"
                  >
                    <Paperclip size={14} />
                    {req.verificationArtifact ? 'Update Evidence' : 'Link Evidence'}
                  </button>
                </div>
                {req.verificationArtifact ? (
                  <div className="flex items-center gap-2 text-sm text-slate-600 bg-white p-2 rounded border border-slate-200">
                    <CheckCircle size={16} className="text-indigo-600" />
                    <span className="font-mono text-xs">{req.verificationArtifact}</span>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No verification evidence linked</p>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

// ==========================================
// 4. MODALS & FORMS
// ==========================================

const RequirementModal = ({ isOpen, onClose, onSave, initialData, existingRequirements, needs, conops }) => {
  const [formData, setFormData] = useState({
    id: '', title: '', text: '', type: 'Functional', criticality: 'DAL C',
    verificationMethod: 'Test', validationStatus: 'Draft', verificationStatus: 'Open',
    parentId: '', sourceNeedId: '', sourceConOpsId: ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      const nextId = getNextId(existingRequirements, 'SYS-');
      setFormData(prev => ({ ...prev, id: nextId }));
    }
  }, [initialData, existingRequirements]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden">
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-900">{initialData ? 'Edit Requirement' : 'New Requirement'}</h3>
          <button onClick={onClose}><X size={24} className="text-slate-400" /></button>
        </div>
        
        <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Requirement ID</label>
              <input required name="id" value={formData.id} onChange={handleChange} disabled={!!initialData} className="w-full p-2 border border-slate-300 bg-slate-50 font-mono rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
              <input required name="title" value={formData.title} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded-lg" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 bg-slate-50 p-3 rounded-lg border border-slate-200">
             <div className="col-span-3 text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Traceability Sources</div>
             <div>
               <label className="block text-xs font-medium text-slate-700 mb-1">Parent Req</label>
               <select name="parentId" value={formData.parentId} onChange={handleChange} className="w-full p-2 text-sm border border-slate-300 rounded-lg">
                 <option value="">None</option>
                 {existingRequirements.filter(r => r.id !== formData.id).map(r => <option key={r.id} value={r.id}>{r.id}</option>)}
               </select>
             </div>
             <div>
               <label className="block text-xs font-medium text-slate-700 mb-1">Product Need</label>
               <select name="sourceNeedId" value={formData.sourceNeedId} onChange={handleChange} className="w-full p-2 text-sm border border-purple-300 rounded-lg">
                 <option value="">None</option>
                 {needs.map(n => <option key={n.id} value={n.id}>{n.id}</option>)}
               </select>
             </div>
             <div>
               <label className="block text-xs font-medium text-slate-700 mb-1">ConOps Scenario</label>
               <select name="sourceConOpsId" value={formData.sourceConOpsId} onChange={handleChange} className="w-full p-2 text-sm border border-teal-300 rounded-lg">
                 <option value="">None</option>
                 {conops.map(c => <option key={c.id} value={c.id}>{c.id}</option>)}
               </select>
             </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Requirement Text (Shall)</label>
            <textarea required name="text" rows={3} value={formData.text} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded-lg" />
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div>
               <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
               <select name="type" value={formData.type} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded-lg">
                 <option>Functional</option><option>Performance</option><option>Safety</option><option>Environmental</option>
               </select>
             </div>
             <div>
               <label className="block text-sm font-medium text-slate-700 mb-1">Criticality</label>
               <select name="criticality" value={formData.criticality} onChange={handleChange} className="w-full p-2 border border-slate-300 rounded-lg">
                 <option>DAL A</option><option>DAL B</option><option>DAL C</option><option>DAL D</option>
               </select>
             </div>
          </div>
          
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button type="button" onClick={onClose} className="px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ==========================================
// 4b. OVERVIEW VIEW
// ==========================================

function OverviewView() {
  const [activeTab, setActiveTab] = useState('conops');

  const tabs = [
    { id: 'conops', label: 'Concept of Operations', icon: Compass },
    { id: 'architecture', label: 'Architecture & Data', icon: Layers },
    { id: 'lifecycle', label: 'Lifecycle & Baselines', icon: GitBranch },
    { id: 'scenario', label: 'End-to-End Scenario', icon: Zap },
  ];

  return (
    <div>
      {/* Header — matches the pattern of your other views */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <Compass className="text-blue-600" size={28} />
          <h2 className="text-2xl font-bold text-slate-900">Application Overview</h2>
        </div>
        <p className="text-slate-600">
          A development assurance system of record for civil aviation — anchored to ARP4754A, DO-178C, and DO-254.
        </p>
      </div>

      {/* Stat strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <StatTile label="Lifecycle Modules" value="10" tone="blue" />
        <StatTile label="Standards Anchored" value="9+" tone="green" />
        <StatTile label="Functional Groups" value="7" tone="amber" />
        <StatTile label="Audit Trails" value="By design" tone="indigo" />
      </div>

      {/* Sub-tab nav */}
      <div className="bg-white border border-slate-200 rounded-lg mb-6 overflow-hidden">
        <div className="flex border-b border-slate-200 overflow-x-auto">
          {tabs.map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  isActive
                    ? 'border-blue-600 text-blue-700 bg-blue-50'
                    : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                }`}
              >
                <Icon size={16} />
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="p-6">
          {activeTab === 'conops' && <OverviewConOps />}
          {activeTab === 'architecture' && <OverviewArchitecture />}
          {activeTab === 'lifecycle' && <OverviewLifecycle />}
          {activeTab === 'scenario' && <OverviewScenario />}
        </div>
      </div>

      {/* Standards footer */}
      <div className="bg-slate-900 text-white rounded-lg p-5">
        <div className="text-xs uppercase tracking-widest text-slate-400 font-semibold mb-3">
          Standards Anchor
        </div>
        <div className="flex flex-wrap gap-2">
          {['ARP4754A', 'DO-178C', 'DO-254', 'DO-160', 'DO-330',
            '14 CFR Part 25', '14 CFR Part 23', 'EASA CS-25', 'EASA CS-23',
            'AC 20-174', 'MoC 1–8'].map((s) => (
            <span key={s} className="px-2.5 py-1 bg-slate-800 border border-slate-700 rounded text-xs font-medium text-slate-200">
              {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatTile({ label, value, tone }) {
  const tones = {
    blue: 'bg-blue-50 border-blue-200 text-blue-700',
    green: 'bg-green-50 border-green-200 text-green-700',
    amber: 'bg-amber-50 border-amber-200 text-amber-700',
    indigo: 'bg-indigo-50 border-indigo-200 text-indigo-700',
  };
  return (
    <div className={`border rounded-lg p-4 ${tones[tone]}`}>
      <div className="text-xs uppercase tracking-wider opacity-70 font-semibold mb-1">{label}</div>
      <div className="text-2xl font-bold text-slate-900">{value}</div>
    </div>
  );
}

/* ----------- ConOps tab ----------- */
function OverviewConOps() {
  const engineering = [
    { n: 1, title: 'Stakeholder Needs', body: 'Capture intent and operational drivers' },
    { n: 2, title: 'ConOps', body: 'Use cases, environment, ICDs' },
    { n: 3, title: 'Requirements', body: 'SH · Sys · Item with DAL/FDAL/IDAL' },
    { n: 4, title: 'Traceability', body: 'Bi-directional matrix and coverage' },
    { n: 5, title: 'Validation', body: 'FHA, scenarios, stakeholder review', tone: 'green' },
    { n: 6, title: 'Verification', body: 'PSSA, SSA, MoC mapping, test artifacts', tone: 'indigo' },
    { n: 7, title: 'Certification', body: 'PHAC, PSAC, SDP, findings, MoC 1–8', tone: 'amber' },
  ];
  const control = [
    { n: 8, title: 'Configuration Management', icon: Cog, body: 'CIs, baselines, change requests, status accounting', detail: 'The spine. CC1/CC2 classification, immutable baselines tied to PDR/CDR/TRR/SOI, CCB-driven change control.', tone: 'red' },
    { n: 9, title: 'Problem Reports', icon: Bug, body: 'Defect lifecycle from open through closure', detail: 'Severity & DAL impact tagged, linked to CI versions and baselines, auto-drafted from failed verification.', tone: 'orange' },
    { n: 10, title: 'Supplier Integration', icon: Building2, body: 'Flow-down, ICDs, deliverables, SOI tracking', detail: 'Scoped supplier views, bilateral ICD CRs, structured evidence intake (HAS/SAS/SCI), SOI #1–4 reviews.', tone: 'violet' },
  ];
  const actors = [
    { title: 'Engineers / Program', body: 'Author requirements, run V&V, manage CCB', icon: Users },
    { title: 'HW & SW Suppliers', body: 'Scoped views, deliverables, PR feed', icon: Wrench },
    { title: 'Quality / PA', body: 'Audits, review records, objective evidence', icon: ShieldCheck },
    { title: 'Cert Authorities', body: 'FAA / EASA — PHAC, PSAC, MoC, SOI', icon: FileCheck2 },
  ];
  const envs = [
    { title: 'SW Verification — DO-178C', tone: 'green', items: [
      ['Model-in-the-Loop (MIL)', 'Algorithm verification — Simulink / MATLAB'],
      ['Software-in-the-Loop (SIL)', 'Compiled code on host with simulated I/O'],
      ['Processor-in-the-Loop (PIL)', 'Target processor with real timing'],
      ['HW/SW Integration on target', 'Final binary on flight hardware'],
    ], foot: 'Coverage: statement · decision · MC/DC (Level A)' },
    { title: 'HW Verification — DO-254', tone: 'orange', items: [
      ['HDL Simulation', 'VHDL / Verilog testbench, code coverage'],
      ['FPGA / ASIC Bench Test', 'Programmed device on dev board'],
      ['Component & Environmental', 'DO-160 — temperature, vibration, EMI / HIRF'],
      ['PCBA / LRU Verification', 'Integrated board and box-level test'],
    ], foot: 'Elemental analysis · advanced V&V (DAL A/B)' },
    { title: 'System Integration & Aircraft', tone: 'violet', items: [
      ['Hardware-in-the-Loop (HIL)', 'Real LRU + simulated environment'],
      ['Systems Integration Lab', 'Multiple LRUs, real harness, stimulators'],
      ['Ground Test on Aircraft', 'Installed system, end-to-end'],
      ['Flight Test', 'Operational scenarios, envelope expansion'],
    ], foot: 'System-level intended function evidence' },
  ];

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-600 leading-relaxed">
        Engineers, suppliers, quality, and certification authorities all interact through one tool. The tool drives generation
        of verification artifacts, which are exercised across three parallel test environments. Evidence flows back into traceability,
        configuration, and the certification dossier — closing the loop.
      </p>

      <SubBlock title="Actors">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {actors.map((a) => {
            const I = a.icon;
            return (
              <div key={a.title} className="bg-slate-900 text-white rounded-lg p-4">
                <I size={16} className="text-blue-300 mb-2" />
                <div className="text-sm font-semibold mb-1">{a.title}</div>
                <div className="text-xs text-slate-300">{a.body}</div>
              </div>
            );
          })}
        </div>
      </SubBlock>

      <SubBlock title="Engineering Lifecycle (Steps 1–7)">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2">
          {engineering.map((m) => <ModuleTile key={m.n} m={m} />)}
        </div>
      </SubBlock>

      <SubBlock title="Control & Integration Layer (closes ARP4754A gaps)">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {control.map((m) => <ControlTile key={m.n} m={m} />)}
        </div>
      </SubBlock>

      <div className="bg-amber-50 border border-amber-300 rounded-lg p-4 text-center">
        <div className="text-sm font-semibold text-amber-900 mb-1">Generated Verification Artifacts</div>
        <div className="text-xs text-amber-900/80">
          Test cases · procedures · pass/fail criteria · coverage targets · compliance matrix · CSA reports · open-PR register · supplier packages
        </div>
      </div>

      <SubBlock title="Test Environments — driven from generated artifacts">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {envs.map((env) => <TestEnvTile key={env.title} env={env} />)}
        </div>
      </SubBlock>

      <div className="bg-cyan-50 border-l-4 border-cyan-600 rounded-r-lg p-4">
        <div className="flex items-start gap-2">
          <CheckCircle size={18} className="text-cyan-700 mt-0.5 flex-shrink-0" />
          <div>
            <div className="text-sm font-semibold text-cyan-900 mb-1">Evidence Return Loop</div>
            <p className="text-xs text-cyan-900/80 leading-relaxed">
              Test results, defect/PR records, structural & requirements coverage, MoC compliance data, review records,
              and supplier evidence flow back into Traceability, CM (new baseline), PRs, and the Certification dossier.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const TONE = {
  blue:   'bg-blue-50 border-blue-300 text-blue-900',
  green:  'bg-green-50 border-green-300 text-green-900',
  indigo: 'bg-indigo-50 border-indigo-300 text-indigo-900',
  amber:  'bg-amber-50 border-amber-300 text-amber-900',
  red:    'bg-red-50 border-red-400 text-red-900',
  orange: 'bg-orange-50 border-orange-400 text-orange-900',
  violet: 'bg-violet-50 border-violet-400 text-violet-900',
  purple: 'bg-purple-50 border-purple-400 text-purple-900',
};

function ModuleTile({ m }) {
  const tone = TONE[m.tone || 'blue'];
  return (
    <div className={`border rounded-md p-3 ${tone}`}>
      <div className="text-[10px] uppercase tracking-wider opacity-60 font-semibold mb-0.5">Step {m.n}</div>
      <div className="text-sm font-semibold mb-1 leading-tight">{m.title}</div>
      <div className="text-[11px] opacity-80 leading-snug">{m.body}</div>
    </div>
  );
}

function ControlTile({ m }) {
  const Icon = m.icon;
  const tone = TONE[m.tone];
  return (
    <div className={`border-2 rounded-lg p-4 ${tone}`}>
      <div className="flex items-center gap-2 mb-1">
        <Icon size={16} />
        <span className="text-[10px] uppercase tracking-wider opacity-70 font-semibold">Module {m.n}</span>
      </div>
      <div className="text-sm font-semibold mb-1">{m.title}</div>
      <div className="text-xs opacity-80 mb-2 leading-snug">{m.body}</div>
      <div className="text-[11px] opacity-75 leading-relaxed border-t border-current/20 pt-2">{m.detail}</div>
    </div>
  );
}

function TestEnvTile({ env }) {
  const headerColor = {
    green:  'bg-green-600',
    orange: 'bg-orange-500',
    violet: 'bg-violet-600',
  }[env.tone];
  const footColor = {
    green:  'text-green-700',
    orange: 'text-orange-700',
    violet: 'text-violet-700',
  }[env.tone];
  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className={`${headerColor} text-white px-3 py-2 text-sm font-semibold`}>{env.title}</div>
      <div className="p-4 space-y-2">
        {env.items.map(([t, d]) => (
          <div key={t}>
            <div className="text-xs font-semibold text-slate-800 flex items-center gap-1">
              <ChevronRight size={12} className="text-slate-400" />{t}
            </div>
            <div className="text-[11px] text-slate-500 ml-4">{d}</div>
          </div>
        ))}
        <div className={`text-[11px] italic mt-2 pt-2 border-t border-slate-100 ${footColor}`}>{env.foot}</div>
      </div>
    </div>
  );
}

/* ----------- Architecture tab ----------- */
function OverviewArchitecture() {
  const groups = [
    { title: 'Engineering Artifacts', icon: Network, tone: 'blue', relation: 'all are CIs',
      items: ['Stakeholder Need · need_id, source, statement', 'Requirement · req_id, level, text, DAL', 'Trace Link · source, target, type', 'ICD · parties, signals, joint-owned'] },
    { title: 'Validation Artifacts', icon: CheckCircle, tone: 'green', relation: 'references CIs',
      items: ['Validation Activity · method, need_id, evidence', 'Methods: review, scenario, FHA, simulation', '"Are we building the right requirements?"'] },
    { title: 'Verification Artifacts', icon: TestTube2, tone: 'indigo', relation: 'binds to CI Versions',
      items: ['Test Case · req_ids, method, MoC, criteria', 'Test Procedure · steps, setup, env_id', 'Test Run · ci_versions, env, status', 'Coverage Record · req / stmt / dec / MC-DC', 'Evidence Item · type, source, hash'] },
    { title: 'Certification Artifacts', icon: Award, tone: 'amber', relation: 'bound to a Baseline',
      items: ['MoC Item · kind (1–8), reqs, evidence', 'Cert Document · type (PHAC/PSAC/SDP)', 'Cert package = baseline + dossier'] },
    { title: 'Process Assurance', icon: ClipboardCheck, tone: 'violet', relation: 'audits all groups',
      items: ['PA Record · objective_id (ARP4754A)', 'Reviewer, date, finding, evidence', 'Output for SOI & FCA / PCA audits'] },
    { title: 'Problem Reports', icon: Bug, tone: 'orange', relation: 'links versions & baselines',
      items: ['Problem Report · severity, DAL impact', 'introduced_baseline / fixed_baseline', 'PR Linkage · target (req/TC/Run/CI)'] },
    { title: 'Supplier Integration', icon: Building2, tone: 'purple', relation: 'owns scoped CIs',
      items: ['Supplier · scope, DAL, MoA, oversight', 'Supplier Deliverable · type, baseline', 'SOI / Audit Review · kind, findings'] },
  ];

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-600 leading-relaxed">
        Every artifact is a Configuration Item. Every change is a Change Request producing a new CI Version.
        Every milestone is a Baseline. Seven functional groups all reference the spine — that is what makes the
        system audit-ready by construction.
      </p>

      <SubBlock title="The Configuration Management Spine">
        <div className="bg-red-50 border-2 border-red-500 rounded-lg overflow-hidden">
          <div className="bg-red-600 text-white px-4 py-2 text-sm font-semibold">CM — universal anchor</div>
          <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-3">
            <SpineNode title="Configuration Item" body="universal wrapper · type · classification" />
            <SpineNode title="CI Version" body="immutable snapshot · auto-incremented" />
            <SpineNode title="Change Request" body="CCB-controlled · impact analysis" />
            <SpineNode title="Baseline" body="frozen set · tied to milestone" />
          </div>
        </div>
      </SubBlock>

      <SubBlock title="Seven Functional Groups">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {groups.map((g) => <DataGroupTile key={g.title} g={g} />)}
        </div>
      </SubBlock>

      <div className="bg-slate-900 text-white rounded-lg p-4">
        <div className="text-xs uppercase tracking-widest text-slate-400 font-semibold mb-1">Design Principle</div>
        <p className="text-sm text-slate-200 leading-relaxed">
          PRs, Suppliers, and Cert documents never reference raw artifacts — they reference CI Versions and Baselines.
          This indirection turns a requirements editor into a development assurance system of record.
        </p>
      </div>
    </div>
  );
}

function SpineNode({ title, body }) {
  return (
    <div className="bg-white border border-red-300 rounded p-3">
      <div className="text-sm font-semibold text-red-900 mb-1">{title}</div>
      <div className="text-xs text-slate-600 leading-snug">{body}</div>
    </div>
  );
}

function DataGroupTile({ g }) {
  const Icon = g.icon;
  const tone = TONE[g.tone];
  return (
    <div className="border-2 rounded-lg overflow-hidden bg-white">
      <div className={`${tone} px-3 py-2 flex items-center gap-2 border-b`}>
        <Icon size={14} />
        <span className="text-sm font-semibold">{g.title}</span>
      </div>
      <div className="p-3">
        <div className="flex items-center gap-1 mb-2 text-[11px]">
          <ArrowRight size={10} className="text-slate-400" />
          <span className="italic text-slate-500">to spine: {g.relation}</span>
        </div>
        <ul className="space-y-1">
          {g.items.map((it, i) => (
            <li key={i} className="text-[11px] text-slate-600 leading-snug">
              <span className="text-slate-400 mr-1">▸</span>{it}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ----------- Lifecycle tab ----------- */
function OverviewLifecycle() {
  const milestones = [
    { label: 'SRR', sub: 'Sys Reqs', tone: 'blue' },
    { label: 'PDR', sub: 'Prelim Design', tone: 'blue' },
    { label: 'CDR', sub: 'Critical Design', tone: 'blue' },
    { label: 'TRR', sub: 'Test Readiness', tone: 'blue' },
    { label: 'SOI #2/3', sub: 'Cert Authority', tone: 'purple' },
    { label: 'SOI #4 / FCA', sub: 'Final Audit', tone: 'purple' },
    { label: 'TC / STC', sub: 'Type Cert', tone: 'green' },
  ];
  const baselines = ['RB-01', 'DB-01', 'CB-01', 'TB-01', 'FB-01', 'FB-02', 'R-01'];
  const lanes = [
    { name: 'Requirements', states: ['Draft','In Review','Approved','Baselined v1',{label:'CR-12 change',flag:true},'Baselined v2','Verified','Validated','Cert Submitted','Released'] },
    { name: 'Design / CIs', states: [null,'Concept','Detailed','CI v1 Frozen',{label:'CR-12 Impact',flag:true},'CI v2 Frozen','CI v2 (PR fix)','CI v3 Frozen','Cert Approved','Released'] },
    { name: 'Test & Evidence', states: [null,null,null,'TC Drafted','TC Reviewed','Run #1 PASS',{label:'Run #2 FAIL',flag:true},'Run #3 PASS','Coverage Met','Sealed'] },
    { name: 'Problem Reports', states: [null,null,null,null,null,null,{label:'Open',flag:true},'Triaged','Disposition','Fixed','Closed'] },
    { name: 'Supplier', states: ['Onboarded','Reqs Flowed','ICD Agreed','Item v1','SOI #2','Item v2','SOI #3','Item v3','SOI #4','Accepted'] },
    { name: 'Cert Artifacts', states: ['CertBasis','PHAC/PSAC','SDP','MoC Plan','Compliance','Findings','SOI #2/3','Submission','SOI #4 / FCA','TC / STC'] },
  ];

  const dot = (t) => ({ blue: 'bg-blue-700', purple: 'bg-purple-600', green: 'bg-green-600' }[t]);
  const txt = (t) => ({ blue: 'text-blue-800', purple: 'text-purple-800', green: 'text-green-700' }[t]);

  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-600 leading-relaxed">
        Six swimlanes show how each artifact class moves over time. Highlighted transitions are CR or PR-driven events
        that re-baseline downstream items.
      </p>

      <SubBlock title="Program Timeline & Baselines">
        <div className="bg-white border border-slate-200 rounded-lg p-4 overflow-x-auto">
          <div className="min-w-[860px]">
            <div className="grid grid-cols-7 gap-2 mb-3">
              {milestones.map((m) => (
                <div key={m.label} className="text-center">
                  <div className={`w-3 h-3 rounded-full ${dot(m.tone)} mx-auto mb-1.5`} />
                  <div className={`text-xs font-semibold ${txt(m.tone)}`}>{m.label}</div>
                  <div className="text-[10px] text-slate-500">{m.sub}</div>
                </div>
              ))}
            </div>
            <div className="h-1 bg-gradient-to-r from-blue-200 via-purple-200 to-green-200 rounded-full" />
            <div className="grid grid-cols-7 gap-2 mt-3">
              {baselines.map((b, i) => (
                <div key={b} className="text-center">
                  <div className={`text-[10px] font-semibold px-2 py-1 rounded border ${
                    i === 6 ? 'bg-green-50 border-green-400 text-green-800'
                            : 'bg-red-50 border-red-300 text-red-800'
                  }`}>{b}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </SubBlock>

      <SubBlock title="Artifact Swimlanes">
        <div className="bg-white border border-slate-200 rounded-lg p-4 overflow-x-auto">
          <div className="min-w-[1000px] space-y-3">
            {lanes.map((lane) => (
              <div key={lane.name} className="grid grid-cols-[140px_1fr] gap-3 items-center">
                <div className="text-xs font-semibold text-slate-700 pr-2 border-r border-slate-200">{lane.name}</div>
                <div className="grid grid-cols-10 gap-1">
                  {lane.states.map((s, i) => {
                    if (!s) return <div key={i} />;
                    const flag = typeof s === 'object' && s.flag;
                    const label = typeof s === 'string' ? s : s.label;
                    return (
                      <div key={i} className={`text-[10px] text-center px-1 py-1 rounded border leading-tight ${
                        flag ? 'bg-red-100 border-red-400 text-red-900 font-semibold'
                             : 'bg-slate-100 border-slate-300 text-slate-700'
                      }`}>{label}</div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </SubBlock>

      <div className="bg-amber-50 border-l-4 border-amber-500 rounded-r p-3 flex items-start gap-2">
        <AlertCircle size={16} className="text-amber-700 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-amber-900 leading-relaxed">
          <span className="font-semibold">Reading note:</span> highlighted pills mark CR or PR triggered events.
          Each one cascades through the lanes beneath it, re-baselining what's affected.
        </p>
      </div>
    </div>
  );
}

/* ----------- Scenario tab ----------- */
function OverviewScenario() {
  const steps = [
    { n: 1, module: 'Supplier', tone: 'violet', title: 'Delivery received',
      body: 'Acme uploads v2.3 firmware: binary, SAS update, test report, coverage data, compliance matrix delta. Tool ingests against Supplier Deliverable record, references existing ICD-DU-001.',
      outputs: 'Deliverable record · evidence linked · scoped view updated · SOI #3 prep flagged' },
    { n: 2, module: 'Configuration Mgmt', tone: 'red', title: 'Change Request raised',
      body: 'Tool detects ICD parameter change (60 Hz → 75 Hz), auto-drafts CR-2026-014. Impact analysis: 3 reqs affected, 7 test cases, 2 dependent CIs flagged, DAL-B exposure.',
      outputs: 'CR record · impact report · routed to CCB · freeze on TB-01' },
    { n: 3, module: 'Requirements & Trace', tone: 'blue', title: 'Affected items updated',
      body: 'SYS-DU-042 updated for new timing budget. Trace matrix recomputes — 7 verification gaps now red. CR-014 ties new req versions to CI v2.3.',
      outputs: 'req v2 published · 7 test cases stale · coverage drops 6%' },
    { n: 4, module: 'Validation', tone: 'green', title: 'Stakeholder review',
      body: 'Updated reqs sent to flight-deck human-factors stakeholder for re-validation. Scenario walkthrough re-run on updated ConOps. FHA reviewed — no change in failure-condition severity.',
      outputs: 'Validation Activity records · stakeholder sign-off · FHA delta-review' },
    { n: 5, module: 'Verification', tone: 'indigo', title: 'Tests re-run on real hardware',
      body: '7 stale test cases re-executed on HIL bench: 6 PASS, 1 FAIL on TC-DU-118 (frame-tear edge case). MC/DC re-sampled on changed code paths.',
      outputs: '7 Test Run records · 1 failure · coverage at 94% (target 100%)',
      flag: 'Auto-trigger: failed test pre-populates new Problem Report' },
    { n: 6, module: 'Problem Reports', tone: 'orange', title: 'Defect lifecycle',
      body: 'PR-2026-008 raised, severity 3, DAL-B impact, linked to TC-DU-118, SYS-DU-042 v2, CI-DU-FW v2.3, Acme. Triage → root cause → fix in firmware v2.3.1 → CR-2026-018 → re-test → PR closed.',
      outputs: 'PR record (introduced TB-01, fixed FB-01) · supplier action · retest evidence' },
    { n: 7, module: 'Certification', tone: 'amber', title: 'Dossier updated',
      body: 'New baseline FB-01 frozen. CSA report shows all CI versions, CRs, PRs since prior baseline. Compliance matrix updated, MoC mappings re-verified, SOI #3 package auto-assembled.',
      outputs: 'updated PHAC/PSAC sections · MoC dashboard green · cert package ready',
      success: 'Same artifact set serves PA audit: every objective has a record, every record has an owner.' },
  ];

  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-600 leading-relaxed">
        <span className="font-semibold text-slate-800">Scenario:</span> "Acme Avionics" delivers v2.3 of a Display
        Unit LRU. The new firmware changes a refresh-rate timing parameter, which propagates through requirements,
        tests, and ultimately the certification dossier. Watch how each module participates.
      </p>

      <div className="space-y-3">
        {steps.map((s, i) => <ScenarioStep key={s.n} s={s} isLast={i === steps.length - 1} />)}
      </div>

      <div className="bg-slate-900 text-white rounded-lg p-4">
        <div className="text-xs uppercase tracking-widest text-slate-400 font-semibold mb-1">Why this matters</div>
        <p className="text-sm text-slate-200 leading-relaxed">
          A single supplier delivery touched 7 modules, generated 4 CR/PR records, updated 3 reqs, retired and re-ran
          7 tests, and produced a signed-off cert package — all from one ingestion event.
        </p>
      </div>
    </div>
  );
}

function ScenarioStep({ s, isLast }) {
  const tone = TONE[s.tone];
  const dotColor = {
    violet: 'bg-violet-600', red: 'bg-red-600', blue: 'bg-blue-600',
    green: 'bg-green-600', indigo: 'bg-indigo-600', orange: 'bg-orange-500', amber: 'bg-amber-500',
  }[s.tone];
  return (
    <div className="flex items-stretch gap-3">
      <div className="flex flex-col items-center">
        <div className={`w-9 h-9 rounded-full ${dotColor} text-white flex items-center justify-center font-semibold text-sm flex-shrink-0`}>
          {s.n}
        </div>
        {!isLast && <div className="w-px flex-1 bg-slate-200 mt-2" />}
      </div>
      <div className={`flex-1 border-l-4 rounded-r-lg p-4 mb-1 ${tone}`}>
        <div className="text-[10px] uppercase tracking-wider opacity-70 font-semibold mb-0.5">{s.module}</div>
        <h4 className="text-base font-semibold mb-1">{s.title}</h4>
        <p className="text-xs leading-relaxed mb-2 opacity-90">{s.body}</p>
        <div className="text-[11px] italic opacity-75 pt-2 border-t border-current/20">
          <span className="font-semibold not-italic">Outputs:</span> {s.outputs}
        </div>
        {s.flag && (
          <div className="text-[11px] font-semibold mt-1.5 text-red-700 flex items-center gap-1">
            <ArrowRight size={10} />{s.flag}
          </div>
        )}
        {s.success && (
          <div className="text-[11px] font-semibold mt-1.5 text-green-700 flex items-center gap-1">
            <CheckCircle size={10} />{s.success}
          </div>
        )}
      </div>
    </div>
  );
}

/* ----------- shared sub-block heading ----------- */
function SubBlock({ title, children }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-800 mb-2 uppercase tracking-wide">{title}</h3>
      {children}
    </div>
  );
}

// ==========================================
// 5. MAIN APP COMPONENT
// ==========================================

function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);
  const [goals] = useState(INITIAL_GOALS);
  const [needs, setNeeds] = useState(INITIAL_NEEDS);
  const [conops, setConops] = useState(INITIAL_CONOPS);
  const [requirements, setRequirements] = useState(INITIAL_REQS);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingReq, setEditingReq] = useState(null);

  const stats = useMemo(() => ({
    total: requirements.length,
    validated: requirements.filter(r => r.validationStatus === 'Validated').length,
    verified: requirements.filter(r => r.verificationStatus === 'Verified').length,
    safetyCritical: requirements.filter(r => r.type === 'Safety' || r.criticality === 'DAL A').length
  }), [requirements]);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setMenuOpen(false);
    if (menuOpen) {
      document.addEventListener('click', handleClickOutside);
    }
    return () => document.removeEventListener('click', handleClickOutside);
  }, [menuOpen]);

  const handleAddRequirement = () => {
    setEditingReq(null);
    setModalOpen(true);
  };

  const handleEditRequirement = (req) => {
    setEditingReq(req);
    setModalOpen(true);
  };

  const handleSaveRequirement = (formData) => {
    if (editingReq) {
      setRequirements(prev => prev.map(r => r.id === formData.id ? { ...formData, lastUpdated: new Date().toISOString().split('T')[0] } : r));
    } else {
      setRequirements(prev => [...prev, { ...formData, lastUpdated: new Date().toISOString().split('T')[0], validationArtifact: null, verificationArtifact: null }]);
    }
    setModalOpen(false);
    setEditingReq(null);
  };

  const handleDeleteRequirement = (id) => {
    if (window.confirm('Delete this requirement?')) {
      setRequirements(prev => prev.filter(r => r.id !== id));
    }
  };

  const handleStatusChange = (id, field, value) => {
    setRequirements(prev => prev.map(r => r.id === id ? { ...r, [field]: value, lastUpdated: new Date().toISOString().split('T')[0] } : r));
  };

  const handleLinkArtifact = (id, type) => {
    const artifactName = prompt(`Enter ${type} artifact name/link:`);
    if (artifactName) {
      const field = type === 'validation' ? 'validationArtifact' : 'verificationArtifact';
      setRequirements(prev => prev.map(r => r.id === id ? { ...r, [field]: artifactName } : r));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 shadow-lg sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <Rocket className="text-white h-8 w-8" />
              <div>
                <h1 className="text-white text-xl font-bold tracking-tight">AeroReqs</h1>
                <p className="text-slate-400 text-xs">Requirements Management Suite</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {/* Dashboard Button */}
              <NavButton 
                active={activeView === 'dashboard'} 
                onClick={() => {
                  setActiveView('dashboard');
                  setMenuOpen(false);
                }} 
                icon={<LayoutDashboard size={18} />} 
                label="Dashboard" 
              />
              
              {/* Dropdown Menu */}
              <div className="relative">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setMenuOpen(!menuOpen);
                  }}
                  className="flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors bg-slate-800 text-white hover:bg-slate-700"
                >
                  <Menu size={18} />
                  <span>Menu</span>
                  <ChevronDown size={16} className={`transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
                </button>
                
                {/* Dropdown Content */}
                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-slate-200 py-2 z-50">
                    <button
                      onClick={() => { setActiveView('overview'); setMenuOpen(false); }}
                      className={`w-full text-left px-4 py-2 text-sm flex items-center gap-3 hover:bg-slate-50 transition-colors ${activeView === 'overview' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-700'}`}
                    >
                      <Compass size={16} className="text-blue-500" />
                      <span>Overview</span>
                    </button>
                    <div className="border-t border-slate-200 my-1"></div>

                    <button
                      onClick={() => { setActiveView('compliance'); setMenuOpen(false); }}
                      className={`w-full text-left px-4 py-2 text-sm flex items-center gap-3 hover:bg-slate-50 transition-colors ${activeView === 'compliance' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-700'}`}
                    >
                      <Scale size={16} className="text-slate-500" />
                      <span>Compliance Library</span>
                    </button>
                    
                    <div className="border-t border-slate-100 my-2"></div>
                    
                    <button
                      onClick={() => { setActiveView('needs'); setMenuOpen(false); }}
                      className={`w-full text-left px-4 py-2 text-sm flex items-center gap-3 hover:bg-slate-50 transition-colors ${activeView === 'needs' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-700'}`}
                    >
                      <Target size={16} className="text-purple-500" />
                      <span>1. Product Needs</span>
                    </button>
                    
                    <button
                      onClick={() => { setActiveView('conops'); setMenuOpen(false); }}
                      className={`w-full text-left px-4 py-2 text-sm flex items-center gap-3 hover:bg-slate-50 transition-colors ${activeView === 'conops' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-700'}`}
                    >
                      <Compass size={16} className="text-teal-500" />
                      <span>2. Concept of Operations</span>
                    </button>
                    
                    <button
                      onClick={() => { setActiveView('requirements'); setMenuOpen(false); }}
                      className={`w-full text-left px-4 py-2 text-sm flex items-center gap-3 hover:bg-slate-50 transition-colors ${activeView === 'requirements' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-700'}`}
                    >
                      <FileText size={16} className="text-blue-500" />
                      <span>3. Requirements</span>
                    </button>
                    
                    <button
                      onClick={() => { setActiveView('traceability'); setMenuOpen(false); }}
                      className={`w-full text-left px-4 py-2 text-sm flex items-center gap-3 hover:bg-slate-50 transition-colors ${activeView === 'traceability' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-700'}`}
                    >
                      <LinkIcon size={16} className="text-slate-500" />
                      <span>4. Traceability Matrix</span>
                    </button>
                    
                    <div className="border-t border-slate-100 my-2"></div>
                    
                    <button
                      onClick={() => { setActiveView('validation'); setMenuOpen(false); }}
                      className={`w-full text-left px-4 py-2 text-sm flex items-center gap-3 hover:bg-slate-50 transition-colors ${activeView === 'validation' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-700'}`}
                    >
                      <ShieldCheck size={16} className="text-green-500" />
                      <span>5. Validation</span>
                    </button>
                    
                    <button
                      onClick={() => { setActiveView('verification'); setMenuOpen(false); }}
                      className={`w-full text-left px-4 py-2 text-sm flex items-center gap-3 hover:bg-slate-50 transition-colors ${activeView === 'verification' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-700'}`}
                    >
                      <CheckCircle size={16} className="text-indigo-500" />
                      <span>6. Verification</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {activeView === 'overview' && <OverviewView />}
        {activeView === 'dashboard' && <DashboardView stats={stats} requirements={requirements} needs={needs} conops={conops} goals={goals} />}
        {activeView === 'compliance' && <ComplianceView library={REGULATORY_LIBRARY} needs={needs} onAddNeed={(n) => setNeeds(prev => [...prev, n])} />}
        {activeView === 'needs' && <NeedsView needs={needs} goals={goals} onAdd={(n) => setNeeds(prev => [...prev, n])} onEdit={(n) => setNeeds(prev => prev.map(item => item.id === n.id ? n : item))} onDelete={(id) => setNeeds(prev => prev.filter(n => n.id !== id))} />}
        {activeView === 'conops' && <ConOpsView conops={conops} needs={needs} onAdd={(c) => setConops(prev => [...prev, c])} onEdit={(c) => setConops(prev => prev.map(item => item.id === c.id ? c : item))} onDelete={(id) => setConops(prev => prev.filter(c => c.id !== id))} />}
        {activeView === 'requirements' && <RequirementsView requirements={requirements} needs={needs} conops={conops} onEdit={handleEditRequirement} onDelete={handleDeleteRequirement} onAdd={handleAddRequirement} onStatusChange={handleStatusChange} onLinkArtifact={handleLinkArtifact} />}
        {activeView === 'traceability' && <TraceabilityView requirements={requirements} needs={needs} conops={conops} goals={goals} />}
        {activeView === 'validation' && <ValidationView requirements={requirements} onStatusChange={handleStatusChange} onLinkArtifact={handleLinkArtifact} />}
        {activeView === 'verification' && <VerificationView requirements={requirements} onStatusChange={handleStatusChange} onLinkArtifact={handleLinkArtifact} />}
      </main>

      <RequirementModal 
        isOpen={modalOpen} 
        onClose={() => { setModalOpen(false); setEditingReq(null); }} 
        onSave={handleSaveRequirement} 
        initialData={editingReq}
        existingRequirements={requirements}
        needs={needs}
        conops={conops}
      />
    </div>
  );
}

export default App;
