import React, { useState } from 'react';
import { User, GraduationCap, Building, Hash, Camera, Upload, CheckCircle, AlertCircle, ArrowRight, X } from 'lucide-react';
import { Participant, ParticipantType, ProgramInfo } from '../types';
import { CameraModal } from './CameraModal';
import { soundFx } from '../utils/soundEffects';

interface RegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegisterComplete: (participant: Participant) => void;
  availablePrograms: ProgramInfo[];
}

export const RegisterModal: React.FC<RegisterModalProps> = ({
  isOpen,
  onClose,
  onRegisterComplete,
  availablePrograms,
}) => {
  const [fullName, setFullName] = useState('');
  const [participantType, setParticipantType] = useState<ParticipantType>('Aprendiz');
  const [selectedProgram, setSelectedProgram] = useState<string>(availablePrograms[0]?.name || 'Gestión Contable');
  const [customProgram, setCustomProgram] = useState('');
  const [fichaNumber, setFichaNumber] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);

  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrors((prev) => ({ ...prev, photo: 'Image file size must be less than 5MB' }));
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoUrl(reader.result as string);
        setErrors((prev) => ({ ...prev, photo: '' }));
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!fullName.trim()) {
      newErrors.fullName = 'Full name is required.';
    } else if (fullName.trim().length < 3) {
      newErrors.fullName = 'Please enter a valid full name (at least 3 characters).';
    }

    if (selectedProgram === 'Otros' && !customProgram.trim()) {
      newErrors.customProgram = 'Please enter the name of your training program.';
    }

    if (participantType === 'Aprendiz') {
      if (!fichaNumber.trim()) {
        newErrors.fichaNumber = 'Group ID code (Ficha) is required for apprentices.';
      } else if (!/^\d+$/.test(fichaNumber.trim())) {
        newErrors.fichaNumber = 'Group ID code must contain digits only.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      soundFx.playIncorrect();
      return;
    }

    soundFx.playClick();

    const finalProgram = selectedProgram === 'Otros' ? customProgram.trim() : selectedProgram;

    const newParticipant: Participant = {
      id: `part-${Date.now()}`,
      fullName: fullName.trim(),
      participantType,
      program: finalProgram,
      fichaNumber: participantType === 'Aprendiz' ? fichaNumber.trim() : undefined,
      photoUrl,
      registeredAt: new Date().toISOString(),
    };

    onRegisterComplete(newParticipant);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 overflow-y-auto">
      <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl relative my-8 text-gray-900">
        {/* Close Modal Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-gray-900 p-1.5 rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="mb-6">
          <span className="text-xs font-black text-[#39A900] uppercase tracking-widest block mb-1">
            Step 1 of 2 • Participant Registration
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
            QUIZ REGISTRATION
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1">
            Enter your details to customize your quiz and issue your official certificate.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Full Name */}
          <div>
            <label className="block text-xs font-extrabold text-gray-700 uppercase tracking-wider mb-2">
              Full Name <span className="text-[#39A900]">*</span>
            </label>
            <div className="relative">
              <User className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. John Doe"
                className={`w-full bg-gray-50 border ${
                  errors.fullName ? 'border-red-500' : 'border-gray-200 focus:border-[#39A900]'
                } text-gray-900 font-semibold text-sm rounded-xl pl-11 pr-4 py-3 focus:outline-none transition-colors`}
              />
            </div>
            {errors.fullName && (
              <p className="text-xs text-red-500 font-bold mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.fullName}
              </p>
            )}
          </div>

          {/* Participant Type Selection */}
          <div>
            <label className="block text-xs font-extrabold text-gray-700 uppercase tracking-wider mb-2">
              Participant Type <span className="text-[#39A900]">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setParticipantType('Aprendiz');
                }}
                className={`flex items-center justify-center gap-2 p-3.5 rounded-xl border-2 text-sm font-black transition-all cursor-pointer ${
                  participantType === 'Aprendiz'
                    ? 'bg-emerald-50 border-[#39A900] text-[#39A900] shadow-sm'
                    : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                Apprentice
              </button>

              <button
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setParticipantType('Instructor');
                }}
                className={`flex items-center justify-center gap-2 p-3.5 rounded-xl border-2 text-sm font-black transition-all cursor-pointer ${
                  participantType === 'Instructor'
                    ? 'bg-emerald-50 border-[#39A900] text-[#39A900] shadow-sm'
                    : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                }`}
              >
                <User className="w-4 h-4" />
                Instructor
              </button>
            </div>
          </div>

          {/* Program Selection */}
          <div>
            <label className="block text-xs font-extrabold text-gray-700 uppercase tracking-wider mb-2">
              Training Program or Area <span className="text-[#39A900]">*</span>
            </label>
            <div className="relative">
              <Building className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
              <select
                value={selectedProgram}
                onChange={(e) => {
                  soundFx.playClick();
                  setSelectedProgram(e.target.value);
                }}
                className="w-full bg-gray-50 border border-gray-200 focus:border-[#39A900] text-gray-900 font-semibold text-sm rounded-xl pl-11 pr-4 py-3 focus:outline-none transition-colors appearance-none cursor-pointer"
              >
                {availablePrograms.map((prog) => (
                  <option key={prog.id} value={prog.name} className="bg-white text-gray-900">
                    {prog.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Custom Program Input if "Otros" selected */}
          {selectedProgram === 'Otros' && (
            <div>
              <label className="block text-xs font-extrabold text-gray-700 uppercase tracking-wider mb-2">
                Specify your Program <span className="text-[#39A900]">*</span>
              </label>
              <input
                type="text"
                value={customProgram}
                onChange={(e) => setCustomProgram(e.target.value)}
                placeholder="Type the name of your training program..."
                className={`w-full bg-gray-50 border ${
                  errors.customProgram ? 'border-red-500' : 'border-gray-200 focus:border-[#39A900]'
                } text-gray-900 font-semibold text-sm rounded-xl px-4 py-3 focus:outline-none transition-colors`}
              />
              {errors.customProgram && (
                <p className="text-xs text-red-500 font-bold mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.customProgram}
                </p>
              )}
            </div>
          )}

          {/* Ficha Number - Required ONLY for Aprendiz */}
          {participantType === 'Aprendiz' && (
            <div>
              <label className="block text-xs font-extrabold text-gray-700 uppercase tracking-wider mb-2">
                Group ID Code (Ficha) <span className="text-[#39A900]">*</span>
                <span className="text-[10px] text-gray-400 lowercase ml-2 font-normal">(required for apprentices)</span>
              </label>
              <div className="relative">
                <Hash className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={fichaNumber}
                  onChange={(e) => setFichaNumber(e.target.value)}
                  placeholder="e.g. 2849102"
                  className={`w-full bg-gray-50 border ${
                    errors.fichaNumber ? 'border-red-500' : 'border-gray-200 focus:border-[#39A900]'
                  } text-gray-900 font-semibold text-sm rounded-xl pl-11 pr-4 py-3 focus:outline-none transition-colors`}
                />
              </div>
              {errors.fichaNumber && (
                <p className="text-xs text-red-500 font-bold mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {errors.fichaNumber}
                </p>
              )}
            </div>
          )}

          {/* Photograph Upload or Camera Capture */}
          <div>
            <label className="block text-xs font-extrabold text-gray-700 uppercase tracking-wider mb-2">
              Photograph <span className="text-gray-400 text-[10px] lowercase">(optional for certificate)</span>
            </label>

            {photoUrl ? (
              <div className="flex items-center gap-4 p-3 bg-emerald-50/50 rounded-2xl border border-emerald-200">
                <img src={photoUrl} alt="Preview" className="w-16 h-16 rounded-xl object-cover border border-emerald-300 shadow-sm" />
                <div className="flex-1">
                  <span className="text-xs font-black text-[#39A900] flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> Photo Added
                  </span>
                  <p className="text-[11px] text-gray-500 mt-0.5">Will be displayed on your digital certificate.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPhotoUrl(undefined)}
                  className="px-3 py-1.5 text-xs font-bold text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                >
                  Change
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {/* Camera Button */}
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    setIsCameraOpen(true);
                  }}
                  className="flex flex-col items-center justify-center p-4 bg-gray-50 hover:bg-emerald-50/50 border border-gray-200 hover:border-[#39A900] rounded-2xl text-gray-800 transition-all cursor-pointer text-center group"
                >
                  <Camera className="w-6 h-6 text-[#39A900] mb-1 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-black">Take Photo</span>
                  <span className="text-[10px] text-gray-400">Use Webcam</span>
                </button>

                {/* File Upload Button */}
                <label className="flex flex-col items-center justify-center p-4 bg-gray-50 hover:bg-emerald-50/50 border border-gray-200 hover:border-[#39A900] rounded-2xl text-gray-800 transition-all cursor-pointer text-center group">
                  <Upload className="w-6 h-6 text-blue-600 mb-1 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-black">Upload File</span>
                  <span className="text-[10px] text-gray-400">JPG, PNG</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            )}
            {errors.photo && <p className="text-xs text-red-500 font-bold mt-1">{errors.photo}</p>}
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-4 bg-[#FF6B00] hover:bg-[#e05e00] text-white font-black text-lg rounded-xl shadow-lg shadow-orange-500/20 transform hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
            >
              <span>START CHALLENGE</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>

      {/* Camera Capture Modal */}
      <CameraModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={(dataUrl) => setPhotoUrl(dataUrl)}
      />
    </div>
  );
};
