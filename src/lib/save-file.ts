export const XLSX_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

/** Phones and tablets that can hand a file to a messenger: share sheet instead of a download. */
function canShareFile(file: File): boolean {
  return (
    typeof navigator !== "undefined" &&
    !!navigator.canShare?.({ files: [file] }) &&
    window.matchMedia("(pointer: coarse)").matches
  );
}

/** Whether `saveFile` will open the share sheet (touch devices that can share files). */
export function sharesFiles(): boolean {
  return window.matchMedia("(pointer: coarse)").matches && !!navigator.canShare;
}

/** Shares the file to a messenger on a phone, downloads it on a computer. */
export async function saveFile(blob: Blob, name: string, title: string): Promise<void> {
  const file = new File([blob], name, { type: blob.type || XLSX_TYPE });
  if (canShareFile(file)) {
    try {
      await navigator.share({ files: [file], title });
      return;
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return; // closed the share sheet
    }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}
