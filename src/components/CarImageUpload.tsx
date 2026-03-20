import React, { useCallback, useState } from "react";
import { Upload, Camera, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CarImageUploadProps {
  onImageSelected: (base64: string, preview: string) => void;
  isAnalyzing: boolean;
  previewUrl: string | null;
  onClear: () => void;
}

const CarImageUpload: React.FC<CarImageUploadProps> = ({
  onImageSelected,
  isAnalyzing,
  previewUrl,
  onClear,
}) => {
  const [isDragging, setIsDragging] = useState(false);

  const processFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        const base64 = dataUrl.split(",")[1];
        onImageSelected(base64, dataUrl);
      };
      reader.readAsDataURL(file);
    },
    [onImageSelected]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  if (previewUrl) {
    return (
      <div className="relative group rounded-lg overflow-hidden border border-border shadow-md">
        <img
          src={previewUrl}
          alt="Car to analyze"
          className="w-full h-72 object-cover"
        />
        {isAnalyzing && (
          <div className="absolute inset-0 bg-foreground/10 backdrop-blur-[2px]">
            <div className="absolute inset-x-0 h-1 bg-primary/80 animate-scan-line rounded-full" />
          </div>
        )}
        {!isAnalyzing && (
          <button
            onClick={onClear}
            className="absolute top-3 right-3 p-1.5 rounded-full bg-foreground/60 text-background opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-foreground/80 active:scale-95"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`relative flex flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed p-12 transition-all duration-200 cursor-pointer ${
        isDragging
          ? "border-primary bg-primary/5 scale-[1.01]"
          : "border-border hover:border-primary/50 hover:bg-muted/50"
      }`}
      onClick={() => document.getElementById("car-image-input")?.click()}
    >
      <div className="flex items-center justify-center w-14 h-14 rounded-full bg-primary/10">
        <Camera className="w-7 h-7 text-primary" />
      </div>
      <div className="text-center">
        <p className="font-display font-semibold text-foreground">
          Drop a car image here
        </p>
        <p className="text-sm text-muted-foreground mt-1">
          or click to browse · JPG, PNG up to 10MB
        </p>
      </div>
      <Button variant="outline" size="sm" className="mt-2" type="button">
        <Upload className="w-4 h-4 mr-2" />
        Choose File
      </Button>
      <input
        id="car-image-input"
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileInput}
      />
    </div>
  );
};

export default CarImageUpload;
