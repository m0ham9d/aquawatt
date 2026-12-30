import { useRef, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { sanitizeLogoDataUrl } from '../../utils/security';

const ALLOWED_LOGO_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']);

interface ReportLogoFieldProps {
  safeLogoUrl: string | null;
  onChangeLogo: (dataUrl: string | null) => void;
}

export function ReportLogoField({ safeLogoUrl, onChangeLogo }: ReportLogoFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [logoError, setLogoError] = useState<string | null>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!ALLOWED_LOGO_TYPES.has(file.type)) {
      setLogoError('Use PNG, JPG, WebP, or SVG format.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setLogoError('Logo file must be 2 MB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const safeUrl = sanitizeLogoDataUrl(reader.result);
        if (safeUrl) {
          setLogoError(null);
          onChangeLogo(safeUrl);
        } else {
          setLogoError('Logo rejected by safety check.');
        }
      }
    };
    reader.onerror = () => setLogoError('Could not read the selected image.');
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/svg+xml,image/webp"
        onChange={handleLogoUpload}
        className="hidden"
      />
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 h-10 rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#0B1120] hover:border-[#F97316] text-xs font-semibold text-[#334155] dark:text-slate-200 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5 text-[#F97316]" />
          <span>Upload EPC Logo</span>
        </button>
        {safeLogoUrl && (
          <button
            type="button"
            onClick={() => {
              setLogoError(null);
              onChangeLogo(null);
            }}
            aria-label="Remove uploaded logo"
            className="w-10 h-10 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-500 flex items-center justify-center hover:bg-rose-500/20 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
      {logoError && (
        <p role="alert" className="mt-1.5 text-[11px] font-medium text-rose-600 dark:text-rose-400">
          {logoError}
        </p>
      )}
    </div>
  );
}
