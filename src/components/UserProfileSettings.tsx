
import React, { useState, useEffect } from 'react';
import { User, Camera, X, Save } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Separator } from './ui/separator';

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
  };
  
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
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
    }
  };
  
  const removeAvatar = () => {
    setAvatarPreview(null);
    setProfile(prev => ({
      ...prev,
      avatar: null
    }));
  };
  
  const saveProfile = () => {
    // Save profile to localStorage
    localStorage.setItem('spendwise-username', profile.name);
    localStorage.setItem('spendwise-email', profile.email);
    localStorage.setItem('spendwise-bio', profile.bio);
    
    if (profile.avatar) {
      localStorage.setItem('spendwise-avatar', profile.avatar);
    } else {
      localStorage.removeItem('spendwise-avatar');
    }
    
    toast.success('Profile updated successfully');
  };
  
  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center justify-center mb-6">
        <div className="relative mb-4">
          {avatarPreview ? (
            <div className="relative">
              <img 
                src={avatarPreview} 
                alt="User Avatar" 
                className="h-24 w-24 rounded-full object-cover border-2 border-spendwise-blue"
              />
              <button 
                onClick={removeAvatar}
                className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-md hover:bg-gray-100"
              >
                <X className="h-4 w-4 text-gray-600" />
              </button>
            </div>
          ) : (
            <div className="h-24 w-24 rounded-full bg-gray-200 flex items-center justify-center border-2 border-spendwise-blue">
              <User className="h-12 w-12 text-gray-400" />
            </div>
          )}
          
          <div className="mt-4">
            <label htmlFor="avatar-upload" className="cursor-pointer">
              <div className="flex items-center gap-2 text-sm text-spendwise-blue hover:text-spendwise-darkBlue">
                <Camera className="h-4 w-4" />
                <span>{avatarPreview ? 'Change Photo' : 'Upload Photo'}</span>
              </div>
              <input 
                id="avatar-upload" 
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleAvatarChange}
              />
            </label>
          </div>
        </div>
      </div>
      
      <div className="space-y-3">
        <div>
          <label htmlFor="name" className="text-sm text-muted-foreground block mb-1">
            Display Name
          </label>
          <Input
            id="name"
            name="name"
            value={profile.name}
            onChange={handleInputChange}
            placeholder="Your Name"
          />
        </div>
        
        <div>
          <label htmlFor="email" className="text-sm text-muted-foreground block mb-1">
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
        
        <div>
          <label htmlFor="bio" className="text-sm text-muted-foreground block mb-1">
            Bio
          </label>
          <Textarea
            id="bio"
            name="bio"
            value={profile.bio}
            onChange={handleInputChange}
            placeholder="Tell us a little about yourself"
            rows={3}
          />
        </div>
      </div>
      
      <Separator />
      
      <Button
        onClick={saveProfile}
        className="w-full bg-spendwise-blue hover:bg-spendwise-darkBlue"
      >
        <Save className="h-4 w-4 mr-2" />
        Save Profile
      </Button>
    </div>
  );
};

export default UserProfileSettings;
