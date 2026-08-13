import React, { useState, useEffect } from 'react';
import { QuizAttempt, VocabularyItem, ProgramInfo, VocabularyCategory } from '../types';
import {
  getAdminPassword,
  getAdminStats,
  getStoredAttempts,
  getStoredVocabulary,
  saveVocabulary,
  getStoredPrograms,
  savePrograms,
  exportAttemptsToCSV
} from '../utils/storage';
import { soundFx } from '../utils/soundEffects';
import {
  Shield,
  Users,
  GraduationCap,
  Building,
  Award,
  BarChart3,
  Download,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Lock,
  X,
  BookOpen,
  Check,
  RefreshCw,
  Search,
  Zap,
  Target
} from 'lucide-react';

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  onDataChanged: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  isOpen,
  onClose,
  onDataChanged,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<'stats' | 'rankings' | 'attempts' | 'vocabulary' | 'programs'>('stats');
  const [privacyMode, setPrivacyMode] = useState(false); // Truncates names if true for public display

  // Data state
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [vocabulary, setVocabulary] = useState<VocabularyItem[]>([]);
  const [programs, setPrograms] = useState<ProgramInfo[]>([]);

  // Search & filter
  const [attemptSearch, setAttemptSearch] = useState('');
  const [vocabSearch, setVocabSearch] = useState('');
  const [vocabProgramFilter, setVocabProgramFilter] = useState<string>('ALL');

  // Form states for adding vocabulary
  const [newSpanish, setNewSpanish] = useState('');
  const [newEnglish, setNewEnglish] = useState('');
  const [newCategory, setNewCategory] = useState<VocabularyCategory>('Technical');
  const [newProgramSelect, setNewProgramSelect] = useState<string>('Gestión Contable');

  // Form states for adding programs
  const [newProgramName, setNewProgramName] = useState('');

  useEffect(() => {
    if (isOpen && isAuthenticated) {
      loadData();
    }
  }, [isOpen, isAuthenticated]);

  const loadData = () => {
    setAttempts(getStoredAttempts());
    setVocabulary(getStoredVocabulary());
    setPrograms(getStoredPrograms());
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const correctPass = getAdminPassword();
    if (passwordInput === correctPass) {
      soundFx.playCorrect();
      setIsAuthenticated(true);
      setAuthError('');
      loadData();
    } else {
      soundFx.playIncorrect();
      setAuthError('Incorrect password. Please try again.');
    }
  };

  const handleExportCSV = () => {
    soundFx.playClick();
    exportAttemptsToCSV(attempts);
  };

  const handleAddVocabulary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSpanish.trim() || !newEnglish.trim()) return;

    soundFx.playClick();
    const newItem: VocabularyItem = {
      id: `vocab-user-${Date.now()}`,
      program: newProgramSelect,
      category: newCategory,
      spanishWord: newSpanish.trim(),
      englishWord: newEnglish.trim(),
    };

    const updated = [newItem, ...vocabulary];
    setVocabulary(updated);
    saveVocabulary(updated);

    setNewSpanish('');
    setNewEnglish('');
    onDataChanged();
  };

  const handleDeleteVocabulary = (id: string) => {
    soundFx.playClick();
    const updated = vocabulary.filter(v => v.id !== id);
    setVocabulary(updated);
    saveVocabulary(updated);
    onDataChanged();
  };

  const handleAddProgram = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProgramName.trim()) return;

    soundFx.playClick();
    const newProg: ProgramInfo = {
      id: `prog-user-${Date.now()}`,
      name: newProgramName.trim(),
      isCustom: true,
    };

    const updated = [...programs, newProg];
    setPrograms(updated);
    savePrograms(updated);

    setNewProgramName('');
    onDataChanged();
  };

  if (!isOpen) return null;

  const stats = getAdminStats();

  // Mask participant name for privacy
  const formatName = (name: string) => {
    if (!privacyMode) return name;
    const parts = name.trim().split(' ');
    if (parts.length === 1) return `${parts[0].slice(0, 2)}***`;
    return `${parts[0]} ${parts[parts.length - 1].slice(0, 1)}.`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 overflow-y-auto">
      <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 max-w-5xl w-full shadow-2xl relative my-8 max-h-[90vh] flex flex-col text-gray-900">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-gray-900 p-1.5 rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
        >
          <X className="w-6 h-6" />
        </button>

        {!isAuthenticated ? (
          /* Password Authentication Modal Content */
          <div className="max-w-md mx-auto my-auto py-8 text-center w-full">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#39A900] mx-auto mb-4 shadow-sm">
              <Lock className="w-8 h-8" />
            </div>

            <h2 className="text-2xl font-black text-gray-900 mb-1">ADMINISTRATIVE DASHBOARD</h2>
            <p className="text-xs text-gray-500 font-medium mb-6">
              Protected area for statistics, rankings, and vocabulary management.
            </p>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter password..."
                  className="w-full bg-gray-50 border border-gray-200 focus:border-[#39A900] text-gray-900 font-bold text-sm rounded-xl px-4 py-3 focus:outline-none text-center tracking-widest"
                />
                {authError && <p className="text-xs text-red-500 font-bold mt-2">{authError}</p>}
                <p className="text-[10px] text-gray-400 mt-1.5">Default password: <code className="text-[#39A900] font-mono font-bold">sena2026</code></p>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#39A900] hover:bg-[#2d8500] text-white font-black text-sm rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-500/20"
              >
                ENTER DASHBOARD
              </button>
            </form>
          </div>
        ) : (
          /* Authenticated Dashboard View */
          <div className="flex flex-col h-full overflow-hidden">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100 shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-[#39A900]" />
                  <h2 className="text-2xl font-black text-gray-900">ADMIN DASHBOARD</h2>
                </div>
                <p className="text-xs text-gray-500 font-medium">SENA Bilingualism Week • Analytics & Management</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPrivacyMode(!privacyMode)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer ${
                    privacyMode
                      ? 'bg-amber-50 border-amber-300 text-amber-800'
                      : 'bg-gray-50 border-gray-200 text-gray-600'
                  }`}
                  title="Hide full names for public screen projection"
                >
                  {privacyMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  <span>{privacyMode ? 'Privacy Mode ON' : 'Privacy Mode'}</span>
                </button>

                <button
                  onClick={handleExportCSV}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black bg-[#39A900] hover:bg-[#2d8500] text-white shadow-md transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-2 py-3 border-b border-gray-100 overflow-x-auto shrink-0">
              {[
                { id: 'stats', label: 'Statistics', icon: BarChart3 },
                { id: 'rankings', label: 'Rankings', icon: Award },
                { id: 'attempts', label: 'Participants', icon: Users },
                { id: 'vocabulary', label: 'Vocabulary Bank', icon: BookOpen },
                { id: 'programs', label: 'Programs', icon: Building },
              ].map((tab) => {
                const IconComp = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      soundFx.playClick();
                      setActiveTab(tab.id as typeof activeTab);
                    }}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#39A900] text-white shadow-md shadow-emerald-500/20'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <IconComp className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab Contents */}
            <div className="flex-1 overflow-y-auto py-4 pr-1">
              {/* TAB 1: STATS OVERVIEW */}
              {activeTab === 'stats' && (
                <div className="space-y-6">
                  {/* Primary Key Metrics Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200/80">
                      <div className="flex items-center justify-between text-gray-500 mb-2">
                        <span className="text-xs font-black uppercase">Total Participants</span>
                        <Users className="w-4 h-4 text-[#39A900]" />
                      </div>
                      <span className="text-3xl font-black text-gray-900">{stats.totalParticipants}</span>
                      <div className="text-[11px] text-gray-500 font-medium mt-1">
                        {stats.totalApprentices} Apprentices • {stats.totalInstructors} Instructors
                      </div>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200/80">
                      <div className="flex items-center justify-between text-gray-500 mb-2">
                        <span className="text-xs font-black uppercase">Average Score</span>
                        <Zap className="w-4 h-4 text-[#FF6B00] fill-[#FF6B00]" />
                      </div>
                      <span className="text-3xl font-black text-[#FF6B00]">{stats.averageScore} <span className="text-sm font-semibold text-gray-400">pts</span></span>
                      <div className="text-[11px] text-gray-500 font-medium mt-1">
                        Avg correct answers: {Math.round(stats.averageScore / 10)}
                      </div>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200/80">
                      <div className="flex items-center justify-between text-gray-500 mb-2">
                        <span className="text-xs font-black uppercase">Average Accuracy</span>
                        <Target className="w-4 h-4 text-blue-600" />
                      </div>
                      <span className="text-3xl font-black text-blue-600">{stats.averageAccuracy}%</span>
                      <div className="text-[11px] text-gray-500 font-medium mt-1">
                        Global challenge accuracy
                      </div>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200/80">
                      <div className="flex items-center justify-between text-gray-500 mb-2">
                        <span className="text-xs font-black uppercase">Active Programs</span>
                        <Building className="w-4 h-4 text-purple-600" />
                      </div>
                      <span className="text-3xl font-black text-purple-700">{stats.totalProgramsCount}</span>
                      <div className="text-[11px] text-gray-500 font-medium mt-1 truncate">
                        Top: {stats.topProgramByParticipation}
                      </div>
                    </div>
                  </div>

                  {/* Level Distribution Section */}
                  <div className="p-6 bg-gray-50 rounded-2xl border border-gray-200/80">
                    <h3 className="text-sm font-black text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                      <Award className="w-4 h-4 text-amber-500" />
                      Distribution by Level Achieved
                    </h3>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl text-center">
                        <span className="text-xs font-extrabold text-purple-800 block">ENGLISH EXPLORER</span>
                        <span className="text-2xl font-black text-gray-900">{stats.explorersCount}</span>
                        <span className="text-[10px] text-gray-500 font-medium block">0% - 59%</span>
                      </div>

                      <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-center">
                        <span className="text-xs font-extrabold text-blue-800 block">ENGLISH CHALLENGER</span>
                        <span className="text-2xl font-black text-gray-900">{stats.challengersCount}</span>
                        <span className="text-[10px] text-gray-500 font-medium block">60% - 79%</span>
                      </div>

                      <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
                        <span className="text-xs font-extrabold text-[#39A900] block">ENGLISH PRO</span>
                        <span className="text-2xl font-black text-gray-900">{stats.prosCount}</span>
                        <span className="text-[10px] text-gray-500 font-medium block">80% - 94%</span>
                      </div>

                      <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-center">
                        <span className="text-xs font-extrabold text-amber-800 block">ENGLISH MASTER</span>
                        <span className="text-2xl font-black text-gray-900">{stats.mastersCount}</span>
                        <span className="text-[10px] text-gray-500 font-medium block">95% - 100%</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: RANKINGS */}
              {activeTab === 'rankings' && (
                <div className="space-y-6">
                  {/* Top Participants Leaderboard */}
                  <div>
                    <h3 className="text-sm font-black text-gray-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Award className="w-4 h-4 text-amber-500" />
                      TOP PARTICIPANTS (Leaderboard)
                    </h3>

                    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                      <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="bg-gray-100 border-b border-gray-200 text-gray-600 font-black uppercase">
                            <th className="p-3">#</th>
                            <th className="p-3">Participant</th>
                            <th className="p-3">Program</th>
                            <th className="p-3">Score</th>
                            <th className="p-3">Accuracy</th>
                            <th className="p-3">Level</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {attempts
                            .sort((a, b) => b.score - a.score || b.accuracy - a.accuracy)
                            .slice(0, 10)
                            .map((att, idx) => (
                              <tr key={att.id} className="hover:bg-gray-50">
                                <td className="p-3 font-black text-[#FF6B00]">#{idx + 1}</td>
                                <td className="p-3 font-extrabold text-gray-900">{formatName(att.fullName)}</td>
                                <td className="p-3 text-gray-600 font-medium">{att.program}</td>
                                <td className="p-3 font-black text-[#39A900]">{att.score} pts</td>
                                <td className="p-3 font-bold text-blue-600">{att.accuracy}%</td>
                                <td className="p-3">
                                  <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-purple-50 text-purple-700 border border-purple-200">
                                    {att.level}
                                  </span>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: ALL ATTEMPTS LOG */}
              {activeTab === 'attempts' && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="relative w-full max-w-xs">
                      <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={attemptSearch}
                        onChange={(e) => setAttemptSearch(e.target.value)}
                        placeholder="Search by name or program..."
                        className="w-full bg-gray-50 border border-gray-200 text-xs text-gray-900 font-semibold rounded-xl pl-9 pr-3 py-2 focus:outline-none focus:border-[#39A900]"
                      />
                    </div>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-gray-100 border-b border-gray-200 text-gray-600 font-black uppercase">
                          <th className="p-3">Name</th>
                          <th className="p-3">Type</th>
                          <th className="p-3">Program</th>
                          <th className="p-3">Group ID</th>
                          <th className="p-3">Score</th>
                          <th className="p-3">Level</th>
                          <th className="p-3">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {attempts
                          .filter(a =>
                            a.fullName.toLowerCase().includes(attemptSearch.toLowerCase()) ||
                            a.program.toLowerCase().includes(attemptSearch.toLowerCase())
                          )
                          .map((att) => (
                            <tr key={att.id} className="hover:bg-gray-50">
                              <td className="p-3 font-extrabold text-gray-900">{formatName(att.fullName)}</td>
                              <td className="p-3 text-gray-600 font-medium">{att.participantType === 'Aprendiz' ? 'Apprentice' : 'Instructor'}</td>
                              <td className="p-3 text-gray-600 font-medium">{att.program}</td>
                              <td className="p-3 text-gray-500 font-medium">{att.fichaNumber || 'N/A'}</td>
                              <td className="p-3 font-black text-[#39A900]">{att.score} pts ({att.accuracy}%)</td>
                              <td className="p-3 font-extrabold text-purple-700">{att.level}</td>
                              <td className="p-3 text-gray-400 font-medium">{att.date}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 4: VOCABULARY BANK MANAGER */}
              {activeTab === 'vocabulary' && (
                <div className="space-y-6">
                  {/* Add New Vocabulary Term Form */}
                  <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200/80">
                    <h3 className="text-xs font-black text-[#39A900] uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Plus className="w-4 h-4" /> Add New Vocabulary Term
                    </h3>

                    <form onSubmit={handleAddVocabulary} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                      <input
                        type="text"
                        value={newSpanish}
                        onChange={(e) => setNewSpanish(e.target.value)}
                        placeholder="Spanish Word (e.g. Factura)"
                        className="bg-white border border-gray-200 text-xs text-gray-900 font-semibold rounded-xl px-3 py-2 focus:outline-none focus:border-[#39A900]"
                        required
                      />

                      <input
                        type="text"
                        value={newEnglish}
                        onChange={(e) => setNewEnglish(e.target.value)}
                        placeholder="English Translation (e.g. Invoice)"
                        className="bg-white border border-gray-200 text-xs text-gray-900 font-semibold rounded-xl px-3 py-2 focus:outline-none focus:border-[#39A900]"
                        required
                      />

                      <select
                        value={newProgramSelect}
                        onChange={(e) => setNewProgramSelect(e.target.value)}
                        className="bg-white border border-gray-200 text-xs text-gray-900 font-semibold rounded-xl px-3 py-2 focus:outline-none focus:border-[#39A900]"
                      >
                        <option value="SENA_GENERAL">SENA General Vocabulary</option>
                        <option value="WORKPLACE">Workplace / Daily Vocabulary</option>
                        {programs.map((p) => (
                          <option key={p.id} value={p.name}>
                            {p.name}
                          </option>
                        ))}
                      </select>

                      <select
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value as VocabularyCategory)}
                        className="bg-white border border-gray-200 text-xs text-gray-900 font-semibold rounded-xl px-3 py-2 focus:outline-none focus:border-[#39A900]"
                      >
                        <option value="Technical">Technical</option>
                        <option value="SENA">SENA</option>
                        <option value="Workplace">Workplace</option>
                      </select>

                      <button
                        type="submit"
                        className="bg-[#39A900] hover:bg-[#2d8500] text-white font-black text-xs rounded-xl py-2 transition-colors cursor-pointer"
                      >
                        ADD TERM
                      </button>
                    </form>
                  </div>

                  {/* Vocabulary Terms Table */}
                  <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
                    <div className="p-3 bg-gray-50 border-b border-gray-200 flex items-center justify-between gap-4">
                      <span className="text-xs font-extrabold text-gray-700">
                        Total Terms: {vocabulary.length}
                      </span>
                    </div>

                    <div className="max-h-80 overflow-y-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-gray-100 border-b border-gray-200 text-gray-600 font-black uppercase sticky top-0">
                            <th className="p-3">Spanish</th>
                            <th className="p-3">English</th>
                            <th className="p-3">Program / Bank</th>
                            <th className="p-3">Category</th>
                            <th className="p-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {vocabulary.map((item) => (
                            <tr key={item.id} className="hover:bg-gray-50">
                              <td className="p-3 font-bold text-gray-900">{item.spanishWord}</td>
                              <td className="p-3 font-black text-[#39A900]">{item.englishWord}</td>
                              <td className="p-3 text-gray-600 font-medium">{item.program}</td>
                              <td className="p-3 text-gray-500 font-medium">{item.category}</td>
                              <td className="p-3 text-right">
                                <button
                                  onClick={() => handleDeleteVocabulary(item.id)}
                                  className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition-colors cursor-pointer"
                                  title="Delete term"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: PROGRAM MANAGER */}
              {activeTab === 'programs' && (
                <div className="space-y-6">
                  <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200/80">
                    <h3 className="text-xs font-black text-[#39A900] uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Plus className="w-4 h-4" /> Add New Training Program
                    </h3>

                    <form onSubmit={handleAddProgram} className="flex gap-3">
                      <input
                        type="text"
                        value={newProgramName}
                        onChange={(e) => setNewProgramName(e.target.value)}
                        placeholder="Program Name (e.g. Industrial Robotics)"
                        className="flex-1 bg-white border border-gray-200 text-xs text-gray-900 font-semibold rounded-xl px-4 py-2.5 focus:outline-none focus:border-[#39A900]"
                        required
                      />
                      <button
                        type="submit"
                        className="px-6 bg-[#39A900] hover:bg-[#2d8500] text-white font-black text-xs rounded-xl py-2.5 transition-colors cursor-pointer"
                      >
                        ADD PROGRAM
                      </button>
                    </form>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {programs.map((prog) => (
                      <div key={prog.id} className="p-3 bg-gray-50 rounded-xl border border-gray-200/80 flex items-center justify-between">
                        <span className="text-xs font-bold text-gray-900">{prog.name}</span>
                        {prog.isCustom && (
                          <span className="text-[10px] bg-emerald-50 text-[#39A900] font-bold px-2 py-0.5 rounded border border-emerald-200">
                            Custom
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
