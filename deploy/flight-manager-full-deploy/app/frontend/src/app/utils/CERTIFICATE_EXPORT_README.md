# Certificate Export System - Документация

## Обзор

Автоматическая система конвертации HTML-сертификатов в изображения с поддержкой множества форматов экспорта.

## Возможности

### 📥 Экспорт изображений
- **PNG** - Lossless формат с прозрачностью (scale: 2x)
- **JPG** - Compressed формат, меньший размер файла (quality: 95%)

### 📋 Дополнительные функции
- **Copy to Clipboard** - Копирование изображения в буфер обмена
- **Share** - Web Share API для шаринга в соц. сети
- **Print** - Печать сертификата в высоком качестве (scale: 3x)
- **Save to Storage** - Сохранение в localStorage для кэширования

## API Reference

### `exportToImage(element, options)`

Конвертирует HTML элемент в изображение и автоматически скачивает.

```typescript
import { exportToImage } from '../utils/certificateExporter';

await exportToImage(certificateRef.current, {
  scale: 2,              // Масштаб (1-4, default: 2)
  format: 'png',         // 'png' | 'jpg' (default: 'png')
  quality: 0.95,         // Качество JPG (0-1, default: 0.95)
  filename: 'certificate' // Имя файла без расширения
});
```

**Параметры:**
- `element: HTMLElement` - DOM элемент для конвертации
- `options: ExportOptions` - Опции экспорта

**Возвращает:** `Promise<void>`

---

### `copyToClipboard(element)`

Копирует изображение элемента в буфер обмена.

```typescript
import { copyToClipboard } from '../utils/certificateExporter';

await copyToClipboard(certificateRef.current);
```

**Параметры:**
- `element: HTMLElement` - DOM элемент для конвертации

**Возвращает:** `Promise<void>`

**Примечание:** Требует HTTPS и permissions для clipboard API

---

### `shareImage(element, options)`

Делится изображением через Web Share API.

```typescript
import { shareImage } from '../utils/certificateExporter';

await shareImage(certificateRef.current, {
  title: 'My Certificate',
  text: 'Check out my achievement!',
  filename: 'certificate.png'
});
```

**Параметры:**
- `element: HTMLElement` - DOM элемент
- `options: ShareOptions` - Опции шаринга
  - `title?: string` - Заголовок
  - `text?: string` - Текст сообщения
  - `filename?: string` - Имя файла

**Возвращает:** `Promise<void>`

**Fallback:** Если Web Share API не поддерживается, файл скачивается автоматически

---

### `printCertificate(element)`

Открывает диалог печати с оптимизированным layout.

```typescript
import { printCertificate } from '../utils/certificateExporter';

await printCertificate(certificateRef.current);
```

**Параметры:**
- `element: HTMLElement` - DOM элемент

**Возвращает:** `Promise<void>`

**Особенности:**
- Scale 3x для высокого качества печати
- Landscape ориентация
- Автоматическое закрытие окна после печати

---

### `generatePreview(element, scale)`

Генерирует preview изображения без скачивания.

```typescript
import { generatePreview } from '../utils/certificateExporter';

const dataURL = await generatePreview(certificateRef.current, 1);
// Используйте dataURL для preview в <img src={dataURL} />
```

**Параметры:**
- `element: HTMLElement` - DOM элемент
- `scale: number` - Масштаб (default: 1)

**Возвращает:** `Promise<string>` - Data URL изображения

---

### `saveCertificateToStorage(element, key)`

Сохраняет сертификат в localStorage.

```typescript
import { saveCertificateToStorage } from '../utils/certificateExporter';

await saveCertificateToStorage(certificateRef.current, 'my_certificate');
```

**Параметры:**
- `element: HTMLElement` - DOM элемент
- `key: string` - Ключ localStorage (default: 'last_certificate')

**Возвращает:** `Promise<void>`

---

### `loadCertificateFromStorage(key)`

Загружает сертификат из localStorage.

```typescript
import { loadCertificateFromStorage } from '../utils/certificateExporter';

const dataURL = loadCertificateFromStorage('my_certificate');
if (dataURL) {
  // Используйте dataURL
}
```

**Параметры:**
- `key: string` - Ключ localStorage (default: 'last_certificate')

**Возвращает:** `string | null` - Data URL или null

---

## Примеры использования

### Базовый экспорт в PNG

