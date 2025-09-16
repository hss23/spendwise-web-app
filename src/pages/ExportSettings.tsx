
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Download, ArrowLeft, FileUp, ChevronRight, Crown, FileText, FileJson, FileType } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { hasPremiumAccess, getFeatureLimit } from '@/services/SubscriptionService';
import { 
  exportExpensesToCSV, 
  exportBudgetsToCSV, 
  exportRecurringExpensesToCSV, 
  exportSavingsGoalsToCSV,
  exportExpensesToPDF,
  exportBudgetsToPDF,
  downloadBackup,
  restoreFromBackup,
  backupToGoogleCloud,
  restoreFromGoogleCloud
} from '@/services/ExportService';
import { Button } from '@/components/ui/button';
import ExportOptionsMenu from '@/components/ExportOptionsMenu';
import FreePlanAd from '@/components/FreePlanAd';
import StaticAd from '@/components/StaticAd';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const ExportSettings = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('export');
  const [isLoading, setIsLoading] = useState(false);
  const [showCloudDialog, setShowCloudDialog] = useState(false);
  const [cloudTab, setCloudTab] = useState('backup');
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [exportType, setExportType] = useState('expenses');
  const [exportFormat, setExportFormat] = useState('csv');
  const isPremium = hasPremiumAccess();
  
  const handleExport = async (type: string, format: 'csv' | 'pdf' | 'json') => {
    setIsLoading(true);
    try {
      if (!isPremium) {
        toast.info('Free users can only export data from the last 30 days.');
      }
      
      if (format === 'csv') {
        switch (type) {
          case 'expenses':
            exportExpensesToCSV();
            toast.success('Expenses exported to CSV successfully!');
            break;
          case 'budgets':
            exportBudgetsToCSV();
            toast.success('Budgets exported to CSV successfully!');
            break;
          case 'recurring':
            exportRecurringExpensesToCSV();
            toast.success('Recurring expenses exported to CSV successfully!');
            break;
          case 'goals':
            exportSavingsGoalsToCSV();
            toast.success('Savings goals exported to CSV successfully!');
            break;
          default:
            throw new Error('Unknown export type');
        }
      } else if (format === 'pdf') {
        switch (type) {
          case 'expenses':
            exportExpensesToPDF();
            toast.success('Expenses exported to PDF successfully!');
            break;
          case 'budgets':
            exportBudgetsToPDF();
            toast.success('Budgets exported to PDF successfully!');
            break;
          default:
            throw new Error('PDF export not available for this type');
        }
      } else if (format === 'json') {
        if (type === 'all') {
          downloadBackup();
          toast.success('Full backup created successfully!');
        } else {
          throw new Error('JSON export only available for full backup');
        }
      }
      setShowExportDialog(false);
    } catch (error: any) {
      toast.error(`Export failed: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleExportClick = (type: string) => {
    setExportType(type);
    setExportFormat('csv'); // Default format
    setShowExportDialog(true);
  };
  
  const handleRestore = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!isPremium) {
      toast.error('Data restoration is a premium feature');
      return;
    }
    
    const file = event.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = async (e) => {
      const content = e.target?.result as string;
      try {
        restoreFromBackup(content);
        toast.success('Data restored successfully!');
      } catch (error: any) {
        toast.error(`Restore failed: ${error.message}`);
      }
    };
    reader.readAsText(file);
  };

  const handleCloudBackup = async () => {
    if (!isPremium) {
      toast.error('Cloud backup is a premium feature');
      return;
    }

    setIsBackingUp(true);
    try {
      await backupToGoogleCloud();
      toast.success('Data backed up to Google Cloud successfully');
      setShowCloudDialog(false);
    } catch (error) {
      console.error('Error backing up to cloud:', error);
      toast.error('Failed to back up to Google Cloud');
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleCloudRestore = async () => {
    if (!isPremium) {
      toast.error('Cloud restore is a premium feature');
      return;
    }

    setIsRestoring(true);
    try {
      await restoreFromGoogleCloud();
      toast.success('Data restored from Google Cloud successfully');
      setShowCloudDialog(false);
      // Reload the page to reflect restored data
      setTimeout(() => window.location.reload(), 1500);
    } catch (error) {
      console.error('Error restoring from cloud:', error);
      toast.error('Failed to restore from Google Cloud');
    } finally {
      setIsRestoring(false);
    }
  };
  
  const exportOptions = [
    {
      id: 'expenses',
      title: 'Export Expenses',
      description: isPremium ? 'Export all your expenses history' : 'Export expenses from the last 30 days',
      icon: FileType,
    },
    {
      id: 'budgets',
      title: 'Export Budgets',
      description: 'Export your budget categories and limits',
      icon: FileType,
    },
    {
      id: 'recurring',
      title: 'Export Recurring Expenses',
      description: 'Export your recurring payment schedules',
      icon: FileType,
    },
    {
      id: 'goals',
      title: 'Export Savings Goals',
      description: 'Export your savings goals and progress',
      icon: FileType,
    },
    {
      id: 'all',
      title: 'Full Backup',
      description: 'Create a complete backup of all your data',
      icon: FileJson,
      isPremium: true,
    }
  ];
  
  return (
    <div className="container max-w-4xl mx-auto py-6 px-4">
      <div className="flex items-center mb-8">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => navigate('/settings')}
          className="mr-2"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold">Export & Backup</h1>
      </div>
      
      {!isPremium && (
        <div className="mb-6">
          <FreePlanAd 
            featureName="exports and backups"
            variant="inline"
          />
        </div>
      )}
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="export">Export Data</TabsTrigger>
          <TabsTrigger value="restore">Restore Data</TabsTrigger>
        </TabsList>
        
        <TabsContent value="export">
          <div className="space-y-6">
            {!isPremium && (
              <StaticAd variant="banner" className="mb-6" />
            )}
            
            <div className="space-y-4">
              <h2 className="text-lg font-medium mb-2">Export Data</h2>
              <p className="text-sm text-muted-foreground mb-4">
                Select what data you would like to export:
              </p>
              
              <div className="space-y-3">
                {exportOptions.map((option) => (
                  <motion.div 
                    key={option.id}
                    className={`p-4 border rounded-lg bg-card ${option.isPremium && !isPremium ? 'opacity-60' : ''}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="bg-primary/10 p-2 rounded-full">
                          <option.icon className="h-5 w-5 text-primary" />
                        </div>
                        <div className="ml-3">
                          <div className="flex items-center">
                            <h3 className="font-medium">{option.title}</h3>
                            {option.isPremium && (
                              <div className="ml-2 bg-primary/20 rounded-full px-2 py-0.5 flex items-center">
                                <Crown className="h-3 w-3 text-primary mr-1" />
                                <span className="text-xs text-primary font-medium">Premium</span>
                              </div>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{option.description}</p>
                        </div>
                      </div>
                      
                      {option.isPremium && !isPremium ? (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => navigate('/subscription-plans')}
                        >
                          Upgrade
                        </Button>
                      ) : (
                        <Button 
                          size="sm" 
                          disabled={isLoading}
                          onClick={() => handleExportClick(option.id)}
                        >
                          Export
                        </Button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="mt-8">
              <div className="flex items-center gap-2 mb-3">
                <FileUp className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-medium">Cloud Backup</h2>
              </div>
              <div className="p-4 border rounded-lg bg-card">
                <p className="text-sm text-muted-foreground mb-4">
                  Securely backup your data to Google Cloud for easy access across devices
                </p>
                <Button
                  onClick={() => {
                    setCloudTab("backup");
                    setShowCloudDialog(true);
                  }}
                  disabled={!isPremium}
                  className="w-full sm:w-auto"
                >
                  Backup to Google Cloud
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="restore">
          <div className="space-y-6">
            <motion.div 
              className="border rounded-lg p-6 bg-card text-center"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {isPremium ? (
                <>
                  <div className="border-2 border-dashed border-primary/40 rounded-lg p-8 mb-4">
                    <FileUp className="h-12 w-12 text-primary/60 mx-auto mb-4" />
                    <h3 className="font-medium text-lg mb-2">Restore from backup</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Upload your backup file to restore all your financial data.
                    </p>
                    <Button
                      className="cursor-pointer"
                      onClick={() => document.getElementById('file-upload')?.click()}
                    >
                      Select Backup File
                    </Button>
                    <input
                      id="file-upload"
                      type="file"
                      accept=".json"
                      onChange={handleRestore}
                      className="hidden"
                    />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Warning: Restoring from a backup will replace all your current data.
                  </p>
                </>
              ) : (
                <div className="text-center py-6">
                  <Crown className="h-12 w-12 text-primary/60 mx-auto mb-4" />
                  <h3 className="font-medium text-lg mb-2">Premium Feature</h3>
                  <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
                    Data restoration is available exclusively for Premium users. Upgrade to secure and restore your financial data.
                  </p>
                  <Button onClick={() => navigate('/subscription-plans')}>
                    Upgrade to Premium
                  </Button>
                </div>
              )}
            </motion.div>
            
            <div className="mt-6">
              <div className="flex items-center gap-2 mb-3">
                <FileUp className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-medium">Cloud Restore</h2>
              </div>
              <div className="p-4 border rounded-lg bg-card">
                <p className="text-sm text-muted-foreground mb-4">
                  Restore your data from your last Google Cloud backup
                </p>
                <Button
                  onClick={() => {
                    setCloudTab("restore");
                    setShowCloudDialog(true);
                  }}
                  disabled={!isPremium}
                  className="w-full sm:w-auto"
                >
                  Restore from Google Cloud
                </Button>
              </div>
            </div>
            
            {!isPremium && (
              <StaticAd variant="banner" />
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Export Format Dialog */}
      <Dialog open={showExportDialog} onOpenChange={setShowExportDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Export Format</DialogTitle>
            <DialogDescription>
              Choose the format you want to export your data in
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <RadioGroup 
              value={exportFormat} 
              onValueChange={(value) => setExportFormat(value as 'csv' | 'pdf' | 'json')}
              className="space-y-3"
            >
              {exportType !== 'all' && (
                <>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="csv" id="csv" />
                    <label htmlFor="csv" className="text-sm font-medium flex items-center gap-2">
                      <FileType className="h-4 w-4" /> CSV (Spreadsheet)
                    </label>
                  </div>
                  
                  {(exportType === 'expenses' || exportType === 'budgets') && (
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="pdf" id="pdf" />
                      <label htmlFor="pdf" className="text-sm font-medium flex items-center gap-2">
                        <FileText className="h-4 w-4" /> PDF (Document)
                      </label>
                    </div>
                  )}
                </>
              )}
              
              {exportType === 'all' && (
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="json" id="json" />
                  <label htmlFor="json" className="text-sm font-medium flex items-center gap-2">
                    <FileJson className="h-4 w-4" /> JSON (Full Backup)
                  </label>
                </div>
              )}
            </RadioGroup>
          </div>
          
          <DialogFooter>
            <Button
              variant="secondary"
              onClick={() => setShowExportDialog(false)}
            >
              Cancel
            </Button>
            <Button 
              onClick={() => handleExport(exportType, exportFormat as 'csv' | 'pdf' | 'json')}
              disabled={isLoading}
            >
              {isLoading ? "Exporting..." : "Export"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cloud Backup/Restore Dialog */}
      <Dialog open={showCloudDialog} onOpenChange={setShowCloudDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Google Cloud Sync</DialogTitle>
            <DialogDescription>
              Securely backup and restore your financial data to Google Cloud
            </DialogDescription>
          </DialogHeader>
          
          <Tabs value={cloudTab} onValueChange={setCloudTab} className="w-full">
            <TabsList className="grid grid-cols-2 w-full mb-4">
              <TabsTrigger value="backup">Backup</TabsTrigger>
              <TabsTrigger value="restore">Restore</TabsTrigger>
            </TabsList>
            
            <TabsContent value="backup" className="mt-0">
              <div className="space-y-4">
                <div className="bg-muted/50 rounded-lg p-4 text-sm">
                  <p className="mb-2 font-medium">Backup will include:</p>
                  <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                    <li>All expense transactions</li>
                    <li>Budget categories and limits</li>
                    <li>Recurring expense schedules</li>
                    <li>Savings goals and progress</li>
                    <li>User settings and preferences</li>
                  </ul>
                </div>
                
                <p className="text-sm text-muted-foreground">
                  Your data will be securely encrypted and stored in your Google Drive account.
                </p>
              </div>
              
              <DialogFooter className="mt-6">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setShowCloudDialog(false)}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleCloudBackup} 
                  disabled={isBackingUp || !isPremium}
                >
                  {isBackingUp ? "Backing up..." : "Backup Now"}
                </Button>
              </DialogFooter>
            </TabsContent>
            
            <TabsContent value="restore" className="mt-0">
              <div className="space-y-4">
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4 text-sm">
                  <p className="font-medium text-amber-600 mb-2">Warning:</p>
                  <p className="text-muted-foreground">
                    Restoring from Google Cloud will replace all your current SpendWise data with 
                    the data from your latest cloud backup.
                  </p>
                </div>
                
                <p className="text-sm text-muted-foreground">
                  Choose which data you want to restore:
                </p>
                
                <div className="grid grid-cols-1 gap-2">
                  <div className="flex items-center space-x-2">
                    <input 
                      type="checkbox" 
                      id="restore-all" 
                      className="rounded text-primary focus:ring-primary"
                      checked
                      readOnly
                    />
                    <label htmlFor="restore-all" className="text-sm font-medium">
                      All data (recommended)
                    </label>
                  </div>
                </div>
              </div>
              
              <DialogFooter className="mt-6">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setShowCloudDialog(false)}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleCloudRestore} 
                  disabled={isRestoring || !isPremium}
                >
                  {isRestoring ? "Restoring..." : "Restore Now"}
                </Button>
              </DialogFooter>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ExportSettings;
