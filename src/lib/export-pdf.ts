import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export async function exportToPDF(
  containerElementId: string,
  filename = 'TDD_Report.pdf',
  onProgress?: (progress: string) => void
): Promise<void> {
  const container = document.getElementById(containerElementId);
  if (!container) {
    throw new Error(`Element with id ${containerElementId} not found`);
  }

  const slideElements = container.querySelectorAll('.slide-export-page');
  if (slideElements.length === 0) {
    throw new Error('No slide pages found to export');
  }

  // Ensure fonts (Inter & Manrope) are ready before rasterizing slides to prevent font substitution
  if (typeof document !== 'undefined' && document.fonts) {
    if (onProgress) {
      onProgress('Ensuring typography & fonts (Inter, Manrope) are loaded...');
    }
    try {
      await document.fonts.ready;
    } catch (e) {
      console.warn('Font loading check error:', e);
    }
  }

  // Standard A4 Portrait PDF (210mm x 297mm)
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const total = slideElements.length;

  for (let i = 0; i < total; i++) {
    if (onProgress) {
      onProgress(`Processing A4 portrait page ${i + 1} of ${total}...`);
    }

    const el = slideElements[i] as HTMLElement;

    // Small delay to allow complete DOM layout & image settle
    await new Promise((resolve) => setTimeout(resolve, 20));

    try {
      const canvas = await html2canvas(el, {
        scale: 1.6, // High-DPI crisp clarity
        useCORS: true,
        allowTaint: false,
        logging: false,
        backgroundColor: '#ffffff',
        width: 905,
        height: 1280,
        windowWidth: 905,
        windowHeight: 1280,
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.92);
      if (i > 0) {
        pdf.addPage('a4', 'portrait');
      }
      pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
    } catch (err) {
      console.warn(`Could not render slide ${i + 1}:`, err);
    }
  }

  if (onProgress) {
    onProgress('Saving A4 PDF document...');
  }

  pdf.save(filename);
}
