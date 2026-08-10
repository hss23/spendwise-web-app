
import React, { useState } from 'react';
import { Download, FileType, Save, Upload, FileText, CloudUpload, CloudDownload, FileJson } from 'lucide-react';
import { toast } from 'sonner';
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
} from '../services/ExportService';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { hasPremiumAccess } from '../services/SubscriptionService';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';

const ExportOptionsMenu: React.FC = () => {
  const [showCloudDialog, setShowCloudDialog] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [cloudTab, setCloudTab] = useState<string>("backup");
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [exportType, setExportType] = useState<string>('expenses');
  const [exportFormat, setExportFormat] = useState<'csv' | 'pdf' | 'json'>('csv');
  const isPremium = hasPremiumAccess();

  // Function to handle restore from backup
  const handleRestore = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const backupJson = event.target?.result as string;
          restoreFromBackup(backupJson);
          toast.success('Backup restored successfully');
          // Reload the page to reflect restored data
          setTimeout(() => window.location.reload(), 1500);
        } catch (error) {
          console.error('Error restoring backup:', error);
          toast.error('Failed to restore backup');
        }
      };
      reader.readAsText(file);
    };
    
    input.click();
  };

  const handleExport = async () => {
    try {
      if (exportFormat === 'csv') {
        switch (exportType) {
          case 'expenses':
            await exportExpensesToCSV();
            toast.success('Expenses exported successfully');
            break;
          case 'budgets':
            await exportBudgetsToCSV();
            toast.success('Budgets exported successfully');
            break;
          case 'recurring':
            await exportRecurringExpensesToCSV();
            toast.success('Recurring expenses exported successfully');
            break;
          case 'goals':
            await exportSavingsGoalsToCSV();
            toast.success('Savings goals exported successfully');
            break;
          default:
            throw new Error(`No ${exportType} to export`);
        }
      } else if (exportFormat === 'pdf') {
        switch (exportType) {
          case 'expenses':
            await exportExpensesToPDF();
            toast.success('Expenses exported as PDF successfully');
            break;
          case 'budgets':
            await exportBudgetsToPDF();
            toast.success('Budgets exported as PDF successfully');
            break;
          default:
            throw new Error(`PDF export not available for ${exportType}`);
        }
      } else if (exportFormat === 'json') {
        if (exportType === 'all') {
          await downloadBackup();
          toast.success('Full backup created successfully');
        } else {
          throw new Error('JSON export only available for full backup');
        }
      }
      setShowExportDialog(false);
    } catch (error: any) {
      console.error(`Error exporting:`, error);
      toast.error(error.message || 'Export failed');
    }
  };

  const showExportOptions = (type: string) => {
    setExportType(type);
    setExportFormat('csv'); // Default to CSV
    setShowExportDialog(true);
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

  return (
    <>
      <div className="flex flex-col space-y-1 w-full">
        <div className="mb-1 px-2 text-xs font-medium text-muted-foreground">
          Export Data
        </div>
        <Button 
          variant="ghost" 
          className="w-full justify-start text-left px-2" 
          size="sm"
          onClick={() => showExportOptions('expenses')}
        >
          <FileType className="h-4 w-4 mr-2" />
          Export Expenses
        </Button>
        
        <Button 
          variant="ghost" 
          className="w-full justify-start text-left px-2" 
          size="sm"
          onClick={() => showExportOptions('budgets')}
        >
          <FileType className="h-4 w-4 mr-2" />
          Export Budgets
        </Button>
        
        <Button 
          variant="ghost" 
          className="w-full justify-start text-left px-2" 
          size="sm"
          onClick={() => showExportOptions('recurring')}
        >
          <FileType className="h-4 w-4 mr-2" />
          Export Recurring Expenses
        </Button>
        
        <Button 
          variant="ghost" 
          className="w-full justify-start text-left px-2" 
          size="sm"
          onClick={() => showExportOptions('goals')}
        >
          <FileType className="h-4 w-4 mr-2" />
          Export Savings Goals
        </Button>
        
        <Separator className="my-2" />
        
        <div className="mb-1 px-2 text-xs font-medium text-muted-foreground">
          Backup & Restore
        </div>
        <Button 
          variant="ghost" 
          className="w-full justify-start text-left px-2" 
          size="sm"
          onClick={() => showExportOptions('all')}
        >
          <FileJson className="h-4 w-4 mr-2" />
          Create Full Backup
        </Button>
        
        <Button 
          variant="ghost" 
          className="w-full justify-start text-left px-2" 
          size="sm"
          onClick={handleRestore}
        >
          <Upload className="h-4 w-4 mr-2" />
          Restore from Backup
        </Button>

        <Separator className="my-2" />
        
        <div className="mb-1 px-2 text-xs font-medium text-muted-foreground">
          Cloud Backup
        </div>
        <Button 
          variant="ghost" 
          className="w-full justify-start text-left px-2" 
          size="sm"
          onClick={() => {
            setCloudTab("backup");
            setShowCloudDialog(true);
          }}
        >
          <CloudUpload className="h-4 w-4 mr-2" />
          Backup to Google Cloud
        </Button>
        
        <Button 
          variant="ghost" 
          className="w-full justify-start text-left px-2" 
          size="sm"
          onClick={() => {
            setCloudTab("restore");
            setShowCloudDialog(true);
          }}
        >
          <CloudDownload className="h-4 w-4 mr-2" />
          Restore from Google Cloud
        </Button>
      </div>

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
                    <RadioGroupItem value="csv" id="csv-option" />
                    <label htmlFor="csv-option" className="text-sm font-medium flex items-center gap-2">
                      <FileType className="h-4 w-4" /> CSV (Spreadsheet)
                    </label>
                  </div>
                  
                  {(exportType === 'expenses' || exportType === 'budgets') && (
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="pdf" id="pdf-option" />
                      <label htmlFor="pdf-option" className="text-sm font-medium flex items-center gap-2">
                        <FileText className="h-4 w-4" /> PDF (Document)
                      </label>
                    </div>
                  )}
                </>
              )}
              
              {exportType === 'all' && (
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="json" id="json-option" />
                  <label htmlFor="json-option" className="text-sm font-medium flex items-center gap-2">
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
            <Button onClick={handleExport}>
              Export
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
    </>
  );
};

export default ExportOptionsMenu;
