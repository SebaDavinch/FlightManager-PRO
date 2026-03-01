import html2canvas from 'html2canvas';

export interface ExportOptions {
  scale?: number;
  format?: 'png' | 'jpg';
  quality?: number;
  filename?: string;
}

/**
 * Конвертирует HTML элемент в изображение и скачивает его
 */
export async function exportToImage(
  element: HTMLElement,
  options: ExportOptions = {}
): Promise<void> {
  const {
    scale = 2,
    format = 'png',
    quality = 0.95,
    filename = 'certificate'
  } = options;

  try {
    // Генерируем canvas из HTML элемента
    const canvas = await html2canvas(element, {
      scale,
      backgroundColor: '#ffffff',
      logging: false,
      useCORS: true,
      allowTaint: true,
      windowWidth: element.scrollWidth,
      windowHeight: element.scrollHeight,
    });

    // Конвертируем canvas в data URL
    const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
    const dataURL = canvas.toDataURL(mimeType, quality);

    // Создаем ссылку для скачивания
    const link = document.createElement('a');
    link.href = dataURL;
    link.download = `${filename}.${format}`;
    
    // Программно кликаем на ссылку
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    return Promise.resolve();
  } catch (error) {
    console.error('Failed to export image:', error);
    throw error;
  }
}

/**
 * Генерирует preview изображения без скачивания
 */
export async function generatePreview(
  element: HTMLElement,
  scale: number = 1
): Promise<string> {
  try {
    const canvas = await html2canvas(element, {
      scale,
      backgroundColor: '#ffffff',
      logging: false,
      useCORS: true,
      allowTaint: true,
    });

    return canvas.toDataURL('image/png');
  } catch (error) {
    console.error('Failed to generate preview:', error);
    throw error;
  }
}

/**
 * Копирует изображение в буфер обмена
 */
export async function copyToClipboard(element: HTMLElement): Promise<void> {
  try {
    const canvas = await html2canvas(element, {
      scale: 2,
      backgroundColor: '#ffffff',
      logging: false,
      useCORS: true,
      allowTaint: true,
    });

    // Конвертируем canvas в blob
    return new Promise((resolve, reject) => {
      canvas.toBlob(async (blob) => {
        if (!blob) {
          reject(new Error('Failed to create blob'));
          return;
        }

        try {
          await navigator.clipboard.write([
            new ClipboardItem({
              'image/png': blob
            })
          ]);
          resolve();
        } catch (err) {
          reject(err);
        }
      }, 'image/png');
    });
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    throw error;
  }
}

/**
 * Делится изображением через Web Share API
 */
export async function shareImage(
  element: HTMLElement,
  options: { title?: string; text?: string; filename?: string } = {}
): Promise<void> {
  const { title = 'Certificate', text = 'Check out my certificate!', filename = 'certificate.png' } = options;

  try {
    const canvas = await html2canvas(element, {
      scale: 2,
      backgroundColor: '#ffffff',
      logging: false,
      useCORS: true,
      allowTaint: true,
    });

    // Конвертируем canvas в blob
    return new Promise((resolve, reject) => {
      canvas.toBlob(async (blob) => {
        if (!blob) {
          reject(new Error('Failed to create blob'));
          return;
        }

        try {
          const file = new File([blob], filename, { type: 'image/png' });
          
          if (navigator.share && navigator.canShare({ files: [file] })) {
            await navigator.share({
              title,
              text,
              files: [file]
            });
            resolve();
          } else {
            // Fallback: просто скачиваем
            const dataURL = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.href = dataURL;
            link.download = filename;
            link.click();
            resolve();
          }
        } catch (err) {
          reject(err);
        }
      }, 'image/png');
    });
  } catch (error) {
    console.error('Failed to share image:', error);
    throw error;
  }
}

/**
 * Печатает сертификат
 */
export async function printCertificate(element: HTMLElement): Promise<void> {
  try {
    const canvas = await html2canvas(element, {
      scale: 3, // Высокое качество для печати
      backgroundColor: '#ffffff',
      logging: false,
      useCORS: true,
      allowTaint: true,
    });

    const dataURL = canvas.toDataURL('image/png');
    
    // Создаем новое окно для печати
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      throw new Error('Failed to open print window');
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Print Certificate</title>
          <style>
            @media print {
              @page {
                size: landscape;
                margin: 0;
              }
              body {
                margin: 0;
                padding: 0;
              }
              img {
                width: 100%;
                height: auto;
                display: block;
              }
            }
            body {
              margin: 0;
              padding: 20px;
              display: flex;
              justify-content: center;
              align-items: center;
              min-height: 100vh;
            }
            img {
              max-width: 100%;
              height: auto;
            }
          </style>
        </head>
        <body>
          <img src="${dataURL}" alt="Certificate" />
          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
                window.onafterprint = function() {
                  window.close();
                };
              }, 500);
            };
          </script>
        </body>
      </html>
    `);
    
    printWindow.document.close();
  } catch (error) {
    console.error('Failed to print certificate:', error);
    throw error;
  }
}

/**
 * Сохраняет сертификат в localStorage для последующего использования
 */
export async function saveCertificateToStorage(
  element: HTMLElement,
  key: string = 'last_certificate'
): Promise<void> {
  try {
    const dataURL = await generatePreview(element, 1);
    localStorage.setItem(key, dataURL);
  } catch (error) {
    console.error('Failed to save certificate to storage:', error);
    throw error;
  }
}

/**
 * Загружает сертификат из localStorage
 */
export function loadCertificateFromStorage(key: string = 'last_certificate'): string | null {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    console.error('Failed to load certificate from storage:', error);
    return null;
  }
}
