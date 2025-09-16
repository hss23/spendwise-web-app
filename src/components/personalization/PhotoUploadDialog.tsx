import React from 'react';
import { Camera, Image, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface PhotoUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPhotoSelect: (file: File) => void;
}

const PhotoUploadDialog: React.FC<PhotoUploadDialogProps> = ({
  open,
  onOpenChange,
  onPhotoSelect,
}) => {
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>, inputType: 'camera' | 'gallery') => {
    const file = event.target.files?.[0];
    if (file) {
      onPhotoSelect(file);
      onOpenChange(false);
    }
    // Reset input value to allow selecting the same file again
    event.target.value = '';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">Choose Photo Source</DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-1 gap-3 py-4">
          {/* Camera Option */}
          <label htmlFor="camera-input" className="cursor-pointer">
            <Button 
              variant="outline" 
              className="w-full h-16 flex flex-col items-center justify-center gap-2 hover:bg-muted"
              asChild
            >
              <div>
                <Camera className="h-6 w-6" />
                <span className="text-sm font-medium">Take Photo</span>
              </div>
            </Button>
            <input
              id="camera-input"
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => handleFileSelect(e, 'camera')}
            />
          </label>

          {/* Gallery Option */}
          <label htmlFor="gallery-input" className="cursor-pointer">
            <Button 
              variant="outline" 
              className="w-full h-16 flex flex-col items-center justify-center gap-2 hover:bg-muted"
              asChild
            >
              <div>
                <Image className="h-6 w-6" />
                <span className="text-sm font-medium">Choose from Gallery</span>
              </div>
            </Button>
            <input
              id="gallery-input"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFileSelect(e, 'gallery')}
            />
          </label>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PhotoUploadDialog;