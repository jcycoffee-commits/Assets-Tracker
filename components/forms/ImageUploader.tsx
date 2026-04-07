
import React, { useState, useRef } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { CloseIcon } from '../icons/CloseIcon';
import { UploadIcon } from '../icons/UploadIcon';
import { MAX_IMAGE_UPLOAD_SIZE_KB, ITEM_ICON_SIZE_LG } from '../../constants';
import { useNotification } from '../../contexts/NotificationContext';

interface ImageUploaderProps {
  onImageUploaded: (base64: string | null) => void;
  currentImageUrl?: string | null; // To display existing image or preview
  itemSymbolPreview?: string;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUploaded, currentImageUrl, itemSymbolPreview }) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentImageUrl || null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { addNotification } = useNotification();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setError(null);
      if (file.size > MAX_IMAGE_UPLOAD_SIZE_KB * 1024) {
        setError(`Image is too large. Max size: ${MAX_IMAGE_UPLOAD_SIZE_KB}KB.`);
        addNotification(`Image is too large. Max size: ${MAX_IMAGE_UPLOAD_SIZE_KB}KB.`, 'error');
        if (fileInputRef.current) fileInputRef.current.value = ""; // Reset file input
        return;
      }
      if (!file.type.startsWith('image/')) {
        setError('Invalid file type. Please select an image.');
        addNotification('Invalid file type. Please select an image.', 'error');
         if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setPreviewUrl(base64String);
        onImageUploaded(base64String);
      };
      reader.onerror = () => {
        setError('Failed to read file.');
        addNotification('Failed to read file.', 'error');
      }
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setPreviewUrl(null);
    onImageUploaded(null); // Signal removal
    if (fileInputRef.current) {
      fileInputRef.current.value = ""; // Reset the file input
    }
  };

  return (
    <div className="my-3">
      <label htmlFor="imageUpload" className="block text-xs font-medium text-text_muted mb-1.5">
        Upload custom image for {itemSymbolPreview || 'item'}: (Max {MAX_IMAGE_UPLOAD_SIZE_KB}KB)
      </label>
      <div className="flex items-center gap-3 p-2 bg-primary rounded-md border border-border_main">
        {previewUrl ? (
          <div className="relative">
            <img src={previewUrl} alt="Preview" className={`${ITEM_ICON_SIZE_LG} h-auto object-contain rounded border border-border_main`} />
            <Button
              variant="danger" size="sm"
              onClick={handleRemoveImage}
              className="absolute -top-2 -right-2 p-1 w-6 h-6 rounded-full leading-none"
              aria-label="Remove image"
            >
              <CloseIcon className="w-3 h-3" />
            </Button>
          </div>
        ) : (
           <div className={`${ITEM_ICON_SIZE_LG} flex items-center justify-center bg-card_bg border-2 border-dashed border-border_input rounded text-text_muted`}>
             <UploadIcon className="w-5 h-5" />
           </div>
        )}
        <Input
          type="file"
          id="imageUpload"
          accept="image/*"
          onChange={handleFileChange}
          ref={fileInputRef}
          wrapperClassName="mb-0 flex-grow"
          className="text-xs p-1"
        />
      </div>
      {error && <p className="mt-1 text-xs text-accent_coral">{error}</p>}
    </div>
  );
};
