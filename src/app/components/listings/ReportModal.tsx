import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '../ui/dialog';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { useApp } from '../../../context/AppContext';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  listingId: string | number;
}

const REPORT_REASONS = [
  { id: 'fake', label: 'Hàng giả, hàng nhái' },
  { id: 'scam', label: 'Lừa đảo' },
  { id: 'wrong_info', label: 'Thông tin không chính xác' },
  { id: 'other', label: 'Lý do khác' }
];

export function ReportModal({ isOpen, onClose, listingId }: ReportModalProps) {
  const { user } = useApp();
  const [reason, setReason] = useState(REPORT_REASONS[0].id);
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    if (!user) {
      setError('Vui lòng đăng nhập để thực hiện chức năng này.');
      return;
    }

    const selectedReasonLabel = REPORT_REASONS.find(r => r.id === reason)?.label || 'Khác';

    setIsSubmitting(true);
    setError('');

    try {
      const response = await fetch('http://localhost:8080/api/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          listingId: listingId,
          reporterId: user.id,
          reason: selectedReasonLabel,
          description: description
        }),
      });

      if (!response.ok) {
        let errorMessage = 'Có lỗi xảy ra khi gửi báo cáo';
        try {
          const errorText = await response.text();
          try {
            const errorJson = JSON.parse(errorText);
            if (errorJson.message) errorMessage = errorJson.message;
          } catch (e) {
            if (errorText) errorMessage = errorText;
          }
        } catch (e) {
          console.error(e);
        }
        throw new Error(errorMessage);
      }

      setSuccess(true);
      setTimeout(() => {
        onClose();
        setSuccess(false);
        setReason(REPORT_REASONS[0].id);
        setDescription('');
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Không thể gửi báo cáo');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Báo cáo bài viết</DialogTitle>
          <DialogDescription>
            Chọn lý do và mô tả chi tiết để chúng tôi có thể xử lý báo cáo của bạn.
          </DialogDescription>
        </DialogHeader>

        {success ? (
          <div className="py-6 text-center text-green-600 font-medium">
            Báo cáo của bạn đã được gửi thành công!
          </div>
        ) : (
          <div className="grid gap-4 py-4">
            {error && <div className="text-red-500 text-sm">{error}</div>}
            
            <div>
              <Label className="text-base mb-3 block">Lý do báo cáo</Label>
              <RadioGroup value={reason} onValueChange={setReason} className="gap-3">
                {REPORT_REASONS.map((r) => (
                  <div key={r.id} className="flex items-center space-x-2">
                    <RadioGroupItem value={r.id} id={r.id} />
                    <Label htmlFor={r.id} className="font-normal cursor-pointer">{r.label}</Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <div className="mt-2">
              <Label htmlFor="description" className="text-base mb-2 block">Mô tả thêm (Tùy chọn)</Label>
              <Textarea
                id="description"
                placeholder="Cung cấp thêm thông tin chi tiết..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="resize-none"
                rows={3}
              />
            </div>
          </div>
        )}

        {!success && (
          <DialogFooter>
            <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
              Hủy
            </Button>
            <Button onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? 'Đang gửi...' : 'Gửi báo cáo'}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
