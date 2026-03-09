import { Download } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';

export function LogoDownload() {
  const downloadLogo = (size: number, fileName: string) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = size;
    canvas.height = size;

    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, '#3b82f6'); // blue-500
    gradient.addColorStop(1, '#06b6d4'); // cyan-500
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);

    // Draw plane icon (simplified)
    ctx.fillStyle = 'white';
    const scale = size / 100;
    
    // Plane body
    ctx.beginPath();
    ctx.moveTo(50 * scale, 20 * scale);
    ctx.lineTo(60 * scale, 40 * scale);
    ctx.lineTo(80 * scale, 35 * scale);
    ctx.lineTo(80 * scale, 45 * scale);
    ctx.lineTo(60 * scale, 50 * scale);
    ctx.lineTo(60 * scale, 70 * scale);
    ctx.lineTo(70 * scale, 75 * scale);
    ctx.lineTo(70 * scale, 85 * scale);
    ctx.lineTo(50 * scale, 80 * scale);
    ctx.lineTo(30 * scale, 85 * scale);
    ctx.lineTo(30 * scale, 75 * scale);
    ctx.lineTo(40 * scale, 70 * scale);
    ctx.lineTo(40 * scale, 50 * scale);
    ctx.lineTo(20 * scale, 45 * scale);
    ctx.lineTo(20 * scale, 35 * scale);
    ctx.lineTo(40 * scale, 40 * scale);
    ctx.closePath();
    ctx.fill();

    // Download
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(url);
    });
  };

  const downloadSVGLogo = () => {
    const svg = `
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#3b82f6;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#06b6d4;stop-opacity:1" />
    </linearGradient>
    <filter id="glow">
      <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
      <feMerge>
        <feMergeNode in="coloredBlur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
  
  <!-- Background with rounded corners -->
  <rect width="512" height="512" rx="90" fill="url(#bgGradient)"/>
  
  <!-- Plane Icon -->
  <g transform="translate(256, 256)" filter="url(#glow)">
    <!-- Main fuselage -->
    <path d="M 0,-120 L 20,-20 L 120,-40 L 120,0 L 20,20 L 20,100 L 50,120 L 50,140 L 0,130 L -50,140 L -50,120 L -20,100 L -20,20 L -120,0 L -120,-40 L -20,-20 Z" 
          fill="white" opacity="0.95"/>
    
    <!-- Cockpit detail -->
    <circle cx="0" cy="-100" r="15" fill="rgba(59, 130, 246, 0.3)"/>
    
    <!-- Wing highlights -->
    <path d="M 20,-20 L 90,-35 L 90,-30 L 25,-18 Z" fill="rgba(255,255,255,0.3)"/>
    <path d="M -20,-20 L -90,-35 L -90,-30 L -25,-18 Z" fill="rgba(255,255,255,0.3)"/>
  </g>
</svg>
    `.trim();

    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'flight-manager-logo.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0d14] to-[#0f1420] p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Flight Manager: PRO</h1>
          <p className="text-gray-400">Скачай логотип для Discord</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Preview */}
          <Card className="bg-gradient-to-br from-[#141927] to-[#0f1420] border-[#1a1f2e] p-8">
            <h3 className="text-xl font-bold text-white mb-4">Превью логотипа</h3>
            <div className="flex items-center justify-center">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-cyan-600 blur-xl opacity-50 group-hover:opacity-75 transition-opacity"></div>
                <svg
                  width="256"
                  height="256"
                  viewBox="0 0 512 512"
                  className="relative rounded-[45px]"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <linearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" style={{ stopColor: '#3b82f6', stopOpacity: 1 }} />
                      <stop offset="100%" style={{ stopColor: '#06b6d4', stopOpacity: 1 }} />
                    </linearGradient>
                    <filter id="glow">
                      <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                      <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  <rect width="512" height="512" rx="90" fill="url(#bgGradient)" />

                  <g transform="translate(256, 256)" filter="url(#glow)">
                    <path
                      d="M 0,-120 L 20,-20 L 120,-40 L 120,0 L 20,20 L 20,100 L 50,120 L 50,140 L 0,130 L -50,140 L -50,120 L -20,100 L -20,20 L -120,0 L -120,-40 L -20,-20 Z"
                      fill="white"
                      opacity="0.95"
                    />
                    <circle cx="0" cy="-100" r="15" fill="rgba(59, 130, 246, 0.3)" />
                    <path d="M 20,-20 L 90,-35 L 90,-30 L 25,-18 Z" fill="rgba(255,255,255,0.3)" />
                    <path d="M -20,-20 L -90,-35 L -90,-30 L -25,-18 Z" fill="rgba(255,255,255,0.3)" />
                  </g>
                </svg>
              </div>
            </div>
          </Card>

          {/* Downloads */}
          <Card className="bg-gradient-to-br from-[#141927] to-[#0f1420] border-[#1a1f2e] p-8">
            <h3 className="text-xl font-bold text-white mb-4">Скачать</h3>
            <div className="space-y-3">
              <Button
                onClick={() => downloadLogo(512, 'flight-manager-512.png')}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
              >
                <Download className="w-4 h-4 mr-2" />
                PNG 512x512 (для Discord)
              </Button>
              <Button
                onClick={() => downloadLogo(1024, 'flight-manager-1024.png')}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
              >
                <Download className="w-4 h-4 mr-2" />
                PNG 1024x1024 (HD)
              </Button>
              <Button
                onClick={downloadSVGLogo}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700"
              >
                <Download className="w-4 h-4 mr-2" />
                SVG (вектор)
              </Button>
            </div>

            <div className="mt-6 p-4 bg-cyan-500/10 border border-cyan-500/30 rounded-lg">
              <p className="text-sm text-cyan-400 font-medium mb-2">💡 Рекомендации:</p>
              <ul className="text-xs text-gray-400 space-y-1">
                <li>• Discord сервер: 512x512 PNG</li>
                <li>• Аватар профиля: 1024x1024 PNG</li>
                <li>• Для печати: SVG (масштабируется)</li>
              </ul>
            </div>
          </Card>
        </div>

        {/* Variations */}
        <Card className="bg-gradient-to-br from-[#141927] to-[#0f1420] border-[#1a1f2e] p-8">
          <h3 className="text-xl font-bold text-white mb-4">Варианты логотипа</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { size: 64, label: '64px' },
              { size: 128, label: '128px' },
              { size: 256, label: '256px' },
              { size: 512, label: '512px' },
            ].map((item) => (
              <div key={item.size} className="text-center">
                <div className="bg-[#0a0d14] rounded-xl p-4 mb-2 flex items-center justify-center">
                  <svg
                    width={item.size / 4}
                    height={item.size / 4}
                    viewBox="0 0 512 512"
                    className="rounded-lg"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <defs>
                      <linearGradient id={`bg${item.size}`} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style={{ stopColor: '#3b82f6', stopOpacity: 1 }} />
                        <stop offset="100%" style={{ stopColor: '#06b6d4', stopOpacity: 1 }} />
                      </linearGradient>
                    </defs>
                    <rect width="512" height="512" rx="90" fill={`url(#bg${item.size})`} />
                    <g transform="translate(256, 256)">
                      <path
                        d="M 0,-120 L 20,-20 L 120,-40 L 120,0 L 20,20 L 20,100 L 50,120 L 50,140 L 0,130 L -50,140 L -50,120 L -20,100 L -20,20 L -120,0 L -120,-40 L -20,-20 Z"
                        fill="white"
                        opacity="0.95"
                      />
                    </g>
                  </svg>
                </div>
                <p className="text-xs text-gray-400">{item.label}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
