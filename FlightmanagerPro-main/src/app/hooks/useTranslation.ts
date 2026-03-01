import { useLanguage } from '../contexts/LanguageContext';
import { t as translateFn, Language } from '../locales/translations';

/**
 * Хук для удобного использования переводов
 * Возвращает функцию t(key) которая автоматически использует текущий язык
 */
export function useTranslation() {
  const { language } = useLanguage();
  
  const t = (key: string): string => {
    return translateFn(key, language as Language);
  };
  
  return { t, language };
}
