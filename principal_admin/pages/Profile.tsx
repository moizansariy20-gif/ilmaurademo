import React, { useState, useRef } from 'react';
import { 
  User, 
  CheckCircle, 
  WarningCircle, 
  CircleNotch, 
  Camera, 
  FloppyDisk, 
  Key,
  Phone,
  ArrowLeft,
  SignOut
} from 'phosphor-react';
import { supabase } from '../../services/supabase.ts';
import { updateUserFirestore, uploadFileToStorage } from '../../services/api.ts';
import imageCompression from 'browser-image-compression';

interface ProfilePageProps {
  profile: any;
  school: any;
  onProfileUpdate?: (updatedProfile: any) => void;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ profile, school, onProfileUpdate }) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: profile.name || '',
    phone: profile.phone || '',
    photoURL: profile.photoURL || '',
    newPassword: '',
    confirmPassword: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const compressedFile = await imageCompression(file, { maxSizeMB: 0.5, maxWidthOrHeight: 800, useWebWorker: true });
      const reader = new FileReader();
      reader.onload = () => setFormData(prev => ({ ...prev, photoURL: reader.result as string }));
      reader.readAsDataURL(compressedFile);
    } catch (error) {
      console.error('Image compression error:', error);
    }
  };

  const handleUpdateProfile = async () => {
    setIsSyncing(true);
    setErrorMsg('');
    setSuccessMsg('');
    if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
        setErrorMsg("New passwords do not match.");
        setIsSyncing(false);
        return;
    }
    try {
      let finalPhotoURL = formData.photoURL;
      if (finalPhotoURL && finalPhotoURL.startsWith('data:')) {
          const blob = await (await fetch(finalPhotoURL)).blob();
          const { publicUrl } = await uploadFileToStorage(new File([blob], `profile_${profile.uid}.png`, { type: "image/png" }), `profiles/${profile.uid}_${Date.now()}.png`);
          finalPhotoURL = publicUrl;
      }
      await updateUserFirestore(profile.uid, { name: formData.name, phone: formData.phone, photo_url: finalPhotoURL });
      setSuccessMsg(`Profile saved successfully.`);
      setTimeout(() => setSuccessMsg(''), 5000);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to save profile.");
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="min-h-full bg-white dark:bg-[#020617] pb-32 font-sans overflow-hidden">
      <div className="px-6 pt-6 pb-2 flex items-center justify-between">
          <button onClick={() => window.history.back()} className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-[#1e293b] flex items-center justify-center">
              <ArrowLeft size={20} />
          </button>
      </div>

      <div className="max-w-4xl mx-auto p-6 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
             <div className="bg-white dark:bg-[#1e293b] rounded-[2rem] p-8 border shadow-xl flex flex-col items-center justify-center">
                 <div className="relative">
                     <div className="w-32 h-32 rounded-full border-4 overflow-hidden bg-slate-100 relative">
                         {formData.photoURL ? <img src={formData.photoURL} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-4xl font-black text-slate-300">{formData.name[0]}</div>}
                     </div>
                     <button onClick={() => fileInputRef.current?.click()} className="absolute bottom-0 right-0 w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center">
                       <Camera size={18} />
                     </button>
                     <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                 </div>
                 <h2 className="text-xl font-black mt-6">{formData.name}</h2>
                 <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">Principal</p>
             </div>

             <div className="bg-white dark:bg-[#1e293b] rounded-[2rem] p-8 border shadow-xl space-y-6">
                <h3 className="font-black text-lg flex items-center gap-2"> <User size={20} /> Personal Details</h3>
                <div className="space-y-4">
                    <input name="name" value={formData.name} onChange={handleInputChange} className="w-full p-4 bg-slate-50 border rounded-2xl" placeholder="Full Name" />
                    <input name="phone" value={formData.phone} onChange={handleInputChange} className="w-full p-4 bg-slate-50 border rounded-2xl" placeholder="Phone Number" />
                </div>
            </div>

            <div className="bg-white dark:bg-[#1e293b] rounded-[2rem] p-8 border shadow-xl space-y-6 md:col-span-2">
                <h3 className="font-black text-lg flex items-center gap-2"> <Key size={20} /> Security & Password</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <input name="newPassword" type="password" value={formData.newPassword} onChange={handleInputChange} className="w-full p-4 bg-slate-50 border rounded-2xl" placeholder="New Password" />
                    <input name="confirmPassword" type="password" value={formData.confirmPassword} onChange={handleInputChange} className="w-full p-4 bg-slate-50 border rounded-2xl" placeholder="Confirm Password" />
                </div>
                {successMsg && <div className="p-4 bg-emerald-50 text-emerald-700 rounded-2xl">{successMsg}</div>}
                {errorMsg && <div className="p-4 bg-red-50 text-red-700 rounded-2xl">{errorMsg}</div>}
                <button onClick={handleUpdateProfile} className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black">SAVE CHANGES</button>
                <button onClick={() => supabase.auth.signOut()} className="w-full py-4 bg-red-50 text-red-600 rounded-2xl font-black">LOGOUT</button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
