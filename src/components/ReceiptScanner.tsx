
import React, { useState, useRef } from 'react';
import { Camera, Upload, Check, X, RefreshCcw } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Textarea } from './ui/textarea';
import { Input } from './ui/input';
import { getCategoryName } from '@/utils/CategoryUtils';

interface ReceiptScannerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onScanComplete: (data: ReceiptData) => void;
}

export interface ReceiptData {
  amount: string;
  date: Date;
  merchant: string;
  category: string;
  imageData?: string;
}

const ReceiptScanner: React.FC<ReceiptScannerProps> = ({ 
  open, 
  onOpenChange,
  onScanComplete
}) => {
  const [activeTab, setActiveTab] = useState<string>('camera');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<ReceiptData | null>(null);
  const [editedResult, setEditedResult] = useState<ReceiptData>({
    amount: '',
    date: new Date(),
    merchant: '',
    category: '',
    imageData: ''
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  
  // Simulated OCR processing function
  const processReceiptImage = async (imageData: string): Promise<ReceiptData> => {
    setIsScanning(true);
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Simulated OCR results
    // In a real app, this would use a proper OCR library
    const result: ReceiptData = {
      amount: Math.floor(Math.random() * 100) + '.99',
      date: new Date(),
      merchant: 'Sample Store',
      category: ['food', 'shopping', 'transport', 'entertainment'][Math.floor(Math.random() * 4)],
      imageData: imageData
    };
    
    setIsScanning(false);
    return result;
  };
  
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const imageData = event.target?.result as string;
        setPreviewImage(imageData);
        
        const result = await processReceiptImage(imageData);
        setScanResult(result);
        setEditedResult(result);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error processing receipt:', error);
      toast.error('Failed to process receipt');
    }
  };
  
  const startCamera = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment' } 
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          streamRef.current = stream;
        }
      } else {
        toast.error('Camera not supported in this browser');
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      toast.error('Failed to access camera');
    }
  };
  
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };
  
  const captureImage = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // Draw the video frame to the canvas
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Convert canvas to image data
      const imageData = canvas.toDataURL('image/jpeg');
      setPreviewImage(imageData);
      
      // Process the captured image
      const result = await processReceiptImage(imageData);
      setScanResult(result);
      setEditedResult(result);
      
      // Stop the camera
      stopCamera();
    }
  };
  
  const handleTabChange = (value: string) => {
    setActiveTab(value);
    
    if (value === 'camera') {
      // Start camera when switching to camera tab
      startCamera();
    } else {
      // Stop camera when switching away from camera tab
      stopCamera();
    }
  };
  
  const handleInputChange = (field: keyof ReceiptData, value: any) => {
    setEditedResult(prev => ({ ...prev, [field]: value }));
  };
  
  const handleConfirm = () => {
    onScanComplete(editedResult);
    resetScanner();
    onOpenChange(false);
    toast.success('Receipt data added successfully');
  };
  
  const resetScanner = () => {
    setPreviewImage(null);
    setScanResult(null);
    setEditedResult({
      amount: '',
      date: new Date(),
      merchant: '',
      category: '',
      imageData: ''
    });
    stopCamera();
  };
  
  React.useEffect(() => {
    // Start camera when component mounts and tab is 'camera'
    if (open && activeTab === 'camera') {
      startCamera();
    }
    
    // Cleanup function to stop camera when component unmounts
    return () => {
      stopCamera();
    };
  }, [open, activeTab]);
  
  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      if (!isOpen) stopCamera();
      onOpenChange(isOpen);
    }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Scan Receipt</DialogTitle>
        </DialogHeader>
        
        {!scanResult ? (
          <Tabs value={activeTab} onValueChange={handleTabChange}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="camera">
                <Camera className="mr-2 h-4 w-4" />
                Camera
              </TabsTrigger>
              <TabsTrigger value="upload">
                <Upload className="mr-2 h-4 w-4" />
                Upload
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="camera" className="mt-4">
              <div className="relative">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-64 bg-black rounded-lg object-cover"
                />
                <canvas ref={canvasRef} className="hidden" />
                
                <Button
                  onClick={captureImage}
                  className="absolute bottom-3 left-1/2 transform -translate-x-1/2 bg-spendwise-blue hover:bg-spendwise-darkBlue"
                >
                  Capture Receipt
                </Button>
              </div>
            </TabsContent>
            
            <TabsContent value="upload" className="mt-4">
              <div 
                className="border-2 border-dashed border-spendwise-lightGray rounded-lg p-8 text-center cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-10 w-10 mx-auto mb-4 text-spendwise-gray" />
                <p className="text-sm text-spendwise-gray mb-2">
                  Click to upload a receipt image
                </p>
                <p className="text-xs text-spendwise-lightGray">
                  Supports: JPG, PNG, PDF
                </p>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept="image/jpeg,image/png,application/pdf"
                  className="hidden"
                />
              </div>
            </TabsContent>
          </Tabs>
        ) : (
          <div className="space-y-4">
            {previewImage && (
              <div className="relative border border-spendwise-lightGray rounded-lg overflow-hidden">
                <img 
                  src={previewImage} 
                  alt="Receipt" 
                  className="w-full h-auto max-h-[150px] object-contain"
                />
              </div>
            )}
            
            {isScanning ? (
              <div className="text-center py-4">
                <RefreshCcw className="h-8 w-8 mx-auto mb-2 animate-spin text-spendwise-blue" />
                <p>Analyzing receipt...</p>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium">Amount</label>
                  <Input
                    value={editedResult.amount}
                    onChange={(e) => handleInputChange('amount', e.target.value)}
                    placeholder="0.00"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium">Merchant</label>
                  <Input
                    value={editedResult.merchant}
                    onChange={(e) => handleInputChange('merchant', e.target.value)}
                    placeholder="Store name"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium">Category</label>
                  <select
                    value={editedResult.category}
                    onChange={(e) => handleInputChange('category', e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="">Select a category</option>
                    <option value="food">Food & Dining</option>
                    <option value="transport">Transportation</option>
                    <option value="housing">Housing</option>
                    <option value="utilities">Utilities</option>
                    <option value="entertainment">Entertainment</option>
                    <option value="shopping">Shopping</option>
                    <option value="health">Healthcare</option>
                    <option value="education">Education</option>
                    <option value="travel">Travel</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                
                <div className="flex space-x-2 pt-2">
                  <Button
                    onClick={resetScanner}
                    variant="outline"
                    className="flex-1"
                  >
                    <X className="mr-2 h-4 w-4" /> Cancel
                  </Button>
                  <Button
                    onClick={handleConfirm}
                    className="flex-1 bg-spendwise-blue hover:bg-spendwise-darkBlue"
                  >
                    <Check className="mr-2 h-4 w-4" /> Confirm
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ReceiptScanner;