```typescript
const handleDownload = async () => {
  if (!certificateRef.current) return;
  
  try {
    await exportToImage(certificateRef.current, {
      scale: 2,
      format: 'png',
      filename: 'My_Certificate'
    });
    toast.success('Certificate downloaded!');
  } catch (error) {
    toast.error('Failed to download');
  }
};
```

### Экспорт с выбором формата

```typescript
const handleDownload = async (format: 'png' | 'jpg') => {
  await exportToImage(certificateRef.current, {
    scale: 2,
    format,
    quality: format === 'jpg' ? 0.95 : 1,
    filename: `Certificate_${Date.now()}`
  });
};

// Использование
<Button onClick={() => handleDownload('png')}>Download PNG</Button>
<Button onClick={() => handleDownload('jpg')}>Download JPG</Button>
```

### Копирование в буфер обмена

```typescript
const [copied, setCopied] = useState(false);

const handleCopy = async () => {
  try {
    await copyToClipboard(certificateRef.current);
    setCopied(true);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  } catch (error) {
    toast.error('Failed to copy');
  }
};

return (
  <Button onClick={handleCopy}>
    {copied ? <Check /> : <Copy />}
    {copied ? 'Copied!' : 'Copy'}
  </Button>
);
```

### Полный пример с всеми функциями

```typescript
import { 
  exportToImage, 
  copyToClipboard, 
  shareImage, 
  printCertificate 
} from '../utils/certificateExporter';

export function CertificateViewer() {
  const certificateRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async (format: 'png' | 'jpg') => {
    if (!certificateRef.current) return;
    try {
      setIsDownloading(true);
      await exportToImage(certificateRef.current, { format });
      toast.success('Downloaded!');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleCopy = async () => {
    await copyToClipboard(certificateRef.current!);
    toast.success('Copied!');
  };

  const handleShare = async () => {
    await shareImage(certificateRef.current!, {
      title: 'My Certificate',
      text: 'Check this out!'
    });
  };

  const handlePrint = async () => {
    await printCertificate(certificateRef.current!);
  };

  return (
    <div>
      <div ref={certificateRef}>
        {/* Ваш сертификат */}
      </div>
      
      <Button onClick={() => handleDownload('png')}>PNG</Button>
      <Button onClick={() => handleDownload('jpg')}>JPG</Button>
      <Button onClick={handleCopy}>Copy</Button>
      <Button onClick={handleShare}>Share</Button>
      <Button onClick={handlePrint}>Print</Button>
    </div>
  );
}
```

## Технические детали

### html2canvas

Система использует `html2canvas` для конвертации DOM в canvas.

**Настройки по умолчанию:**
```typescript
{
  scale: 2,                // 2x resolution
  backgroundColor: '#ffffff',
  logging: false,          // Disable console logs
  useCORS: true,          // Enable CORS images
  allowTaint: true,       // Allow cross-origin images
  windowWidth: element.scrollWidth,
  windowHeight: element.scrollHeight
}
```

### Размеры и качество

| Format | Scale | Size (approx) | Quality |
|--------|-------|---------------|---------|
| PNG    | 1x    | ~500 KB       | Good    |
| PNG    | 2x    | ~1.5 MB       | High    |
| PNG    | 3x    | ~3 MB         | Print   |
| JPG    | 2x    | ~200 KB       | High    |

### Browser Support

- **PNG Export:** ✅ Все современные браузеры
- **JPG Export:** ✅ Все современные браузеры
- **Clipboard:** ⚠️ Chrome 76+, Edge 79+, Safari 13.1+ (HTTPS required)
- **Web Share:** ⚠️ Chrome 89+, Safari 14+, Edge 93+ (Mobile preferred)
- **Print:** ✅ Все браузеры

## Troubleshooting

### Изображения не загружаются

**Проблема:** CORS ошибки при использовании внешних изображений

**Решение:**
```typescript
{
  useCORS: true,
  allowTaint: true
}
```

Или используйте proxy для изображений.

### Низкое качество

**Проблема:** Размытый экспорт

**Решение:** Увеличьте `scale`:
```typescript
{ scale: 3 } // Для печати
```

### Clipboard не работает

**Проблема:** Permission denied

**Решение:**
- Используйте HTTPS
- Проверьте permissions
- Fallback на скачивание

```typescript
try {
  await copyToClipboard(element);
} catch (error) {
  // Fallback
  await exportToImage(element, { format: 'png' });
}
```

## Лицензия

Часть проекта Flight Manager: PRO
