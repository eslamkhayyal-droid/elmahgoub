import { useRef, useState } from "react";
import { toast } from "sonner";
import { Trash, UploadSimple } from "@phosphor-icons/react";
import { uploadMedia } from "@/lib/admin";
import { MediaImage } from "@/components/site/MediaImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ImagePicker({
  value,
  onChange,
  hint,
  folder = "branding",
}: {
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  folder?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const path = await uploadMedia(file, folder);
      onChange(path);
      toast.success("تم رفع الصورة، اضغط حفظ لتثبيت التغيير");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <MediaImage
          src={value || null}
          alt="معاينة"
          className="size-16 rounded-md border border-border object-contain bg-background"
          fallbackLabel="؟"
        />
        <div className="flex flex-wrap gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            <UploadSimple className="size-4" />
            {busy ? "جارٍ الرفع..." : "رفع صورة"}
          </Button>
          {value ? (
            <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
              <Trash className="size-4" />
              إزالة
            </Button>
          ) : null}
        </div>
      </div>
      <Input
        dir="ltr"
        placeholder="أو الصق رابط الصورة"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
