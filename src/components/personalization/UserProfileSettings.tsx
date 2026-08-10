import React, { useState, useEffect } from 'react';
import { User, Camera, X, Save } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { AuthService } from '@/services/AuthService';
import PhotoUploadDialog from './PhotoUploadDialog';

interface UserProfile {
  name: string;
  email: string;
  bio: string;
  avatar: string | null;
}

const UserProfileSettings: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    email: '',
    bio: '',
    avatar: null,
  });
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string>('');
  const [photoDialogOpen, setPhotoDialogOpen] = useState(false);
  
  useEffect(() => {
    // Load saved profile
    const savedName = localStorage.getItem('spendwise-username') || 'User';
    const savedEmail = localStorage.getItem('spendwise-email') || '';
    const savedBio = localStorage.getItem('spendwise-bio') || '';
    const savedAvatar = localStorage.getItem('spendwise-avatar') || null;
    
    setProfile({
      name: savedName,
      email: savedEmail,
      bio: savedBio,
      avatar: savedAvatar,
    });
    
    if (savedAvatar) {
      setAvatarPreview(savedAvatar);
    }
  }, []);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear name error when user starts typing
    if (name === 'name' && nameError) {
      setNameError('');
    }
  };
  
  const handlePhotoSelect = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setAvatarPreview(result);
      setProfile(prev => ({
        ...prev,
        avatar: result
      }));
    };
    reader.readAsDataURL(file);
  };
  
  const removeAvatar = () => {
    setAvatarPreview(null);
    setProfile(prev => ({
      ...prev,
      avatar: null
    }));
  };
  
  const saveProfile = () => {
    // Validate name - check for empty, whitespace-only, or default values
    if (!profile.name || profile.name.trim() === '' || profile.name.trim() === 'User') {
      setNameError('Please enter a valid display name');
      return;
    }
    
    // Save profile to localStorage
    localStorage.setItem('spendwise-username', profile.name.trim());
    localStorage.setItem('spendwise-email', profile.email);
    localStorage.setItem('spendwise-bio', profile.bio);
    
    if (profile.avatar) {
      localStorage.setItem('spendwise-avatar', profile.avatar);
    } else {
      localStorage.removeItem('spendwise-avatar');
    }
    
    // Set a flag to indicate profile setup is complete
    localStorage.setItem('spendwise-profile-complete', 'true');
    
    // Trigger window storage event for context updates
    window.dispatchEvent(new Event('storage'));
    
    toast.success('Profile updated successfully');
  };
  
  return (
    // Mobile: avatar stacked above the fields, unchanged. From `lg` up: avatar
    // sits in a fixed-width left column beside the fields instead of eating a
    // full row above them, and the two form fields that fit share a row.
    <div className="space-y-6 lg:space-y-0 lg:grid lg:grid-cols-[200px_1fr] lg:gap-10">
      {/* Avatar Section */}
      <div className="flex flex-col items-center justify-center lg:items-start lg:justify-start">
        <div className="relative mb-4">
          {avatarPreview ? (
            <div className="relative">
              <img
                src={avatarPreview}
                alt="User Avatar"
                className="h-20 w-20 sm:h-24 sm:w-24 rounded-full object-cover border-2 border-spendwise-blue"
              />
              <button
                onClick={removeAvatar}
                className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-md hover:bg-gray-100 transition-colors"
              >
                <X className="h-3 w-3 sm:h-4 sm:w-4 text-gray-600" />
              </button>
            </div>
          ) : (
            <div className="h-20 w-20 sm:h-24 sm:w-24 rounded-full bg-gray-200 flex items-center justify-center border-2 border-spendwise-blue">
              <User className="h-10 w-10 sm:h-12 sm:w-12 text-gray-400" />
            </div>
          )}

          <div className="mt-3 sm:mt-4">
            <button
              onClick={() => setPhotoDialogOpen(true)}
              className="flex items-center justify-center gap-2 text-sm text-spendwise-blue hover:text-spendwise-darkBlue transition-colors cursor-pointer"
            >
              <Camera className="h-4 w-4" />
              <span>{avatarPreview ? 'Change Photo' : 'Upload Photo'}</span>
            </button>
          </div>
        </div>
      </div>

      <div>
        {/* Form Fields */}
        <div className="space-y-4 sm:space-y-5">
          <div className="lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0 space-y-4 sm:space-y-5">
            <div>
              <label htmlFor="name" className="text-sm text-muted-foreground block mb-2">
                Display Name <span className="text-red-500">*</span>
              </label>
              <Input
                id="name"
                name="name"
                value={profile.name}
                onChange={handleInputChange}
                placeholder="Your Name"
                required
                className={`${nameError ? 'border-red-500 focus:ring-red-500' : ''}`}
              />
              {nameError && (
                <p className="text-red-500 text-xs mt-1 px-1">{nameError}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="text-sm text-muted-foreground block mb-2">
                Email
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                value={profile.email}
                onChange={handleInputChange}
                placeholder="your.email@example.com"
              />
            </div>
          </div>

          <div>
            <label htmlFor="bio" className="text-sm text-muted-foreground block mb-2">
              Bio
            </label>
            <Textarea
              id="bio"
              name="bio"
              value={profile.bio}
              onChange={handleInputChange}
              placeholder="Tell us a little about yourself"
              rows={3}
              className="resize-none"
            />
          </div>
        </div>

        {/* Save Button - full width on mobile, right-sized on desktop */}
        <Button
          onClick={saveProfile}
          className="w-full py-3 text-base sm:text-sm mt-6 lg:w-auto lg:px-8"
        >
          <Save className="h-4 w-4 mr-2" />
          Save Profile
        </Button>
      </div>

      <PhotoUploadDialog
        open={photoDialogOpen}
        onOpenChange={setPhotoDialogOpen}
        onPhotoSelect={handlePhotoSelect}
      />
    </div>
  );
};

export default UserProfileSettings;
