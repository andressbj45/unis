import React, { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Upload, FileSpreadsheet, FileText, Users } from "lucide-react";

export default function FileUploadZone({ onFileUpload, isProcessing }) {
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileUpload(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      onFileUpload(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  return (
    <div className="p-8">
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        onChange={handleFileSelect}
        className="hidden"
      />
      
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className="border-2 border-dashed border-slate-300 rounded-xl p-12 text-center hover:border-slate-400 transition-colors cursor-pointer"
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="space-y-6">
          <div className="w-20 h-20 mx-auto bg-slate-100 rounded-full flex items-center justify-center">
            {isProcessing ? (
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600"></div>
            ) : (
              <FileSpreadsheet className="w-10 h-10 text-slate-600" />
            )}
          </div>
          
          <div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              {isProcessing ? 'Processing File...' : 'Upload Bulk Order File'}
            </h3>
            <p className="text-slate-600 mb-4">
              Drag and drop your Excel or CSV file here, or click to browse
            </p>
            
            {!isProcessing && (
              <Button className="bg-slate-600 hover:bg-slate-700">
                <Upload className="w-4 h-4 mr-2" />
                Choose File
              </Button>
            )}
          </div>
          
          <div className="flex justify-center space-x-8 text-sm text-slate-500">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4" />
              <span>.xlsx</span>
            </div>
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              <span>.csv</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>Multiple employees</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}