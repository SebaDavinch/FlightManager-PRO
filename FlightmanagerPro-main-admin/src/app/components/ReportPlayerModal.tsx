import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { AlertTriangle, Flag } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface ReportPlayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerName: string;
  playerId: string;
}

const reportReasons = [
  { id: 'offensive_name', label: 'reportReasons.offensiveName' },
  { id: 'cheating', label: 'reportReasons.cheating' },
  { id: 'harassment', label: 'reportReasons.harassment' },
  { id: 'spam', label: 'reportReasons.spam' },
  { id: 'inappropriate_content', label: 'reportReasons.inappropriateContent' },
  { id: 'exploiting', label: 'reportReasons.exploiting' },
  { id: 'other', label: 'reportReasons.other' },
];

export function ReportPlayerModal({ isOpen, onClose, playerName, playerId }: ReportPlayerModalProps) {
  const { t, language } = useLanguage();
  const [selectedReason, setSelectedReason] = useState<string>('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!selectedReason || !description.trim()) {
      return;
    }

    setIsSubmitting(true);

    // TODO: Implement actual report submission to backend
    // For now, just simulate the request
    await new Promise(resolve => setTimeout(resolve, 1000));

    console.log('Report submitted:', {
      playerId,
      playerName,
      reason: selectedReason,
      description,
      timestamp: new Date().toISOString(),
    });

    setIsSubmitting(false);
    setSelectedReason('');
    setDescription('');
    onClose();

    // Show success message
    alert(t('report.submitted', language));
  };

  const handleClose = () => {
    setSelectedReason('');
    setDescription('');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-gray-900 border-gray-700 text-white max-w-2xl">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-500/20 rounded-lg">
              <Flag className="w-5 h-5 text-red-400" />
            </div>
            <DialogTitle className="text-xl font-bold">
              {t('report.title', language)}
            </DialogTitle>
          </div>
          <DialogDescription className="text-gray-400 mt-2">
            {t('report.description', language)} - {playerName}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Player Info */}
          <div className="p-4 bg-gray-800/50 rounded-lg border border-gray-700">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <AlertTriangle className="w-4 h-4" />
              <span>{t('report.reportingPlayer', language)}:</span>
              <span className="font-semibold text-white">{playerName}</span>
            </div>
          </div>

          {/* Reason Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-gray-300">
              {t('report.selectReason', language)} <span className="text-red-400">*</span>
            </Label>
            <RadioGroup value={selectedReason} onValueChange={setSelectedReason}>
              <div className="space-y-2">
                {reportReasons.map((reason) => (
                  <div
                    key={reason.id}
                    className={`flex items-center space-x-3 p-3 rounded-lg border transition-all ${
                      selectedReason === reason.id
                        ? 'bg-red-500/10 border-red-500'
                        : 'bg-gray-800/30 border-gray-700 hover:border-gray-600'
                    }`}
                  >
                    <RadioGroupItem value={reason.id} id={reason.id} />
                    <Label htmlFor={reason.id} className="cursor-pointer flex-1 text-sm">
                      {t(reason.label, language)}
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          </div>

          {/* Description */}
          <div className="space-y-3">
            <Label htmlFor="description" className="text-sm font-medium text-gray-300">
              {t('report.description', language)} <span className="text-red-400">*</span>
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t('report.descriptionPlaceholder', language)}
              className="min-h-[120px] bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 resize-none"
              maxLength={500}
            />
            <div className="text-xs text-gray-500 text-right">
              {description.length}/500
            </div>
          </div>

          {/* Warning */}
          <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
            <div className="flex gap-3">
              <AlertTriangle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-yellow-200/90">
                {t('report.warning', language)}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button
              onClick={handleClose}
              variant="outline"
              className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
              disabled={isSubmitting}
            >
              {t('common.cancel', language)}
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!selectedReason || !description.trim() || isSubmitting}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {t('report.submitting', language)}
                </span>
              ) : (
                <>
                  <Flag className="w-4 h-4 mr-2" />
                  {t('report.submit', language)}
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
